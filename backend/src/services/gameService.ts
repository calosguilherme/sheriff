import type { Bribe, ChatMessage, Declaration, FiscalStance, Good, GamePhase, Match, Player, Room } from '../../../shared/game/types.ts';
import { getRoomById } from '../models/gameModels.ts';
import { canStartMatch } from './roomService.ts';
import {
  assignPlayerColors,
  buildFiscalPairings,
  buildOfficialDeck,
  calculateFinalScores,
  determineWinner,
  legalGoods,
  requiredSheriffRotations,
  resolveInspection,
  resolveLetPass,
  validateDeclaration,
} from '../../../shared/game/rules.ts';
import { advanceFiscals, advanceSheriff, dealInitialHands, drawUpToHandSize } from '../../../shared/game/engine.ts';
import { clearAllTimersForMatch, clearTimer, scheduleTimer } from './timerRegistry.ts';

const TRANSACTION_TIME_LIMIT_MS = 2 * 60 * 1000;
const VOTE_KICK_TIME_LIMIT_MS = 3 * 60 * 1000;
const ROUND_END_TIME_LIMIT_MS = 90 * 1000;
const MAX_CHAT_LENGTH = 500;

interface BribeSettlement {
  gold?: number;
  deliveredStallGoodIds?: string[];
  deliveredBagGoodIds?: string[];
  unfulfilledBagPromiseGoodIds?: string[];
}

