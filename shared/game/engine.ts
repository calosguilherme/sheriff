import type { GamePhase, Good, Match, Player } from './types.js';
import { requiredSheriffRotations } from './rules.ts';

export const HAND_SIZE = 6;

export function nextPhase(current: GamePhase): GamePhase {
  switch (current) {
    case 'transaction':
      return 'loading';
    case 'loading':
      return 'declaration';
    case 'declaration':
      return 'inspection';
    case 'inspection':
      return 'roundEnd';
    default:
      return 'transaction';
  }
}

export function isRoundComplete(match: Match): boolean {
  return match.phase === 'roundEnd';
}

export function getNextSheriff(players: Player[], currentSheriffId: string): string {
  const index = players.findIndex((player) => player.id === currentSheriffId);
  if (index === -1 || index === players.length - 1) {
    return players[0].id;
  }
  return players[index + 1].id;
}

export function shuffle<T>(cards: T[]): T[] {
  for (let i = cards.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export function dealInitialHands(deck: Good[], players: Player[], handSize: number = HAND_SIZE): void {
  players.forEach((player) => {
    player.hand = deck.splice(0, handSize);
  });
}

export function drawUpToHandSize(player: Player, deck: Good[], discard: Good[], handSize: number = HAND_SIZE): void {
  while (player.hand.length < handSize) {
    if (deck.length === 0) {
      if (discard.length === 0) return;
      deck.push(...shuffle(discard.splice(0, discard.length)));
    }
    const card = deck.shift();
    if (!card) return;
    player.hand.push(card);
  }
}

export interface SheriffRotationResult {
  nextSheriffId: string;
  gameFinished: boolean;
}

export function advanceSheriff(match: Match, players: Player[]): SheriffRotationResult {
  const currentSheriffId = match.sheriffIds[0];
  const currentSheriff = players.find((player) => player.id === currentSheriffId);
  if (currentSheriff) {
    currentSheriff.sheriffCount += 1;
    currentSheriff.role = 'merchant';
  }

  const required = requiredSheriffRotations(players.length);
  const gameFinished = players.every((player) => player.sheriffCount >= required);

  const nextSheriffId = getNextSheriff(players, currentSheriffId);
  const nextSheriff = players.find((player) => player.id === nextSheriffId);
  if (nextSheriff && !gameFinished) {
    nextSheriff.role = 'sheriff';
  }

  return { nextSheriffId, gameFinished };
}

export interface FiscalRotationResult {
  nextFiscalIds: string[];
  gameFinished: boolean;
}

// Regra para 6 Participantes: substitui advanceSheriff — o jogo termina quando as 3 duplas
// de Fiscais pré-embaralhadas em match.fiscalPairings se esgotam (6 Cartas de Fiscal ÷ 2/rodada).
export function advanceFiscals(match: Match, players: Player[]): FiscalRotationResult {
  match.sheriffIds.forEach((id) => {
    const fiscal = players.find((player) => player.id === id);
    if (fiscal) {
      fiscal.sheriffCount += 1;
      fiscal.role = 'merchant';
    }
  });

  const pairings = match.fiscalPairings ?? [];
  const nextIndex = (match.fiscalRoundIndex ?? 0) + 1;
  const gameFinished = nextIndex >= pairings.length;
  const nextFiscalIds = gameFinished ? [] : pairings[nextIndex];

  nextFiscalIds.forEach((id) => {
    const fiscal = players.find((player) => player.id === id);
    if (fiscal) fiscal.role = 'sheriff';
  });

  return { nextFiscalIds, gameFinished };
}
