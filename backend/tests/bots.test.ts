import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { autoResolveBots, fiscalDecision, handleBag, offerBribe, startMatch } from '../src/services/gameService.ts';
import { ganhoEmAbrir, pickBotBag, pickBotDeclaration, suspeita, valorDaOferta } from '../src/services/bots.ts';
import { createRoomModel } from '../src/models/gameModels.ts';
import { findGoodById } from '../../shared/game/rules.ts';
import type { MatchAction, Player } from '../../shared/game/types.ts';

const cartas = (...ids: string[]) => ids.map((id) => ({ ...findGoodById(id)! }));
const abertura = (id: string, honest: boolean) => ({ playerId: id, type: 'inspect', round: 1, timestamp: 1, payload: { honest } }) as unknown as MatchAction;

// Mesa já na Fiscalização, com o Xerife (ou os Fiscais escolhidos) trocado por bot.
function naFiscalizacao(t: TestContext, pessoas: number, bots: number, bolsa = ['apple', 'apple', 'apple', 'apple', 'apple']) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const room = createRoomModel('p0', 'P0', 'public');
  for (let i = 1; i < pessoas; i += 1) room.players.push({ ...room.players[0], id: `p${i}`, name: `P${i}` });
  assert.ok(startMatch(room.id).success);
  const match = room.currentMatch!;
  match.phase = 'inspection';
  const doCargo = room.players.filter((p) => match.sheriffIds.includes(p.id));
  doCargo.slice(0, bots).forEach((p) => { p.isBot = true; });
  const mercadores = room.players.filter((p) => p.role === 'merchant');
  mercadores.forEach((p) => {
    p.bag = cartas(...bolsa);
    p.declaration = { quantity: bolsa.length, declaredGoodId: 'apple' };
  });
  return { room, match, doCargo, mercadores };
}

test('bot Xerife: pega a bolsa, espera, pede um preço e só depois decide', (t) => {
  t.mock.method(Math, 'random', () => 0.99);
  const { room, match, mercadores } = naFiscalizacao(t, 3, 1);
  autoResolveBots(room.id);
  assert.equal(match.bagInHand?.targetPlayerId, mercadores[0].id, 'a bolsa vai para o meio da mesa');
  assert.ok(mercadores.every((m) => !m.isReady), 'ninguém é julgado na hora');
  t.mock.timers.tick(2500);
  assert.ok(mercadores[0].demand! > 0, 'diz quanto quer');
  t.mock.timers.tick(6000);
  assert.equal(match.bagInHand?.openStuds, 1);
  t.mock.timers.tick(4000);
  assert.equal(match.bagInHand?.openStuds, 2);
  t.mock.timers.tick(4000);
  assert.ok(mercadores[0].isReady);
  assert.equal(match.actions.at(-1)!.type, 'inspect');
});

test('bot Xerife: quem paga o que ele pede passa sem abrir', (t) => {
  t.mock.method(Math, 'random', () => 0.99);
  const { room, match, doCargo, mercadores } = naFiscalizacao(t, 3, 1);
  autoResolveBots(room.id);
  t.mock.timers.tick(2500);
  const pedido = mercadores[0].demand!;
  assert.ok(offerBribe(room.id, mercadores[0].id, { gold: pedido }).success);
  t.mock.timers.tick(6000);
  const ultima = match.actions.at(-1)!;
  assert.equal(ultima.type, 'pass');
  assert.equal((ultima.payload as { bribeAccepted: boolean }).bribeAccepted, true);
  assert.equal(doCargo[0].coins, 50 + pedido);
});

test('bot Xerife: uma moedinha não compra quem está desconfiado', (t) => {
  t.mock.method(Math, 'random', () => 0.99);
  const { room, match, mercadores } = naFiscalizacao(t, 3, 1);
  autoResolveBots(room.id);
  offerBribe(room.id, mercadores[0].id, { gold: 1 });
  t.mock.timers.tick(2500); t.mock.timers.tick(6000); t.mock.timers.tick(4000); t.mock.timers.tick(4000);
  assert.equal(match.actions.at(-1)!.type, 'inspect');
});

test('bot Xerife: decide igual com a bolsa honesta e com a bolsa cheia de contrabando', (t) => {
  const historia = (bolsa: string[]) => {
    const mesa = naFiscalizacao(t, 3, 1, bolsa);
    autoResolveBots(mesa.room.id);
    const vistas: unknown[] = [];
    for (const passo of [2500, 6000, 4000, 4000]) {
      t.mock.timers.tick(passo);
      vistas.push([mesa.mercadores[0].demand, mesa.match.bagInHand?.openStuds, mesa.match.actions.at(-1)?.type]);
    }
    t.mock.timers.reset();
    return vistas;
  };
  t.mock.method(Math, 'random', () => 0.99);
  assert.deepEqual(historia(['apple', 'apple', 'apple', 'apple', 'apple']), historia(['silk', 'silk', 'crossbow', 'mead', 'pepper']));
});