function buildShuffledDeck(playerCount: number, royalGoodsEnabled: boolean): Good[] {
  const deck = buildOfficialDeck(playerCount, royalGoodsEnabled);
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function getMatchAndPlayer(roomId: string, playerId: string) {
  const room = getRoomById(roomId);
  if (!room || !room.currentMatch) {
    return { error: 'Room or match not found' } as const;
  }
  const player = room.players.find((item) => item.id === playerId);
  if (!player) {
    return { error: 'Player not found in room' } as const;
  }
  return { room, match: room.currentMatch, player } as const;
}

function activeMerchants(room: Room) {
  return room.players.filter((player) => player.role === 'merchant');
}

function scheduleDeadlineForPhase(room: Room): void {
  const match = room.currentMatch;
  if (!match) return;
  const matchId = match.id;
  clearTimer(matchId);

  const merchantCount = activeMerchants(room).length;
  let delayMs: number | undefined;

  switch (match.phase) {
    case 'transaction':
      delayMs = TRANSACTION_TIME_LIMIT_MS;
      break;
    case 'loading':
      delayMs = room.settings.loadingTimeLimitMinutes > 0 ? room.settings.loadingTimeLimitMinutes * 60 * 1000 : undefined;
      break;
    case 'declaration':
      delayMs = room.settings.declarationTimeLimitMinutes > 0 ? room.settings.declarationTimeLimitMinutes * 60 * 1000 : undefined;
      break;
    case 'inspection':
      delayMs = room.settings.inspectionTimeLimitEnabled ? merchantCount * 60 * 1000 : undefined;
      break;
    case 'roundEnd':
      delayMs = ROUND_END_TIME_LIMIT_MS;
      break;
    default:
      delayMs = undefined;
  }

  if (delayMs === undefined) {
    match.phaseDeadline = undefined;
    return;
  }

  match.phaseDeadline = Date.now() + delayMs;
  const expectedPhase = match.phase;
  const expectedRound = match.round;
  scheduleTimer(matchId, delayMs, () => handlePhaseTimeout(room.id, expectedPhase, expectedRound));
}

function handlePhaseTimeout(roomId: string, expectedPhase: GamePhase, expectedRound: number): void {
  const room = getRoomById(roomId);
  if (!room || !room.currentMatch || room.currentMatch.finished) return;
  const match = room.currentMatch;
  if (match.phase !== expectedPhase || match.round !== expectedRound) return;
  autoResolveExpiredPhase(room, match);
}

function autoResolveExpiredPhase(room: Room, match: Room['currentMatch']): void {
  if (!match) return;

  if (match.phase === 'transaction' || match.phase === 'loading' || match.phase === 'declaration') {
    const pending = activeMerchants(room).filter((merchant) => !merchant.isReady);
    pending.forEach((merchant) => {
      if (match.phase === 'transaction') {
        submitTransaction(room.id, merchant.id, []);
      } else if (match.phase === 'loading') {
        submitBag(room.id, merchant.id, pickBotBag(merchant));
      } else {
        submitMerchantDeclaration(room.id, merchant.id, pickBotDeclaration(merchant));
      }
    });
  } else if (match.phase === 'inspection') {
    const pending = activeMerchants(room).filter((merchant) => !merchant.isReady && merchant.declaration);
    pending.forEach((merchant) => {
      if (match.isSixPlayerVariant) {
        const stances = match.pendingFiscalDecisions?.[merchant.id] ?? {};
        match.sheriffIds
          .filter((fiscalId) => !stances[fiscalId])
          .forEach((fiscalId) => fiscalDecision(room.id, fiscalId, merchant.id, 'letPass', false));
      } else {
        sheriffDecision(room.id, match.sheriffIds[0], merchant.id, 'letPass', false);
      }
    });
  } else if (match.phase === 'roundEnd') {
    endRound(room.id);
  }

  autoResolveBots(room.id);
}

export function startMatch(roomId: string): { success: boolean; error?: string; room?: Room } {
  const room = getRoomById(roomId);
  if (!room) {
    return { success: false, error: 'Room not found' };
  }
  if (room.started) {
    return { success: false, error: 'Match already started' };
  }
  const validation = canStartMatch(roomId);
  if (!validation.allowed) {
    return { success: false, error: validation.reason };
  }

  const royalGoodsActive = room.settings.royalGoodsEnabled && room.players.length >= 4;
  const handSize = room.settings.handSize7 ? 7 : 6;

  const deck = buildShuffledDeck(room.players.length, royalGoodsActive);
  dealInitialHands(deck, room.players, handSize);

  // Regra para 6 Participantes (manual página 13-14): ativa automaticamente com 6 jogadores.
  const isSixPlayerVariant = room.players.length === 6;
  const fiscalPairings = isSixPlayerVariant ? buildFiscalPairings(room.players.map((p) => p.id)) : undefined;
  const sheriffIds = isSixPlayerVariant
    ? fiscalPairings![0]
    : [room.players[Math.floor(Math.random() * room.players.length)].id];

  assignPlayerColors(room.players);

  room.players.forEach((p) => {
    p.role = sheriffIds.includes(p.id) ? 'sheriff' : 'merchant';
    p.bag = [];
    p.stall = [];
    p.sheriffCount = 0;
    p.declaration = undefined;
    p.bribe = undefined;
    p.isReady = false;
    p.isBot = false;
  });

  room.started = true;
  room.currentMatch = {
    id: `match-${Date.now()}`,
    round: 1,
    phase: 'transaction',
    sheriffIds,
    sheriffRotationsRequired: requiredSheriffRotations(room.players.length),
    players: room.players,
    deck,
    discard: [],
    actions: [],
    finished: false,
    chat: [],
    handSize,
    isSixPlayerVariant,
    fiscalPairings,
    fiscalRoundIndex: isSixPlayerVariant ? 0 : undefined,
    spoils: isSixPlayerVariant ? { gold: 0, goods: [] } : undefined,
    pendingFiscalDecisions: isSixPlayerVariant ? {} : undefined,
  };

  scheduleDeadlineForPhase(room);

  return { success: true, room };
}

export function submitTransaction(
  roomId: string,
  playerId: string,
  discardGoodIds: string[],
): { success: boolean; error?: string; room?: Room } {
  const result = getMatchAndPlayer(roomId, playerId);
  if ('error' in result) return { success: false, error: result.error };
  const { room, match, player } = result;

  if (match.phase !== 'transaction') {
    return { success: false, error: 'Not in the Transação phase' };
  }
  if (player.role === 'sheriff') {
    return { success: false, error: 'The Sheriff does not take part in the Transação phase' };
  }
  if (discardGoodIds.length > 5) {
    return { success: false, error: 'You can discard at most 5 cards' };
  }
  if (!discardGoodIds.every((id) => player.hand.some((good) => good.id === id))) {
    return { success: false, error: 'Discarded goods are not in hand' };
  }

  discardGoodIds.forEach((id) => {
    const index = player.hand.findIndex((good) => good.id === id);
    if (index !== -1) {
      match.discard.push(player.hand.splice(index, 1)[0]);
    }
  });
  drawUpToHandSize(player, match.deck, match.discard, match.handSize);
  player.isReady = true;

  const merchants = activeMerchants(room);
  if (merchants.every((merchant) => merchant.isReady)) {
    merchants.forEach((merchant) => {
      merchant.isReady = false;
    });
    match.phase = 'loading';
    scheduleDeadlineForPhase(room);
  }

  return { success: true, room };
}

export function submitBag(
  roomId: string,
  playerId: string,
  goodIds: string[],
): { success: boolean; error?: string; room?: Room } {
  const result = getMatchAndPlayer(roomId, playerId);
  if ('error' in result) return { success: false, error: result.error };
  const { room, match, player } = result;

  if (match.phase !== 'loading') {
    return { success: false, error: 'Not in the Carregamento phase' };
  }
  if (player.role === 'sheriff') {
    return { success: false, error: 'The Sheriff does not take part in the Carregamento phase' };
  }
  if (goodIds.length < 1 || goodIds.length > 5) {
    return { success: false, error: 'A bag must contain between 1 and 5 goods' };
  }
  if (!goodIds.every((id) => player.hand.some((good) => good.id === id))) {
    return { success: false, error: 'Selected goods are not in hand' };
  }

  player.bag = goodIds.map((id) => {
    const index = player.hand.findIndex((good) => good.id === id);
    return player.hand.splice(index, 1)[0];
  });
  player.isReady = true;

  const merchants = activeMerchants(room);
  if (merchants.every((merchant) => merchant.isReady)) {
    merchants.forEach((merchant) => {
      merchant.isReady = false;
    });
    match.phase = 'declaration';
    scheduleDeadlineForPhase(room);
  }

  return { success: true, room };
}

export function submitMerchantDeclaration(
  roomId: string,
  playerId: string,
  declaration: Declaration,
  bribe?: Bribe,
): { success: boolean; error?: string; room?: Room } {
  const result = getMatchAndPlayer(roomId, playerId);
  if ('error' in result) return { success: false, error: result.error };
  const { room, match, player } = result;

  if (match.phase !== 'declaration') {
    return { success: false, error: 'Not in the Declaração phase' };
  }
  if (player.role === 'sheriff') {
    return { success: false, error: 'The Sheriff does not declare' };
  }
  if (!validateDeclaration(declaration)) {
    return { success: false, error: 'Declaration must state 1 legal good type and a quantity from 1 to 5' };
  }
  if (declaration.quantity !== player.bag.length) {
    return { success: false, error: 'Declared quantity must match the exact number of goods in the bag' };
  }

  player.declaration = declaration;
  player.bribe = bribe;
  player.isReady = true;

  match.actions.push({
    playerId,
    type: 'declare',
    payload: { declaration, bribe },
    round: match.round,
    timestamp: Date.now(),
  });

  const merchants = activeMerchants(room);
  if (merchants.every((merchant) => merchant.isReady)) {
    merchants.forEach((merchant) => {
      merchant.isReady = false;
    });
    match.phase = 'inspection';
    scheduleDeadlineForPhase(room);
  }

  return { success: true, room };
}

export function offerBribe(
  roomId: string,
  playerId: string,
  bribe: Bribe,
): { success: boolean; error?: string; room?: Room } {
  const result = getMatchAndPlayer(roomId, playerId);
  if ('error' in result) return { success: false, error: result.error };
  const { room, match, player } = result;

  if (match.phase !== 'inspection') {
    return { success: false, error: 'Not in the Fiscalização phase' };
  }
  if (player.role === 'sheriff') {
    return { success: false, error: 'The Sheriff cannot offer a bribe' };
  }

  player.bribe = bribe;
  match.actions.push({ playerId, type: 'bribe', payload: { bribe }, round: match.round, timestamp: Date.now() });
  return { success: true, room };
}

function drawPayment(payer: Player, amount: number): { gold: number; goods: Good[] } {
  let remaining = amount;
  const paidFromGold = Math.min(payer.coins, remaining);
  payer.coins -= paidFromGold;
  remaining -= paidFromGold;

  const goods: Good[] = [];
  if (remaining > 0) {
    const takeFromStall = (predicate: (good: Good) => boolean) => {
      while (remaining > 0) {
        const index = payer.stall.findIndex(predicate);
        if (index === -1) break;
        const [good] = payer.stall.splice(index, 1);
        goods.push(good);
        remaining -= good.value;
      }
    };
    takeFromStall((good) => good.type === 'legal');
    if (remaining > 0) {
      takeFromStall((good) => good.type === 'illegal');
    }
  }

  return { gold: paidFromGold, goods };
}

function settleDebt(payer: Player, receiver: Player, amount: number) {
  const payment = drawPayment(payer, amount);
  receiver.coins += payment.gold;
  receiver.stall.push(...payment.goods);
}

// Resolve o suborno oferecido por `target`, creditando ouro/mercadorias a `receiver` — usado tanto pelo
// Xerife único quanto pelo Fiscal que age sozinho (regra "Honra Entre Ladrões" para promessas da Bolsa).
function settleBribeToPlayer(receiver: Player, target: Player, acceptBribe: boolean): { bribeAccepted: boolean; bribeSettlement?: BribeSettlement } {
  if (!acceptBribe || !target.bribe) return { bribeAccepted: false };

  const deliveredStallGoodIds: string[] = [];
  const deliveredBagGoodIds: string[] = [];
  const unfulfilledBagPromiseGoodIds: string[] = [];
  let settledGold: number | undefined;

  if (target.bribe.gold) {
    const gold = Math.min(target.bribe.gold, target.coins);
    target.coins -= gold;
    receiver.coins += gold;
    settledGold = gold;
  }
  target.bribe.goodIds?.forEach((goodId) => {
    const stallIndex = target.stall.findIndex((good) => good.id === goodId);
    if (stallIndex !== -1) {
      receiver.stall.push(target.stall.splice(stallIndex, 1)[0]);
      deliveredStallGoodIds.push(goodId);
    }
  });
  target.bribe.bagPromiseGoodIds?.forEach((goodId) => {
    const bagIndex = target.bag.findIndex((good) => good.id === goodId);
    if (bagIndex !== -1) {
      receiver.stall.push(target.bag.splice(bagIndex, 1)[0]);
      deliveredBagGoodIds.push(goodId);
    } else {
      unfulfilledBagPromiseGoodIds.push(goodId);
    }
  });

  return {
    bribeAccepted: true,
    bribeSettlement: {
      gold: settledGold,
      deliveredStallGoodIds: deliveredStallGoodIds.length > 0 ? deliveredStallGoodIds : undefined,
      deliveredBagGoodIds: deliveredBagGoodIds.length > 0 ? deliveredBagGoodIds : undefined,
      unfulfilledBagPromiseGoodIds: unfulfilledBagPromiseGoodIds.length > 0 ? unfulfilledBagPromiseGoodIds : undefined,
    },
  };
}

// Mesma lógica de settleBribeToPlayer, mas credita a Ficha de Espólios compartilhada (regra de 6 participantes)
// em vez de um único Fiscal — usada quando os 2 Fiscais concordam em deixar o comerciante passar.
function settleBribeToSpoils(match: Match, target: Player, acceptBribe: boolean): { bribeAccepted: boolean; bribeSettlement?: BribeSettlement } {
  if (!acceptBribe || !target.bribe || !match.spoils) return { bribeAccepted: false };

  const deliveredStallGoodIds: string[] = [];
  const deliveredBagGoodIds: string[] = [];
  const unfulfilledBagPromiseGoodIds: string[] = [];
  let settledGold: number | undefined;

  if (target.bribe.gold) {
    const gold = Math.min(target.bribe.gold, target.coins);
    target.coins -= gold;
    match.spoils.gold += gold;
    settledGold = gold;
  }
  target.bribe.goodIds?.forEach((goodId) => {
    const stallIndex = target.stall.findIndex((good) => good.id === goodId);
    if (stallIndex !== -1) {
      match.spoils!.goods.push(target.stall.splice(stallIndex, 1)[0]);
      deliveredStallGoodIds.push(goodId);
    }
  });
  target.bribe.bagPromiseGoodIds?.forEach((goodId) => {
    const bagIndex = target.bag.findIndex((good) => good.id === goodId);
    if (bagIndex !== -1) {
      match.spoils!.goods.push(target.bag.splice(bagIndex, 1)[0]);
      deliveredBagGoodIds.push(goodId);
    } else {
      unfulfilledBagPromiseGoodIds.push(goodId);
    }
  });

  return {
    bribeAccepted: true,
    bribeSettlement: {
      gold: settledGold,
      deliveredStallGoodIds: deliveredStallGoodIds.length > 0 ? deliveredStallGoodIds : undefined,
      deliveredBagGoodIds: deliveredBagGoodIds.length > 0 ? deliveredBagGoodIds : undefined,
      unfulfilledBagPromiseGoodIds: unfulfilledBagPromiseGoodIds.length > 0 ? unfulfilledBagPromiseGoodIds : undefined,
    },
  };
}

// Resolução padrão de 1 fiscal contra 1 comerciante: usada pelo Xerife único (3-5 jogadores) e pelo
// Fiscal que age sozinho quando os 2 Fiscais divergem na regra de 6 participantes.
function resolveSoloDecision(match: Match, fiscal: Player, target: Player, decision: 'inspect' | 'letPass', acceptBribe: boolean): void {
  const declaration = target.declaration!;
  const { bribeAccepted, bribeSettlement } = settleBribeToPlayer(fiscal, target, acceptBribe);

  let honest: boolean | undefined;
  let toStall: Good[];
  let confiscated: Good[] = [];
  let sheriffPaysToMerchant = 0;
  let merchantPaysToSheriff = 0;

  if (decision === 'inspect') {
    const outcome = resolveInspection(target.bag, declaration);
    honest = outcome.honest;
    toStall = outcome.toStall;
    confiscated = outcome.confiscated;
    sheriffPaysToMerchant = outcome.sheriffPaysToMerchant;
    merchantPaysToSheriff = outcome.merchantPaysToSheriff;
    target.stall.push(...outcome.toStall);
    match.discard.push(...outcome.confiscated);
    if (sheriffPaysToMerchant > 0) {
      settleDebt(fiscal, target, sheriffPaysToMerchant);
    }
    if (merchantPaysToSheriff > 0) {
      settleDebt(target, fiscal, merchantPaysToSheriff);
    }
  } else {
    const outcome = resolveLetPass(target.bag);
    toStall = outcome.toStall;
    target.stall.push(...outcome.toStall);
  }

  match.actions.push({
    playerId: target.id,
    type: decision === 'inspect' ? 'inspect' : 'pass',
    payload: {
      declaration,
      decision,
      honest,
      toStall,
      confiscated,
      sheriffPaysToMerchant,
      merchantPaysToSheriff,
      bribeAccepted,
      bribeSettlement,
    },
    round: match.round,
    timestamp: Date.now(),
  });

  target.bag = [];
  target.isReady = true;
}

// Regra de 6 participantes, cenário 1: os 2 Fiscais concordam em deixar o comerciante passar.
// Um suborno aceito (por ambos) vai para a Ficha de Espólios, não para um Fiscal individualmente.
function resolveJointLetPass(match: Match, target: Player, acceptBribe: boolean): void {
  const declaration = target.declaration!;
  const { bribeAccepted, bribeSettlement } = settleBribeToSpoils(match, target, acceptBribe);

  const outcome = resolveLetPass(target.bag);
  target.stall.push(...outcome.toStall);

  match.actions.push({
    playerId: target.id,
    type: 'pass',
    payload: {
      declaration,
      decision: 'letPass',
      toStall: outcome.toStall,
      confiscated: [],
      sheriffPaysToMerchant: 0,
      merchantPaysToSheriff: 0,
      bribeAccepted,
      bribeSettlement,
    },
    round: match.round,
    timestamp: Date.now(),
  });

  target.bag = [];
  target.isReady = true;
}

// Regra de 6 participantes, cenário 2: os 2 Fiscais concordam em inspecionar. Se o comerciante foi
// honesto, cada Fiscal paga metade da Penalidade do próprio bolso; se mentiu, a multa vai para os Espólios.
function resolveJointInspect(match: Match, fiscalA: Player, fiscalB: Player, target: Player): void {
  const declaration = target.declaration!;
  const outcome = resolveInspection(target.bag, declaration);
  target.stall.push(...outcome.toStall);
  match.discard.push(...outcome.confiscated);

  if (outcome.honest) {
    const half = Math.floor(outcome.sheriffPaysToMerchant / 2);
    const remainder = outcome.sheriffPaysToMerchant - half * 2;
    if (half > 0) settleDebt(fiscalA, target, half);
    if (half + remainder > 0) settleDebt(fiscalB, target, half + remainder);
  } else if (outcome.merchantPaysToSheriff > 0 && match.spoils) {
    const payment = drawPayment(target, outcome.merchantPaysToSheriff);
    match.spoils.gold += payment.gold;
    match.spoils.goods.push(...payment.goods);
  }

  match.actions.push({
    playerId: target.id,
    type: 'inspect',
    payload: {
      declaration,
      decision: 'inspect',
      honest: outcome.honest,
      toStall: outcome.toStall,
      confiscated: outcome.confiscated,
      sheriffPaysToMerchant: outcome.sheriffPaysToMerchant,
      merchantPaysToSheriff: outcome.merchantPaysToSheriff,
      bribeAccepted: false,
      bribeSettlement: undefined,
    },
    round: match.round,
    timestamp: Date.now(),
  });

  target.bag = [];
  target.isReady = true;
}

// Ao final da fase de Fiscalização na variante de 6 participantes, os 2 Fiscais dividem a Ficha de
// Espólios igualmente (ouro e mercadorias por tipo); o resto que não divide igualmente é descartado.
function splitSpoils(match: Match, players: Player[]): void {
  if (!match.spoils) return;
  const [fiscalAId, fiscalBId] = match.sheriffIds;
  const fiscalA = players.find((p) => p.id === fiscalAId);
  const fiscalB = players.find((p) => p.id === fiscalBId);
  if (!fiscalA || !fiscalB) return;

  const goldEach = Math.floor(match.spoils.gold / 2);
  fiscalA.coins += goldEach;
  fiscalB.coins += goldEach;

  const byGoodId = new Map<string, Good[]>();
  match.spoils.goods.forEach((good) => {
    const list = byGoodId.get(good.id) ?? [];
    list.push(good);
    byGoodId.set(good.id, list);
  });
  byGoodId.forEach((goods) => {
    const half = Math.floor(goods.length / 2);
    fiscalA.stall.push(...goods.slice(0, half));
    fiscalB.stall.push(...goods.slice(half, half * 2));
    match.discard.push(...goods.slice(half * 2));
  });

  match.spoils = { gold: 0, goods: [] };
}

export function sheriffDecision(
  roomId: string,
  sheriffId: string,
  targetPlayerId: string,
  decision: 'inspect' | 'letPass',
  acceptBribe: boolean,
): { success: boolean; error?: string; room?: Room } {
  const result = getMatchAndPlayer(roomId, sheriffId);
  if ('error' in result) return { success: false, error: result.error };
  const { room, match, player: sheriff } = result;

  if (match.phase !== 'inspection') {
    return { success: false, error: 'Not in the Fiscalização phase' };
  }
  if (match.isSixPlayerVariant) {
    return { success: false, error: 'This match uses the 6-player Fiscal variant; use the fiscal decision flow instead' };
  }
  if (sheriff.id !== match.sheriffIds[0]) {
    return { success: false, error: 'Only the Sheriff can make this decision' };
  }
  if (acceptBribe && decision === 'inspect') {
    return { success: false, error: 'Cannot accept a bribe and inspect the bag at the same time' };
  }

  const target = room.players.find((item) => item.id === targetPlayerId);
  if (!target || target.role !== 'merchant') {
    return { success: false, error: 'Target merchant not found' };
  }
  if (!target.declaration) {
    return { success: false, error: 'Merchant has not declared yet' };
  }
  if (target.isReady) {
    return { success: false, error: 'This merchant has already been resolved this round' };
  }

  resolveSoloDecision(match, sheriff, target, decision, acceptBribe);

  const merchants = activeMerchants(room);
  if (merchants.every((merchant) => merchant.isReady)) {
    match.phase = 'roundEnd';
    scheduleDeadlineForPhase(room);
  }

  return { success: true, room };
}

// Regra para 6 Participantes: cada Fiscal registra sua posição (inspecionar/deixar passar) para um
// comerciante; só quando os 2 Fiscais tiverem se posicionado a rodada é resolvida (ver README do manual
// página 14 para os 3 cenários: ambos deixam passar, ambos inspecionam, ou um dos dois age sozinho).
export function fiscalDecision(
  roomId: string,
  fiscalId: string,
  targetPlayerId: string,
  decision: 'inspect' | 'letPass',
  acceptBribe: boolean,
): { success: boolean; error?: string; room?: Room } {
  const result = getMatchAndPlayer(roomId, fiscalId);
  if ('error' in result) return { success: false, error: result.error };
  const { room, match, player: fiscal } = result;

  if (match.phase !== 'inspection') {
    return { success: false, error: 'Not in the Fiscalização phase' };
  }
  if (!match.isSixPlayerVariant) {
    return { success: false, error: 'This match does not use the 6-player Fiscal variant' };
  }
  if (!match.sheriffIds.includes(fiscal.id)) {
    return { success: false, error: 'Only a Fiscal can make this decision' };
  }
  if (acceptBribe && decision === 'inspect') {
    return { success: false, error: 'Cannot accept a bribe and inspect the bag at the same time' };
  }

  const target = room.players.find((item) => item.id === targetPlayerId);
  if (!target || target.role !== 'merchant') {
    return { success: false, error: 'Target merchant not found' };
  }
  if (!target.declaration) {
    return { success: false, error: 'Merchant has not declared yet' };
  }
  if (target.isReady) {
    return { success: false, error: 'This merchant has already been resolved this round' };
  }

  const pendingByTarget = match.pendingFiscalDecisions ?? {};
  match.pendingFiscalDecisions = pendingByTarget;
  const stances: Record<string, FiscalStance> = pendingByTarget[targetPlayerId] ?? {};
  pendingByTarget[targetPlayerId] = stances;
  stances[fiscal.id] = { decision, acceptBribe };

  const otherFiscalId = match.sheriffIds.find((id) => id !== fiscal.id);
  const otherStance = otherFiscalId ? stances[otherFiscalId] : undefined;

  if (!otherFiscalId || !otherStance) {
    return { success: true, room };
  }

  const otherFiscal = room.players.find((item) => item.id === otherFiscalId);
  if (!otherFiscal) {
    return { success: false, error: 'Partner Fiscal not found' };
  }

  if (decision === otherStance.decision) {
    if (decision === 'letPass') {
      resolveJointLetPass(match, target, stances[fiscal.id].acceptBribe && otherStance.acceptBribe);
    } else {
      resolveJointInspect(match, fiscal, otherFiscal, target);
    }
  } else {
    const inspectingFiscal = decision === 'inspect' ? fiscal : otherFiscal;
    const inspectingStance = decision === 'inspect' ? stances[fiscal.id] : otherStance;
    resolveSoloDecision(match, inspectingFiscal, target, inspectingStance.decision, inspectingStance.acceptBribe);
  }

  delete pendingByTarget[targetPlayerId];

  const merchants = activeMerchants(room);
  if (merchants.every((merchant) => merchant.isReady)) {
    splitSpoils(match, room.players);
    match.phase = 'roundEnd';
    scheduleDeadlineForPhase(room);
  }

  return { success: true, room };
}

export function endRound(roomId: string): { success: boolean; error?: string; room?: Room; finished?: boolean } {
  const room = getRoomById(roomId);
  if (!room || !room.currentMatch) {
    return { success: false, error: 'Room or match not found' };
  }
  const match = room.currentMatch;
  if (match.phase !== 'roundEnd') {
    return { success: false, error: 'Round is not finished yet' };
  }

  room.players.forEach((player) => {
    player.declaration = undefined;
    player.bribe = undefined;
    player.isReady = false;
    drawUpToHandSize(player, match.deck, match.discard, match.handSize);
  });

  const { gameFinished, nextSheriffIds } = match.isSixPlayerVariant
    ? (() => {
        const rotation = advanceFiscals(match, room.players);
        return { gameFinished: rotation.gameFinished, nextSheriffIds: rotation.nextFiscalIds };
      })()
    : (() => {
        const rotation = advanceSheriff(match, room.players);
        return { gameFinished: rotation.gameFinished, nextSheriffIds: [rotation.nextSheriffId] };
      })();

  if (gameFinished) {
    match.finished = true;
    match.phaseDeadline = undefined;
    room.players.forEach((player) => {
      player.role = 'merchant';
    });
    clearAllTimersForMatch(match.id);
    return { success: true, room, finished: true };
  }

  match.round += 1;
  match.sheriffIds = nextSheriffIds;
  if (match.isSixPlayerVariant) {
    match.fiscalRoundIndex = (match.fiscalRoundIndex ?? 0) + 1;
  }
  match.phase = 'transaction';
  scheduleDeadlineForPhase(room);

  return { success: true, room, finished: false };
}

export function submitChatMessage(
  roomId: string,
  playerId: string,
  text: string,
): { success: boolean; error?: string; room?: Room } {
  const result = getMatchAndPlayer(roomId, playerId);
  if ('error' in result) return { success: false, error: result.error };
  const { room, match, player } = result;

  const trimmed = text.trim();
  if (!trimmed) {
    return { success: false, error: 'Message text is required' };
  }
  if (match.finished) {
    return { success: false, error: 'Match already finished' };
  }

  const message: ChatMessage = {
    id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    playerId,
    playerName: player.name,
    playerRole: player.role,
    text: trimmed.slice(0, MAX_CHAT_LENGTH),
    round: match.round,
    timestamp: Date.now(),
  };
  match.chat.push(message);

  return { success: true, room };
}

export function startVoteKick(
  roomId: string,
  initiatorId: string,
  targetPlayerId: string,
): { success: boolean; error?: string; room?: Room } {
  const room = getRoomById(roomId);
  if (!room || !room.currentMatch) {
    return { success: false, error: 'Room or match not found' };
  }
  const match = room.currentMatch;
  if (match.finished) {
    return { success: false, error: 'Match already finished' };
  }
  if (match.voteKick) {
    return { success: false, error: 'A kick vote is already in progress' };
  }
  if (initiatorId === targetPlayerId) {
    return { success: false, error: 'You cannot start a vote against yourself' };
  }

  const initiator = room.players.find((p) => p.id === initiatorId);
  const target = room.players.find((p) => p.id === targetPlayerId);
  if (!initiator || initiator.isBot) {
    return { success: false, error: 'Initiator not found or inactive' };
  }
  if (!target || target.isBot) {
    return { success: false, error: 'Target not found or already inactive' };
  }

  const eligibleVoterIds = room.players
    .filter((p) => p.id !== targetPlayerId && !p.isBot)
    .map((p) => p.id);

  match.voteKick = {
    targetPlayerId,
    initiatorId,
    votes: { [initiatorId]: 'yes' },
    eligibleVoterIds,
    deadline: Date.now() + VOTE_KICK_TIME_LIMIT_MS,
  };
  match.actions.push({
    playerId: initiatorId,
    type: 'voteKickStart',
    payload: { targetPlayerId },
    round: match.round,
    timestamp: Date.now(),
  });

  scheduleTimer(`${match.id}:voteKick`, VOTE_KICK_TIME_LIMIT_MS, () => expireVoteKickIfStale(roomId, match.id));

  resolveVoteKickIfNeeded(room);

  return { success: true, room };
}

export function castVoteKick(
  roomId: string,
  playerId: string,
  vote: 'yes' | 'no',
): { success: boolean; error?: string; room?: Room } {
  const room = getRoomById(roomId);
  if (!room || !room.currentMatch) {
    return { success: false, error: 'Room or match not found' };
  }
  const match = room.currentMatch;
  if (!match.voteKick) {
    return { success: false, error: 'No kick vote in progress' };
  }
  if (!match.voteKick.eligibleVoterIds.includes(playerId)) {
    return { success: false, error: 'You are not eligible to vote in this kick' };
  }
  if (match.voteKick.votes[playerId]) {
    return { success: false, error: 'You have already voted' };
  }

  match.voteKick.votes[playerId] = vote;
  resolveVoteKickIfNeeded(room);

  return { success: true, room };
}

function expireVoteKickIfStale(roomId: string, matchId: string): void {
  const room = getRoomById(roomId);
  if (!room || !room.currentMatch || room.currentMatch.id !== matchId || !room.currentMatch.voteKick) return;
  resolveVoteKickIfNeeded(room);
  autoResolveBots(roomId);
}

function resolveVoteKickIfNeeded(room: Room): void {
  const match = room.currentMatch;
  if (!match || !match.voteKick) return;

  if (Date.now() >= match.voteKick.deadline) {
    clearTimer(`${match.id}:voteKick`);
    match.actions.push({
      playerId: match.voteKick.targetPlayerId,
      type: 'voteKickResolved',
      payload: { kicked: false, reason: 'timeout' },
      round: match.round,
      timestamp: Date.now(),
    });
    match.voteKick = undefined;
    return;
  }

  const { targetPlayerId, votes, eligibleVoterIds } = match.voteKick;
  const yesCount = Object.values(votes).filter((v) => v === 'yes').length;
  const majorityThreshold = Math.floor(eligibleVoterIds.length / 2) + 1;

  if (yesCount >= majorityThreshold) {
    const target = room.players.find((p) => p.id === targetPlayerId);
    if (target) {
      target.isBot = true;
    }
    match.actions.push({
      playerId: targetPlayerId,
      type: 'voteKickResolved',
      payload: { kicked: true },
      round: match.round,
      timestamp: Date.now(),
    });
    clearTimer(`${match.id}:voteKick`);
    match.voteKick = undefined;
    autoResolveBots(room.id);
    return;
  }

  const everyoneVoted = eligibleVoterIds.every((id) => votes[id]);
  if (everyoneVoted) {
    match.actions.push({
      playerId: targetPlayerId,
      type: 'voteKickResolved',
      payload: { kicked: false },
      round: match.round,
      timestamp: Date.now(),
    });
    clearTimer(`${match.id}:voteKick`);
    match.voteKick = undefined;
  }
}

function pickBotDeclaration(bot: Player): Declaration {
  const counts: Record<string, number> = {};
  bot.bag.forEach((good) => {
    if (good.type === 'legal') {
      counts[good.id] = (counts[good.id] ?? 0) + 1;
    }
  });
  const mostCommonLegal = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  const declaredGoodId = mostCommonLegal ? mostCommonLegal[0] : legalGoods[0].id;
  return { quantity: bot.bag.length, declaredGoodId };
}

function pickBotBag(bot: Player): string[] {
  const size = Math.min(bot.hand.length, 1 + Math.floor(Math.random() * Math.min(5, bot.hand.length)));
  return bot.hand.slice(0, Math.max(1, size)).map((good) => good.id);
}

export function autoResolveBots(roomId: string): void {
  for (let iterations = 0; iterations < 100; iterations += 1) {
    const room = getRoomById(roomId);
    if (!room || !room.currentMatch || room.currentMatch.finished) return;
    const match = room.currentMatch;

    if (match.phase === 'transaction' || match.phase === 'loading' || match.phase === 'declaration') {
      const bot = activeMerchants(room).find((merchant) => merchant.isBot && !merchant.isReady);
      if (!bot) return;

      if (match.phase === 'transaction') {
        submitTransaction(roomId, bot.id, []);
      } else if (match.phase === 'loading') {
        submitBag(roomId, bot.id, pickBotBag(bot));
      } else {
        submitMerchantDeclaration(roomId, bot.id, pickBotDeclaration(bot));
      }
      continue;
    }

    if (match.phase === 'inspection') {
      if (match.isSixPlayerVariant) {
        const target = activeMerchants(room).find((merchant) => !merchant.isReady && merchant.declaration);
        if (!target) return;
        const stances = match.pendingFiscalDecisions?.[target.id] ?? {};
        const bot = match.sheriffIds
          .map((id) => room.players.find((p) => p.id === id))
          .find((fiscal): fiscal is Player => Boolean(fiscal?.isBot) && !stances[fiscal!.id]);
        if (!bot) return;
        fiscalDecision(roomId, bot.id, target.id, Math.random() < 0.5 ? 'inspect' : 'letPass', false);
        continue;
      }

      const sheriff = room.players.find((p) => p.id === match.sheriffIds[0]);
      if (!sheriff?.isBot) return;
      const target = activeMerchants(room).find((merchant) => !merchant.isReady && merchant.declaration);
      if (!target) return;
      sheriffDecision(roomId, sheriff.id, target.id, Math.random() < 0.5 ? 'inspect' : 'letPass', false);
      continue;
    }

    return;
  }
}

export function getFinalResults(roomId: string) {
  const room = getRoomById(roomId);
  if (!room || !room.currentMatch) {
    return { success: false, error: 'Room or match not found' } as const;
  }
  const scores = calculateFinalScores(room.players);
  const winners = determineWinner(scores);
  return { success: true, scores, winners } as const;
}
