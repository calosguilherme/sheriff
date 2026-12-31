import type { Bribe, ChatMessage, Declaration, FiscalStance, Good, GamePhase, Match, Player, Room } from '../../../shared/game/types.ts';
import { getRoomById } from '../models/gameModels.ts';
import { canStartMatch } from './roomService.ts';
import {
  assignPlayerColors,
  buildFiscalPairings,
  buildOfficialDeck,
  calculateFinalScores,
  determineWinner,
  findGoodById,
  legalGoods,
  requiredSheriffRotations,
  resolveInspection,
  resolveLetPass,
  validateDeclaration,
} from '../../../shared/game/rules.ts';
import { advanceFiscals, advanceSheriff, dealInitialHands, drawUpToHandSize, shuffle } from '../../../shared/game/engine.ts';
import { ganhoEmAbrir, pickBotBag, pickBotDeclaration, valorDaOferta } from './bots.ts';
import { clearAllTimersForMatch, clearTimer, hasTimer, scheduleTimer } from './timerRegistry.ts';
import { notifyRoomChanged } from '../websockets/gameSocket.ts';

const TRANSACTION_TIME_LIMIT_MS = 2 * 60 * 1000;
const VOTE_KICK_TIME_LIMIT_MS = 3 * 60 * 1000;
const ROUND_END_TIME_LIMIT_MS = 90 * 1000;
const MAX_CHAT_LENGTH = 500;
const STARTING_COINS = 50;

interface BribeSettlement {
  gold?: number;
  deliveredStallGoodIds?: string[];
  deliveredBagGoodIds?: string[];
  unfulfilledBagPromiseGoodIds?: string[];
}

function buildShuffledDeck(playerCount: number, royalGoodsEnabled: boolean): Good[] {
  return shuffle(buildOfficialDeck(playerCount, royalGoodsEnabled));
}

// Conta as repetidas: pedir 5 maçãs exige ter 5 maçãs.
function hasAllCards(hand: Good[], goodIds: string[]): boolean {
  const remaining = hand.map((good) => good.id);
  return goodIds.every((id) => {
    const index = remaining.indexOf(id);
    if (index === -1) return false;
    remaining.splice(index, 1);
    return true;
  });
}

// O suborno chega do navegador e só é usado quando o Xerife aceita: tudo é conferido na chegada.
// Prometer da bolsa o que não está nela é blefe permitido; oferecer da barraca o que não se tem, não.
function isValidBribe(player: Player, bribe?: Bribe): boolean {
  if (bribe === undefined) return true;
  if (typeof bribe !== 'object' || bribe === null || Array.isArray(bribe)) return false;
  const { gold = 0, goodIds = [], bagPromiseGoodIds = [], promise = '' } = bribe;
  return (
    Number.isInteger(gold) && gold >= 0 && gold <= player.coins &&
    Array.isArray(goodIds) && hasAllCards(player.stall, goodIds) &&
    Array.isArray(bagPromiseGoodIds) && bagPromiseGoodIds.every((id) => findGoodById(id)) &&
    typeof promise === 'string'
  );
}

const INVALID_BRIBE_ERROR = 'Esse suborno não vale. Ofereça só moedas e cartas da barraca que você tenha.';

