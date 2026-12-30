import test from 'node:test';
import assert from 'node:assert/strict';
import { goodCrowns, matchHighlights } from '../../shared/game/highlights.ts';
import { calculateKingQueenBonuses, findGoodById } from '../../shared/game/rules.ts';

const g = (id: string) => ({ ...findGoodById(id)! });
const p = (id: string, stall: string[] = []) =>
  ({ id, name: id, coins: 50, role: 'merchant', hand: [], bag: [], stall: stall.map(g), sheriffCount: 0, isReady: false, isBot: false }) as any;
const acao = (type: string, playerId: string, round: number, payload: Record<string, unknown>) =>
  ({ type, playerId, round, timestamp: round, payload: { declaration: { quantity: 2, declaredGoodId: 'apple' }, toStall: [], confiscated: [], sheriffPaysToMerchant: 0, merchantPaysToSheriff: 0, bribeAccepted: false, inspectorIds: ['x'], ...payload } }) as any;

test('lembranças contam mentira que passou, faro, dúvida cara e suborno', () => {
  const lista = matchHighlights(
    [
      acao('pass', 'a', 1, { toStall: [g('silk'), g('apple')], bribeAccepted: true, bribeSettlement: { gold: 7, deliveredBagGoodIds: ['mead'] } }),
      acao('inspect', 'b', 1, { honest: false, confiscated: [g('silk')], toStall: [g('apple')] }),
      acao('inspect', 'c', 2, { honest: true, toStall: [g('apple'), g('apple')], sheriffPaysToMerchant: 4 }),
      acao('pass', 'c', 3, { toStall: [g('apple'), g('apple')] }),
    ],
    [p('a'), p('b'), p('c'), p('x')],
  );
  const de = (id: string) => lista.find((h) => h.id === id)!;
  assert.equal(de('boldestLie').playerId, 'a');
  assert.match(de('boldestLie').text, /2 cartas não eram/);
  assert.equal(de('sharpestEye').playerId, 'x');
  assert.match(de('costliestDoubt').text, /4 moedas/);
  assert.match(de('openHand').text, /7 moedas/);
  assert.equal(de('neverLied').playerId, 'c');
});

test('partida sem mentira não inventa mentiroso', () => {
  assert.deepEqual(matchHighlights([], [p('a'), p('b')]), []);
});

test('reis batem com a pontuação, inclusive empate e Mercadoria Real', () => {
  const jogadores = [p('a', ['apple', 'apple']), p('b', ['royalGreenApple']), p('c', ['cheese'])];
  const macas = goodCrowns(jogadores).find((c) => c.goodId === 'apple')!;
  assert.deepEqual(macas.kings, ['a', 'b']);
  const bonus = calculateKingQueenBonuses(jogadores);
  assert.equal(bonus.a, 15);
  assert.equal(bonus.b, 15);
});
