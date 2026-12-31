import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import * as jogo from '../src/services/gameService.ts';
import { createRoomModel } from '../src/models/gameModels.ts';
import { serializeRoomForPlayer } from '../src/services/roomSerializer.ts';
import { findGoodById } from '../../shared/game/rules.ts';
import { clearAllTimersForMatch } from '../src/services/timerRegistry.ts';

const maca = () => ({ ...findGoodById('apple')! });

// Mesa já na Fiscalização, todos dizendo 5 Maçãs. Com bot: true, o Xerife é um bot.
function naFiscalizacao(t: TestContext, { pessoas = 4, bot = false, relogio = false } = {}) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const room = createRoomModel('p0', 'P0', 'public');
  for (let i = 1; i < pessoas; i += 1) room.players.push({ ...room.players[0], id: `p${i}`, name: `P${i}` });
  room.settings.inspectionTimeLimitEnabled = relogio;
  assert.ok(jogo.startMatch(room.id).success);
  const match = room.currentMatch!;
  const mercadores = room.players.filter((p) => p.role === 'merchant');
  mercadores.forEach((m) => jogo.submitTransaction(room.id, m.id, []));
  mercadores.forEach((m) => { m.hand = Array.from({ length: 6 }, maca); jogo.submitBag(room.id, m.id, Array(5).fill('apple')); });
  mercadores.forEach((m) => jogo.submitMerchantDeclaration(room.id, m.id, { quantity: 5, declaredGoodId: 'apple' }));
  assert.equal(match.phase, 'inspection');
  const xerife = room.players.find((p) => match.sheriffIds.includes(p.id))!;
  xerife.isBot = bot;
  return { room, match, mercadores, xerife };
}

test('bolsa largada volta desabotoada, e continua de onde parou', (t) => {
  const { room, match, mercadores: [a, b], xerife } = naFiscalizacao(t);
  jogo.handleBag(room.id, xerife.id, a.id);
  assert.deepEqual(match.bagInHand, { targetPlayerId: a.id, openStuds: 0 });
  jogo.handleBag(room.id, xerife.id, a.id, 1);
  jogo.handleBag(room.id, xerife.id, a.id, 2);
  jogo.handleBag(room.id, xerife.id, b.id);
  assert.deepEqual(match.bagInHand, { targetPlayerId: b.id, openStuds: 0 }, 'a outra começa fechada');
  assert.deepEqual(match.looseStuds, { [a.id]: 2 }, 'a primeira fica com dois botões abertos');
  assert.equal(a.isReady, false);
  assert.equal(a.bag.length, 5, 'largar não abre a bolsa');
  jogo.handleBag(room.id, xerife.id, a.id);
  assert.deepEqual(match.bagInHand, { targetPlayerId: a.id, openStuds: 2 });
  assert.deepEqual(match.looseStuds, {}, 'na mão, não está mais largada');
});

test('fechar os botões antes de largar devolve a bolsa fechada', (t) => {
  const { room, match, mercadores: [a, b], xerife } = naFiscalizacao(t);
  jogo.handleBag(room.id, xerife.id, a.id, 2);
  jogo.handleBag(room.id, xerife.id, a.id, 0);
  jogo.handleBag(room.id, xerife.id, b.id);
  assert.deepEqual(match.looseStuds ?? {}, {});
});

test('todos veem os botões da bolsa largada, e só quantos são', (t) => {
  const { room, mercadores: [a, b, c], xerife } = naFiscalizacao(t);
  jogo.handleBag(room.id, xerife.id, a.id, 1);
  jogo.handleBag(room.id, xerife.id, b.id);
  const visto = serializeRoomForPlayer(room, c.id);
  assert.deepEqual(visto.currentMatch!.looseStuds, { [a.id]: 1 });
  assert.equal(Array.isArray(visto.players.find((p) => p.id === a.id)!.bag), false, 'as cartas continuam escondidas');
});

test('quem teve a bolsa largada ainda pode oferecer, e a oferta vale na decisão', (t) => {
  const { room, match, mercadores: [a, b], xerife } = naFiscalizacao(t);
  jogo.handleBag(room.id, xerife.id, a.id, 2);
  jogo.handleBag(room.id, xerife.id, b.id);
  assert.ok(jogo.offerBribe(room.id, a.id, { gold: 9 }).success);
  jogo.handleBag(room.id, xerife.id, a.id);
  assert.ok(jogo.sheriffDecision(room.id, xerife.id, a.id, 'letPass', true).success);
  assert.equal(xerife.coins, 59);
  assert.equal(match.bagInHand, undefined);
});

test('decidir uma bolsa largada, sem pegar de novo, apaga os botões dela', (t) => {
  const { room, match, mercadores: [a, b], xerife } = naFiscalizacao(t);
  jogo.handleBag(room.id, xerife.id, a.id, 2);
  jogo.handleBag(room.id, xerife.id, b.id, 1);
  jogo.sheriffDecision(room.id, xerife.id, a.id, 'letPass', false);
  assert.deepEqual(match.looseStuds, {});
  assert.deepEqual(match.bagInHand, { targetPlayerId: b.id, openStuds: 1 }, 'a que está na mão não muda');
});