// Depois que a bolsa é avaliada, ela sai da mão do Xerife e a contraproposta perde o sentido.
function releaseBag(match: Match, target: Player): void {
  target.demand = undefined;
  if (match.bagInHand?.targetPlayerId === target.id) match.bagInHand = undefined;
  delete match.looseStuds?.[target.id];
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
  notifyRoomChanged(roomId);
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
    p.coins = STARTING_COINS;
    p.demand = undefined;
    p.seeingScore = undefined;
  });

  room.started = true;
  room.currentMatch = {
    id: `match-${room.id}-${Date.now()}`,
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
  if (player.isReady) {
    return { success: false, error: 'Você já trocou as cartas nesta rodada.' };
  }
  if (discardGoodIds.length > 5) {
    return { success: false, error: 'You can discard at most 5 cards' };
  }
  if (!hasAllCards(player.hand, discardGoodIds)) {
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
  if (player.isReady) {
    return { success: false, error: 'Sua bolsa já está fechada.' };
  }
  if (goodIds.length < 1 || goodIds.length > 5) {
    return { success: false, error: 'A bag must contain between 1 and 5 goods' };
  }
  if (!hasAllCards(player.hand, goodIds)) {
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
  if (player.isReady) {
    return { success: false, error: 'Você já declarou nesta rodada.' };
  }
  if (!validateDeclaration(declaration)) {
    return { success: false, error: 'Declaration must state 1 legal good type and a quantity from 1 to 5' };
  }
  if (declaration.quantity !== player.bag.length) {
    return { success: false, error: 'Declared quantity must match the exact number of goods in the bag' };
  }

  if (!isValidBribe(player, bribe)) {
    return { success: false, error: INVALID_BRIBE_ERROR };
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

  if (!isValidBribe(player, bribe)) {
    return { success: false, error: INVALID_BRIBE_ERROR };
  }

  player.bribe = bribe;
  reconsiderBribe(room, player);
  match.actions.push({ playerId, type: 'bribe', payload: { bribe }, round: match.round, timestamp: Date.now() });
  return { success: true, room };
}

function findPendingTarget(roomId: string, sheriffId: string, targetPlayerId: string) {
  const result = getMatchAndPlayer(roomId, sheriffId);
  if ('error' in result) return { error: result.error } as const;
  const { room, match } = result;
  if (match.phase !== 'inspection') return { error: 'A Fiscalização não está aberta.' } as const;
  if (!match.sheriffIds.includes(sheriffId)) return { error: 'Só o Xerife mexe nas bolsas.' } as const;
  const target = room.players.find((item) => item.id === targetPlayerId);
  if (!target || target.role !== 'merchant' || !target.declaration || target.isReady) {
    return { error: 'Essa bolsa não está esperando avaliação.' } as const;
  }
  return { room, match, target } as const;
}

// O Xerife pega uma bolsa e abre ou fecha botões à vista da mesa. Não decide nada. Sem dizer quantos botões,
// ele só pega a bolsa, do jeito que ela estava. A que sai da mão volta para o dono como ficou.
export function handleBag(
  roomId: string,
  sheriffId: string,
  targetPlayerId: string,
  openStuds?: number,
): { success: boolean; error?: string; room?: Room } {
  const found = findPendingTarget(roomId, sheriffId, targetPlayerId);
  if ('error' in found) return { success: false, error: found.error };
  const { match } = found;
  const inHand = match.bagInHand;
  const loose = (match.looseStuds ??= {});
  const studs = openStuds ?? (inHand?.targetPlayerId === targetPlayerId ? inHand.openStuds : loose[targetPlayerId] ?? 0);
  if (studs !== 0 && studs !== 1 && studs !== 2) {
    return { success: false, error: 'O terceiro botão só abre com a decisão de inspecionar.' };
  }
  if (inHand && inHand.targetPlayerId !== targetPlayerId && inHand.openStuds > 0) loose[inHand.targetPlayerId] = inHand.openStuds as 1 | 2;
  delete loose[targetPlayerId];
  match.bagInHand = { targetPlayerId, openStuds: studs };
  return { success: true, room: found.room };
}

// Contraproposta: o Xerife diz quanto quer. Quem paga continua sendo o mercador, pelo suborno normal.
export function demandBribe(
  roomId: string,
  sheriffId: string,
  targetPlayerId: string,
  gold: number,
): { success: boolean; error?: string; room?: Room } {
  const found = findPendingTarget(roomId, sheriffId, targetPlayerId);
  if ('error' in found) return { success: false, error: found.error };
  if (!Number.isInteger(gold) || gold < 1 || gold > found.target.coins) {
    return { success: false, error: 'Peça um valor que o mercador consiga pagar.' };
  }
  found.target.demand = gold;
  return { success: true, room: found.room };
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
      inspectorIds: [fiscal.id],
    },
    round: match.round,
    timestamp: Date.now(),
  });

  target.bag = [];
  target.isReady = true;
  releaseBag(match, target);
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
      inspectorIds: [...match.sheriffIds],
    },
    round: match.round,
    timestamp: Date.now(),
  });

  target.bag = [];
  target.isReady = true;
  releaseBag(match, target);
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
      inspectorIds: [fiscalA.id, fiscalB.id],
    },
    round: match.round,
    timestamp: Date.now(),
  });

  target.bag = [];
  target.isReady = true;
  releaseBag(match, target);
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
    player.demand = undefined;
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

    if (match.phase === 'inspection') callBotSheriff(room);
    return;
  }
}

