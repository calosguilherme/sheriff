import type { Declaration, Good, Player } from './types.js';

export const legalGoods: Good[] = [
  { id: 'apple', name: 'Maçã', type: 'legal', value: 2, penalty: 2, description: 'Fresh apples.' },
  { id: 'cheese', name: 'Queijo', type: 'legal', value: 3, penalty: 2, description: 'Aged cheese.' },
  { id: 'bread', name: 'Pão', type: 'legal', value: 3, penalty: 2, description: 'Freshly baked bread.' },
  { id: 'chicken', name: 'Galinha', type: 'legal', value: 4, penalty: 2, description: 'Live chicken.' },
];

export const illegalGoods: Good[] = [
  { id: 'pepper', name: 'Pimenta', type: 'illegal', value: 6, penalty: 4, description: 'Exotic pepper.' },
  { id: 'mead', name: 'Hidromel', type: 'illegal', value: 7, penalty: 4, description: 'Fermented honey wine.' },
  { id: 'silk', name: 'Seda', type: 'illegal', value: 8, penalty: 4, description: 'Smuggled silk.' },
  { id: 'crossbow', name: 'Besta', type: 'illegal', value: 9, penalty: 4, description: 'Hidden crossbow.' },
];

export const allGoods: Good[] = [...legalGoods, ...illegalGoods];

// Mercadorias Reais (regra opcional, manual página 13/16): contam como Contrabando para
// declaração/fiscalização, mas cada carta soma unidades "fantasma" da Mercadoria Legal
// correspondente ao calcular os Bônus de Rei e Rainha no fim da partida.
export const royalGoods: Good[] = [
  {
    id: 'royalGreenApple',
    name: 'Maçã Verde',
    type: 'illegal',
    value: 4,
    penalty: 3,
    description: 'Royal green apple. Counts as contraband, worth 2 Maçãs for King/Queen scoring.',
    royalConvertsToGoodId: 'apple',
    royalConvertsToCount: 2,
  },
  {
    id: 'royalGoldenApple',
    name: 'Maçã Dourada',
    type: 'illegal',
    value: 6,
    penalty: 4,
    description: 'Royal golden apple. Counts as contraband, worth 2 Maçãs for King/Queen scoring.',
    royalConvertsToGoodId: 'apple',
    royalConvertsToCount: 2,
  },
  {
    id: 'royalGorgonzola',
    name: 'Queijo Gorgonzola',
    type: 'illegal',
    value: 9,
    penalty: 5,
    description: 'Royal gorgonzola cheese. Counts as contraband, worth 2 Queijos for King/Queen scoring.',
    royalConvertsToGoodId: 'cheese',
    royalConvertsToCount: 2,
  },
  {
    id: 'royalWholeBread',
    name: 'Pão Integral',
    type: 'illegal',
    value: 6,
    penalty: 4,
    description: 'Royal whole-grain bread. Counts as contraband, worth 2 Pães for King/Queen scoring.',
    royalConvertsToGoodId: 'bread',
    royalConvertsToCount: 2,
  },
  {
    id: 'royalRyeBread',
    name: 'Pão de Centeio',
    type: 'illegal',
    value: 9,
    penalty: 5,
    description: 'Royal rye bread. Counts as contraband, worth 2 Pães for King/Queen scoring.',
    royalConvertsToGoodId: 'bread',
    royalConvertsToCount: 2,
  },
  {
    id: 'royalRooster',
    name: 'Galo Real',
    type: 'illegal',
    value: 8,
    penalty: 4,
    description: 'Royal rooster. Counts as contraband, worth 2 Galinhas for King/Queen scoring.',
    royalConvertsToGoodId: 'chicken',
    royalConvertsToCount: 2,
  },
];

export const allGoodsIncludingRoyal: Good[] = [...legalGoods, ...illegalGoods, ...royalGoods];

const CARD_COUNTS_3_PLAYERS: Record<string, number> = {
  apple: 48,
  cheese: 36,
  bread: 0,
  chicken: 24,
  pepper: 18,
  mead: 16,
  silk: 9,
  crossbow: 5,
};

const CARD_COUNTS_4_TO_6_PLAYERS: Record<string, number> = {
  apple: 48,
  cheese: 36,
  bread: 36,
  chicken: 24,
  pepper: 22,
  mead: 21,
  silk: 12,
  crossbow: 5,
};

