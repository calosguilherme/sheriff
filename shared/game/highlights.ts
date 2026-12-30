import type { InspectionActionPayload, MatchAction, Player } from './types.js';
import { findGoodById, legalGoods } from './rules.ts';

export interface Highlight {
  id: 'boldestLie' | 'sharpestEye' | 'costliestDoubt' | 'openHand' | 'neverLied';
  playerId: string;
  text: string;
}

export interface Crown {
  goodId: string;
  goodName: string;
  kings: string[];
  count: number;
  // Vazio quando há empate no Rei: os empatados dividem os dois bônus.
  queens: string[];
  queenCount: number;
}

interface Resolved {
  action: MatchAction;
  payload: InspectionActionPayload;
  lies: number;
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

function topOf(totals: Map<string, number>): [string, number] | undefined {
  return [...totals.entries()].filter(([, total]) => total > 0).sort((a, b) => b[1] - a[1])[0];
}

// Lembranças da partida, tiradas só do que aconteceu nela. Usada quando a partida já acabou:
// conta mentiras de bolsas que passaram fechadas.
export function matchHighlights(actions: MatchAction[], players: Player[]): Highlight[] {
  const resolved: Resolved[] = actions
    .filter((action) => action.type === 'inspect' || action.type === 'pass')
    .map((action) => {
      const payload = action.payload as unknown as InspectionActionPayload;
      const goodIds = [
        ...payload.toStall.map((good) => good.id),
        ...payload.confiscated.map((good) => good.id),
        ...(payload.bribeSettlement?.deliveredBagGoodIds ?? []),
      ];
      return { action, payload, lies: goodIds.filter((id) => id !== payload.declaration.declaredGoodId).length };
    });

  const highlights: Highlight[] = [];

  const boldest = resolved.filter((r) => r.action.type === 'pass' && r.lies > 0).sort((a, b) => b.lies - a.lies)[0];
  if (boldest) {
    const declared = findGoodById(boldest.payload.declaration.declaredGoodId)?.name ?? '?';
    highlights.push({
      id: 'boldestLie',
      playerId: boldest.action.playerId,
      text: `Na rodada ${boldest.action.round}, jurou que era tudo ${declared}. ${plural(boldest.lies, 'carta não era', 'cartas não eram')}, e ninguém abriu.`,
    });
  }

  const caught = new Map<string, number>();
  const paid = new Map<string, number>();
  const bribes = new Map<string, number>();
  resolved.forEach(({ action, payload }) => {
    payload.inspectorIds.forEach((id) => {
      if (payload.honest === false) caught.set(id, (caught.get(id) ?? 0) + 1);
      paid.set(id, (paid.get(id) ?? 0) + payload.sheriffPaysToMerchant / payload.inspectorIds.length);
    });
    bribes.set(action.playerId, (bribes.get(action.playerId) ?? 0) + (payload.bribeSettlement?.gold ?? 0));
  });

  const sharpest = topOf(caught);
  if (sharpest) {
    highlights.push({ id: 'sharpestEye', playerId: sharpest[0], text: `Abriu a bolsa certa ${plural(sharpest[1], 'vez', 'vezes')}.` });
  }
  const costliest = topOf(paid);
  if (costliest) {
    highlights.push({ id: 'costliestDoubt', playerId: costliest[0], text: `Pagou ${plural(Math.round(costliest[1]), 'moeda', 'moedas')} por duvidar de gente honesta.` });
  }
  const mostGenerous = topOf(bribes);
  if (mostGenerous) {
    highlights.push({ id: 'openHand', playerId: mostGenerous[0], text: `Deixou ${plural(mostGenerous[1], 'moeda', 'moedas')} em suborno.` });
  }
  const honest = players.find((player) => {
    const own = resolved.filter((r) => r.action.playerId === player.id);
    return own.length >= 2 && own.every((r) => r.lies === 0);
  });
  if (honest) {
    highlights.push({ id: 'neverLied', playerId: honest.id, text: 'Não mentiu nenhuma vez na partida inteira.' });
  }
  return highlights;
}

// Todas as mercadorias legais, com quem está na frente, contando só o que é público nas barracas.
// Não conta Mercadorias Reais: elas são contrabando, e mostrar o efeito delas entregaria quem as tem.
export function publicCrowns(players: Player[]): Crown[] {
  return countCrowns(players.map((player) => ({ ...player, stall: player.stall.filter((good) => good.type === 'legal') })));
}

// Quem levou cada bônus de Rei e Rainha, com a mesma contagem usada na pontuação.
export function goodCrowns(players: Player[]): Crown[] {
  return countCrowns(players).filter((crown) => crown.count > 0);
}

function countCrowns(players: Player[]): Crown[] {
  return legalGoods.map((good) => {
    const counts = players.map((player) => ({
      id: player.id,
      count: player.stall.reduce(
        (sum, item) => sum + (item.id === good.id ? 1 : item.royalConvertsToGoodId === good.id ? item.royalConvertsToCount ?? 0 : 0),
        0,
      ),
    }));
    const holders = (count: number) => (count === 0 ? [] : counts.filter((entry) => entry.count === count).map((entry) => entry.id));
    const count = Math.max(0, ...counts.map((entry) => entry.count));
    const kings = holders(count);
    const queenCount = kings.length === 1 ? Math.max(0, ...counts.filter((entry) => entry.count < count).map((entry) => entry.count)) : 0;
    return { goodId: good.id, goodName: good.name, kings, count, queens: holders(queenCount), queenCount };
  });
}