// Espera antes de cada passo do bot Xerife. Dá tempo de o mercador ver o pedido e responder.
const BOT_STEP_MS = [2500, 6000, 4000, 4000];
// Chance de o bot, a cada botão, largar a bolsa aberta e ir ameaçar outra. Cada bolsa é largada uma vez só.
const BOT_BLUFF_CHANCE = 0.3;
// O que o bot acha de cada bolsa da rodada: ele larga e volta com o mesmo palpite.
const botViews = new WeakMap<Match, Map<string, { hunch: number; bluffed: boolean }>>();
function viewsOf(match: Match) {
  if (!botViews.has(match)) botViews.set(match, new Map());
  return botViews.get(match)!;
}
const bagKey = (match: Match, targetId: string) => `${match.round}:${targetId}`;

// Que bolsa espera por um bot, e quais bots decidem sobre ela. Com um Fiscal de carne e osso na dupla,
// é a pessoa quem escolhe a bolsa; o bot só opina sobre a que está na mão dela.
function pendingForBots(room: Room): { bots: Player[]; target: Player } | undefined {
  const match = room.currentMatch!;
  const pending = activeMerchants(room).filter((merchant) => !merchant.isReady && merchant.declaration);
  const inHand = pending.find((merchant) => merchant.id === match.bagInHand?.targetPlayerId);
  const officers = room.players.filter((player) => match.sheriffIds.includes(player.id));
  const bots = officers.filter((player) => player.isBot);
  if (bots.length === 0) return undefined;
  if (bots.length === officers.length) {
    const target = inHand ?? pending[0];
    return target && { bots, target };
  }
  const stancesOn = (merchant: Player) => match.pendingFiscalDecisions?.[merchant.id] ?? {};
  const target = [inHand, ...pending].find(
    (merchant) => merchant && !stancesOn(merchant)[bots[0].id] && (merchant === inHand || Object.keys(stancesOn(merchant)).length > 0),
  );
  return target && { bots, target };
}

function callBotSheriff(room: Room): void {
  const match = room.currentMatch!;
  if (hasTimer(`${match.id}:bot`)) return;
  const pending = pendingForBots(room);
  if (!pending) return;
  const { bots, target } = pending;
  if (match.bagInHand?.targetPlayerId !== target.id) handleBag(room.id, bots[0].id, target.id);
  // Um palpite por bolsa: duas situações iguais nem sempre terminam igual, e o preço não muda no meio.
  const views = viewsOf(match);
  const key = bagKey(match, target.id);
  const returning = Boolean(views.get(key)?.bluffed);
  if (!returning) views.set(key, { hunch: Math.random() * 4 - 2, bluffed: false });
  scheduleBotStep(room.id, match.id, target.id, returning ? match.bagInHand!.openStuds + 1 : 0);
}

function scheduleBotStep(roomId: string, matchId: string, targetId: string, step: number): void {
  scheduleTimer(`${matchId}:bot`, BOT_STEP_MS[step], () => {
    takeBotStep(roomId, matchId, targetId, step);
    notifyRoomChanged(roomId);
  });
}