// Contagens oficiais por número de jogadores (manual página 16). A tabela detalhada soma 4
// cartas (3 jogadores) / 10 cartas (4-6 jogadores) — usada como fonte de verdade em vez do
// resumo textual do manual que menciona "12 Mercadorias Reais" no total da caixa.
const ROYAL_CARD_COUNTS_3_PLAYERS: Record<string, number> = {
  royalGreenApple: 2,
  royalGoldenApple: 1,
  royalGorgonzola: 0,
  royalWholeBread: 0,
  royalRyeBread: 0,
  royalRooster: 1,
};

const ROYAL_CARD_COUNTS_4_TO_6_PLAYERS: Record<string, number> = {
  royalGreenApple: 2,
  royalGoldenApple: 2,
  royalGorgonzola: 1,
  royalWholeBread: 2,
  royalRyeBread: 1,
  royalRooster: 2,
};

export function buildOfficialDeck(playerCount: number, royalGoodsEnabled = false): Good[] {
  const counts = playerCount <= 3 ? CARD_COUNTS_3_PLAYERS : CARD_COUNTS_4_TO_6_PLAYERS;
  const deck: Good[] = [];
  allGoods.forEach((good) => {
    const count = counts[good.id] ?? 0;
    for (let i = 0; i < count; i += 1) {
      deck.push({ ...good });
    }
  });

  if (royalGoodsEnabled && playerCount >= 4) {
    const royalCounts = playerCount <= 3 ? ROYAL_CARD_COUNTS_3_PLAYERS : ROYAL_CARD_COUNTS_4_TO_6_PLAYERS;
    royalGoods.forEach((good) => {
      const count = royalCounts[good.id] ?? 0;
      for (let i = 0; i < count; i += 1) {
        deck.push({ ...good });
      }
    });
  }

  return deck;
}

export const KING_QUEEN_BONUS: Record<string, { king: number; queen: number }> = {
  apple: { king: 20, queen: 10 },
  cheese: { king: 15, queen: 10 },
  bread: { king: 15, queen: 10 },
  chicken: { king: 10, queen: 5 },
};

export function findGoodById(goodId: string): Good | undefined {
  return allGoodsIncludingRoyal.find((good) => good.id === goodId);
}

// Contrabando de outra pessoa: dá para saber que está lá, não qual é.
export const hiddenIllicit: Good = { id: 'illicit', name: 'Ilícito', type: 'illegal', value: 0, penalty: 0, description: '' };

// Como findGoodById, mas aceita também o contrabando de nome escondido.
export function findSeenGood(goodId: string): Good | undefined {
  return goodId === hiddenIllicit.id ? hiddenIllicit : findGoodById(goodId);
}

export function isLegalGood(good: Good): boolean {
  return good.type === 'legal';
}

export function validateDeclaration(declaration: Declaration): boolean {
  const good = findGoodById(declaration.declaredGoodId);
  return Boolean(good && isLegalGood(good) && declaration.quantity >= 1 && declaration.quantity <= 5);
}

export interface InspectionResult {
  honest: boolean;
  toStall: Good[];
  confiscated: Good[];
  sheriffPaysToMerchant: number;
  merchantPaysToSheriff: number;
}

export function resolveInspection(bag: Good[], declaration: Declaration): InspectionResult {
  const isFullyHonest =
    bag.length === declaration.quantity && bag.every((good) => good.id === declaration.declaredGoodId);

  if (isFullyHonest) {
    const sheriffPaysToMerchant = bag.reduce((sum, good) => sum + good.penalty, 0);
    return { honest: true, toStall: bag, confiscated: [], sheriffPaysToMerchant, merchantPaysToSheriff: 0 };
  }

  const toStall = bag.filter((good) => good.id === declaration.declaredGoodId);
  const confiscated = bag.filter((good) => good.id !== declaration.declaredGoodId);
  const merchantPaysToSheriff = confiscated.reduce((sum, good) => sum + good.penalty, 0);
  return { honest: false, toStall, confiscated, sheriffPaysToMerchant: 0, merchantPaysToSheriff };
}

export function resolveLetPass(bag: Good[]): { toStall: Good[] } {
  return { toStall: bag };
}

export function calculateStallValue(stall: Good[]): number {
  return stall.reduce((sum, good) => sum + good.value, 0);
}