test('bot Xerife: resolve todas as bolsas e a rodada anda', (t) => {
  const { room, match, mercadores } = naFiscalizacao(t, 5, 1);
  autoResolveBots(room.id);
  for (let i = 0; i < 100 && match.phase === 'inspection'; i += 1) t.mock.timers.tick(1000);
  assert.ok(mercadores.every((m) => m.isReady));
  assert.equal(match.phase, 'roundEnd');
});

test('dupla de Fiscais: o bot espera a pessoa pegar a bolsa e opina só sobre ela', (t) => {
  const { room, match, doCargo, mercadores } = naFiscalizacao(t, 6, 1);
  autoResolveBots(room.id);
  t.mock.timers.tick(20000);
  assert.deepEqual(match.pendingFiscalDecisions ?? {}, {}, 'sem bolsa na mão, o bot não opina');
  const pessoa = doCargo.find((p) => !p.isBot)!;
  const bot = doCargo.find((p) => p.isBot)!;
  handleBag(room.id, pessoa.id, mercadores[1].id, 0);
  autoResolveBots(room.id);
  for (const passo of [2500, 6000, 4000, 4000]) t.mock.timers.tick(passo);
  assert.ok(match.pendingFiscalDecisions?.[mercadores[1].id]?.[bot.id]);
  assert.equal(mercadores[1].isReady, false);
  assert.ok(fiscalDecision(room.id, pessoa.id, mercadores[1].id, 'letPass', false).success);
  assert.equal(mercadores[1].isReady, true);
});

test('dupla de Fiscais: se a pessoa decide antes, o bot responde', (t) => {
  const { room, doCargo, mercadores } = naFiscalizacao(t, 6, 1);
  const pessoa = doCargo.find((p) => !p.isBot)!;
  fiscalDecision(room.id, pessoa.id, mercadores[2].id, 'letPass', false);
  autoResolveBots(room.id);
  for (const passo of [2500, 6000, 4000, 4000]) t.mock.timers.tick(passo);
  assert.equal(mercadores[2].isReady, true);
});

test('dupla de Fiscais: dois bots terminam a rodada sozinhos', (t) => {
  const { room, match, mercadores } = naFiscalizacao(t, 6, 2);
  autoResolveBots(room.id);
  for (let i = 0; i < 100 && match.phase === 'inspection'; i += 1) t.mock.timers.tick(1000);
  assert.ok(mercadores.every((m) => m.isReady));
  assert.equal(match.phase, 'roundEnd');
});

test('desconfiança: fama, tamanho da bolsa e oferta contam', () => {
  const quem = { id: 'x', declaration: { quantity: 3, declaredGoodId: 'apple' } };
  const base = suspeita(quem, []);
  assert.ok(suspeita(quem, [abertura('x', false)]) > base, 'quem já foi pego');
  assert.ok(suspeita(quem, [abertura('x', true)]) < base, 'quem já se provou honesto');
  assert.ok(suspeita(quem, [abertura('outro', false)]) === base, 'a fama dos outros não pega');
  assert.ok(ganhoEmAbrir({ ...quem, declaration: { quantity: 5, declaredGoodId: 'apple' } }, []) > ganhoEmAbrir(quem, []));
  assert.ok(suspeita({ ...quem, bribe: { gold: 3 } }, []) > base);
});

test('oferta: moeda vale inteira, promessa da bolsa vale pouco e nada depois de um blefe', () => {
  const oferta = { id: 'x', bribe: { gold: 2, goodIds: ['chicken'], bagPromiseGoodIds: ['silk'] } };
  assert.equal(valorDaOferta(oferta, []), 2 + 4 + 0.35 * 8);
  const blefe = { playerId: 'x', type: 'pass', round: 1, timestamp: 1, payload: { bribeSettlement: { unfulfilledBagPromiseGoodIds: ['silk'] } } } as unknown as MatchAction;
  assert.equal(valorDaOferta(oferta, [blefe]), 2 + 4);
  assert.equal(valorDaOferta({ id: 'x' }, []), 0);
});

test('bot mercador: leva o melhor conjunto honesto e às vezes arrisca um contrabando', () => {
  const bot = { isBot: true, hand: cartas('apple', 'silk', 'bread', 'bread', 'chicken', 'pepper') } as Player;
  assert.deepEqual(pickBotBag(bot, () => 0.9), ['bread', 'bread']);
  assert.deepEqual(pickBotBag(bot, () => 0), ['bread', 'bread', 'silk']);
  assert.deepEqual(pickBotBag({ ...bot, isBot: false }, () => 0), ['bread', 'bread'], 'quem perdeu o tempo não arrisca');
  assert.deepEqual(pickBotBag({ ...bot, hand: cartas('silk', 'pepper') }, () => 0.9), ['pepper'], 'sem legal, leva o mais barato');
  assert.deepEqual(pickBotDeclaration({ ...bot, bag: cartas('silk', 'bread', 'bread') }), { quantity: 3, declaredGoodId: 'bread' });
});