// Pede um preço, abre dois botões à vista da mesa e só então decide; às vezes larga a bolsa aberta, ameaça
// outra e volta. Aceita o suborno no instante em que
// a oferta vale mais do que ele espera ganhar abrindo.
function takeBotStep(roomId: string, matchId: string, targetId: string, step: number): void {
  const room = getRoomById(roomId);
  const match = room?.currentMatch;
  if (!room || !match || match.id !== matchId || match.finished || match.phase !== 'inspection') return;
  const pending = pendingForBots(room);
  if (pending?.target.id !== targetId) return autoResolveBots(roomId);

  const { bots, target } = pending;
  const alone = bots.length === match.sheriffIds.length;
  const view = viewsOf(match).get(bagKey(match, targetId))!;
  const gain = ganhoEmAbrir(target, match.actions) + view.hunch;
  // Palavra dada: quem paga o que o bot pediu passa, mesmo que a oferta o deixe mais desconfiado.
  const price = (alone ? target.demand : undefined) ?? Math.max(gain, 0) + 1;
  const offer = valorDaOferta(target, match.actions);
  const decide = (decision: 'inspect' | 'letPass', acceptBribe: boolean) => {
    bots.forEach((bot) =>
      match.isSixPlayerVariant
        ? fiscalDecision(roomId, bot.id, targetId, decision, acceptBribe)
        : sheriffDecision(roomId, bot.id, targetId, decision, acceptBribe),
    );
    autoResolveBots(roomId);
  };

  if (offer >= price) return decide('letPass', true);
  if (gain <= 0) return decide('letPass', false);
  if (alone && step > 1 && !view.bluffed && Math.random() < BOT_BLUFF_CHANCE) {
    const others = activeMerchants(room).filter((merchant) => merchant.id !== targetId && !merchant.isReady && merchant.declaration);
    const next = others.find((merchant) => !viewsOf(match).has(bagKey(match, merchant.id))) ?? others[0];
    if (next) {
      view.bluffed = true;
      handleBag(roomId, bots[0].id, next.id);
      return autoResolveBots(roomId);
    }
  }
  if (step === BOT_STEP_MS.length - 1) return decide('inspect', false);
  if (step === 0 && alone && target.coins > 0) demandBribe(roomId, bots[0].id, targetId, Math.min(target.coins, Math.ceil(price)));
  if (step > 0 && alone) handleBag(roomId, bots[0].id, targetId, step);
  scheduleBotStep(roomId, matchId, targetId, step + 1);
}

// Oferta nova faz o bot da dupla de Fiscais pensar de novo, se a pessoa ainda não decidiu.
function reconsiderBribe(room: Room, target: Player): void {
  const stances = room.currentMatch?.pendingFiscalDecisions?.[target.id];
  if (!stances) return;
  room.players.filter((player) => player.isBot).forEach((bot) => delete stances[bot.id]);
}

// Mesma mesa, outra partida: volta para a sala com quem estava jogando. Quem foi expulso ou saiu perde o
// lugar, e os outros continuam vendo o placar até resolverem voltar.
export function reopenTable(roomId: string, playerId: string): { success: boolean; error?: string } {
  const room = getRoomById(roomId);
  if (!room) return { success: false, error: 'Room not found' };
  if (room.started && !room.currentMatch?.finished) return { success: false, error: 'A partida ainda não terminou.' };

  if (room.started) {
    clearAllTimersForMatch(room.currentMatch!.id);
    room.started = false;
    room.currentMatch = undefined;
    room.players = room.players.filter((player) => !player.isBot && !player.leftTable);
    room.players.forEach((player) => {
      player.seeingScore = true;
      player.role = 'merchant';
      player.hand = [];
      player.bag = [];
      player.stall = [];
    });
    if (!room.players.some((player) => player.id === room.hostId)) room.hostId = playerId;
  }
  const player = room.players.find((item) => item.id === playerId);
  if (player) player.seeingScore = undefined;
  return { success: true };
}

export function getFinalResults(roomId: string) {
  const room = getRoomById(roomId);
  if (!room || !room.currentMatch) {
    return { success: false, error: 'Room or match not found' } as const;
  }
  // Antes do fim, o valor da barraca entregaria o contrabando dos outros.
  if (!room.currentMatch.finished) {
    return { success: false, error: 'A partida ainda não terminou.' } as const;
  }
  const scores = calculateFinalScores(room.players);
  const winners = determineWinner(scores);
  return { success: true, scores, winners } as const;
}