export function calculateKingQueenBonuses(players: Player[]): Record<string, number> {
  const bonuses: Record<string, number> = {};
  players.forEach((player) => {
    bonuses[player.id] = 0;
  });

  legalGoods.forEach((good) => {
    const counts = players
      .map((player) => {
        const directCount = player.stall.filter((item) => item.id === good.id).length;
        const royalPhantomCount = player.stall
          .filter((item) => item.royalConvertsToGoodId === good.id)
          .reduce((sum, item) => sum + (item.royalConvertsToCount ?? 0), 0);
        return { playerId: player.id, count: directCount + royalPhantomCount };
      })
      .filter((entry) => entry.count > 0)
      .sort((a, b) => b.count - a.count);

    if (counts.length === 0) return;

    const bonus = KING_QUEEN_BONUS[good.id];
    const topCount = counts[0].count;
    const kingTied = counts.filter((entry) => entry.count === topCount);

    if (kingTied.length > 1) {
      const pooled = Math.floor((bonus.king + bonus.queen) / kingTied.length);
      kingTied.forEach((entry) => {
        bonuses[entry.playerId] += pooled;
      });
      return;
    }

    bonuses[counts[0].playerId] += bonus.king;

    const remaining = counts.slice(1);
    if (remaining.length === 0) return;

    const secondCount = remaining[0].count;
    const queenTied = remaining.filter((entry) => entry.count === secondCount);
    const queenShare = Math.floor(bonus.queen / queenTied.length);
    queenTied.forEach((entry) => {
      bonuses[entry.playerId] += queenShare;
    });
  });

  return bonuses;
}

export interface FinalScore {
  playerId: string;
  stallValue: number;
  gold: number;
  kingQueenBonus: number;
  total: number;
  legalGoodsCount: number;
  illegalGoodsCount: number;
}

export function calculateFinalScores(players: Player[]): FinalScore[] {
  const bonuses = calculateKingQueenBonuses(players);
  return players.map((player) => {
    const stallValue = calculateStallValue(player.stall);
    const kingQueenBonus = bonuses[player.id] ?? 0;
    return {
      playerId: player.id,
      stallValue,
      gold: player.coins,
      kingQueenBonus,
      total: stallValue + player.coins + kingQueenBonus,
      legalGoodsCount: player.stall.filter(isLegalGood).length,
      illegalGoodsCount: player.stall.filter((good) => !isLegalGood(good)).length,
    };
  });
}

export function determineWinner(scores: FinalScore[]): string[] {
  if (scores.length === 0) return [];
  const maxTotal = Math.max(...scores.map((score) => score.total));
  const topByTotal = scores.filter((score) => score.total === maxTotal);
  if (topByTotal.length === 1) return [topByTotal[0].playerId];

  const maxLegal = Math.max(...topByTotal.map((score) => score.legalGoodsCount));
  const topByLegal = topByTotal.filter((score) => score.legalGoodsCount === maxLegal);
  if (topByLegal.length === 1) return [topByLegal[0].playerId];

  const maxIllegal = Math.max(...topByLegal.map((score) => score.illegalGoodsCount));
  const topByIllegal = topByLegal.filter((score) => score.illegalGoodsCount === maxIllegal);
  return topByIllegal.map((score) => score.playerId);
}

export function requiredSheriffRotations(playerCount: number): number {
  return playerCount <= 3 ? 3 : 2;
}

// Regra para 6 Participantes (manual página 13-14): embaralha os 6 jogadores e os agrupa em
// 3 pares de Fiscais, equivalente a embaralhar as 6 Cartas de Fiscal e comprar 2 por rodada.
export function buildFiscalPairings(playerIds: string[]): string[][] {
  const shuffled = [...playerIds];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const pairings: string[][] = [];
  for (let i = 0; i < shuffled.length; i += 2) {
    pairings.push(shuffled.slice(i, i + 2));
  }
  return pairings;
}

// Paleta de cores de identificação por jogador, sorteada e fixa para toda a partida (até 6
// jogadores por sala). Uma cor por família, para nunca haver dois verdes ou dois roxos na mesma
// mesa. São as seis cores da caixa, na ordem em que os mercadores estão desenhados no tabuleiro.
export const PLAYER_COLOR_PALETTE: string[] = [
  '#2f74c8', // azul
  '#d9a02c', // amarelo
  '#45424c', // preto
  '#b5302b', // vermelho
  '#3f8a3a', // verde
  '#8e3fa0', // roxo
];

export function assignPlayerColors(players: Player[]): void {
  const shuffled = [...PLAYER_COLOR_PALETTE];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  players.forEach((player, index) => {
    player.color = shuffled[index % shuffled.length];
  });
}