test('relógio da Fiscalização: trocar de bolsa não ganha tempo', (t) => {
  const { room, match, mercadores, xerife } = naFiscalizacao(t, { relogio: true });
  const prazo = match.phaseDeadline;
  for (let i = 0; i < 17; i += 1) {
    t.mock.timers.tick(10_000);
    jogo.handleBag(room.id, xerife.id, mercadores[i % 3].id);
    assert.equal(match.phaseDeadline, prazo);
  }
  assert.equal(match.phase, 'inspection');
  t.mock.timers.tick(10_000);
  assert.equal(match.phase, 'roundEnd', 'aos 3 minutos, com 3 mercadores, a rodada anda');
  assert.deepEqual(match.looseStuds ?? {}, {});
});

// Sorteio alto deixa o bot desconfiado; o blefe acontece quando o sorteio sai baixo.
const passo = (t: TestContext, ms: number) => t.mock.timers.tick(ms);

test('bot Xerife: às vezes larga a bolsa desabotoada, vai em outra e volta', (t) => {
  const { room, match, mercadores: [a, b] } = naFiscalizacao(t, { bot: true });
  const sorteio = t.mock.method(Math, 'random', () => 0.99);
  jogo.autoResolveBots(room.id);
  passo(t, 2500); passo(t, 6000);
  assert.deepEqual(match.bagInHand, { targetPlayerId: a.id, openStuds: 1 });
  sorteio.mock.mockImplementationOnce(() => 0, sorteio.mock.callCount());
  passo(t, 4000);
  assert.deepEqual(match.looseStuds, { [a.id]: 1 });
  assert.deepEqual(match.bagInHand, { targetPlayerId: b.id, openStuds: 0 });
  assert.equal(a.isReady, false);
  const pedido = a.demand;
  assert.ok(pedido! > 0);
  passo(t, 2500); passo(t, 6000); passo(t, 4000); passo(t, 4000);
  assert.ok(b.isReady);
  assert.deepEqual(match.bagInHand, { targetPlayerId: a.id, openStuds: 1 }, 'volta para a que largou, como deixou');
  assert.equal(a.demand, pedido, 'o preço não muda');
});

test('bot Xerife: larga cada bolsa no máximo uma vez, e a rodada sempre anda', (t) => {
  const { room, match, mercadores } = naFiscalizacao(t, { pessoas: 5, bot: true });
  const sorteio = t.mock.method(Math, 'random', () => 0.6);
  jogo.autoResolveBots(room.id);
  sorteio.mock.mockImplementation(() => 0.2);
  const largou: Record<string, number> = {};
  let antes = match.bagInHand?.targetPlayerId;
  let segundos = 0;
  for (; segundos < 200 && match.phase === 'inspection'; segundos += 1) {
    passo(t, 1000);
    const agora = match.bagInHand?.targetPlayerId;
    if (antes && antes !== agora && !room.players.find((p) => p.id === antes)!.isReady) largou[antes] = (largou[antes] ?? 0) + 1;
    antes = agora;
  }
  assert.equal(match.phase, 'roundEnd');
  assert.ok(mercadores.every((m) => m.isReady || match.phase === 'roundEnd'));
  assert.ok(Object.keys(largou).length > 0, 'com esse sorteio, ele blefa');
  assert.ok(Object.values(largou).every((vezes) => vezes === 1));
  assert.ok(segundos <= 90, `levou ${segundos}s`);
});

test('bot Xerife: quem paga enquanto a bolsa está largada passa quando ele volta', (t) => {
  const { room, match, mercadores: [a] } = naFiscalizacao(t, { bot: true });
  const sorteio = t.mock.method(Math, 'random', () => 0.99);
  jogo.autoResolveBots(room.id);
  passo(t, 2500); passo(t, 6000);
  sorteio.mock.mockImplementationOnce(() => 0, sorteio.mock.callCount());
  passo(t, 4000);
  assert.ok(jogo.offerBribe(room.id, a.id, { gold: a.demand! }).success);
  for (let i = 0; i < 40 && !a.isReady; i += 1) passo(t, 1000);
  const daBolsa = match.actions.filter((acao) => acao.playerId === a.id).at(-1)!;
  assert.equal(daBolsa.type, 'pass');
});

test('dupla com um Fiscal de carne e osso: o bot não troca a bolsa da mão da pessoa', (t) => {
  const { room, match, mercadores } = naFiscalizacao(t, { pessoas: 6 });
  const [pessoa, bot] = match.sheriffIds.map((id) => room.players.find((p) => p.id === id)!);
  bot.isBot = true;
  t.mock.method(Math, 'random', () => 0);
  jogo.handleBag(room.id, pessoa.id, mercadores[0].id, 1);
  jogo.autoResolveBots(room.id);
  passo(t, 2500); passo(t, 6000); passo(t, 4000);
  assert.deepEqual(match.bagInHand, { targetPlayerId: mercadores[0].id, openStuds: 1 });
});

test('duas mesas que começam no mesmo instante não dividem o relógio', (t) => {
  t.mock.method(Date, 'now', () => 1_800_000_000_000);
  const mesa = (dono: string) => {
    const room = createRoomModel(dono, dono, 'public');
    for (const id of ['x', 'y']) room.players.push({ ...room.players[0], id, name: id });
    t.after(() => clearAllTimersForMatch(room.currentMatch!.id));
    assert.ok(jogo.startMatch(room.id).success);
    return room.currentMatch!.id;
  };
  assert.notEqual(mesa('a'), mesa('b'));
});
