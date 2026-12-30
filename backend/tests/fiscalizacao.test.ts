import test from 'node:test';
import assert from 'node:assert/strict';
import { createRoom, getRoom, joinRoom } from '../src/services/roomService.ts';
import * as jogo from '../src/services/gameService.ts';
import { serializeRoomForPlayer } from '../src/services/roomSerializer.ts';
import { clearAllTimersForMatch } from '../src/services/timerRegistry.ts';

const jogador = (id: string) => ({
  id, name: id, coins: 50, role: 'merchant' as const, hand: [], bag: [], stall: [], sheriffCount: 0, isReady: false, isBot: false,
});

// Leva uma partida até a Fiscalização. Todos declaram Maçã com 2 cartas.
function ateFiscalizacao(t: test.TestContext, quantos = 3) {
  const sala = createRoom('p0', 'p0', 'public');
  for (let i = 1; i < quantos; i += 1) joinRoom(sala.id, jogador(`p${i}`));
  jogo.startMatch(sala.id);
  const room = getRoom(sala.id)!;
  t.after(() => clearAllTimersForMatch(room.currentMatch!.id));
  const mercadores = room.players.filter((p) => p.role === 'merchant');
  mercadores.forEach((m) => jogo.submitTransaction(room.id, m.id, []));
  mercadores.forEach((m) => jogo.submitBag(room.id, m.id, m.hand.slice(0, 2).map((g) => g.id)));
  mercadores.forEach((m) => jogo.submitMerchantDeclaration(room.id, m.id, { quantity: 2, declaredGoodId: 'apple' }));
  assert.equal(room.currentMatch!.phase, 'inspection');
  return { room, match: room.currentMatch!, mercadores, xerife: room.players.find((p) => p.role === 'sheriff')! };
}

test('suborno negativo, quebrado ou maior que o bolso é recusado', (t) => {
  const { room, mercadores } = ateFiscalizacao(t);
  for (const gold of [-40, 2.5, 51, Number.NaN]) {
    assert.equal(jogo.offerBribe(room.id, mercadores[0].id, { gold }).success, false, `aceitou ${gold}`);
  }
  assert.equal(jogo.offerBribe(room.id, mercadores[0].id, { gold: 50 }).success, true);
});

test('suborno negativo também é recusado junto da declaração', (t) => {
  const sala = createRoom('p0', 'p0', 'public');
  joinRoom(sala.id, jogador('p1'));
  joinRoom(sala.id, jogador('p2'));
  jogo.startMatch(sala.id);
  const room = getRoom(sala.id)!;
  t.after(() => clearAllTimersForMatch(room.currentMatch!.id));
  const m = room.players.filter((p) => p.role === 'merchant');
  m.forEach((p) => jogo.submitTransaction(room.id, p.id, []));
  m.forEach((p) => jogo.submitBag(room.id, p.id, [p.hand[0].id]));
  const r = jogo.submitMerchantDeclaration(room.id, m[0].id, { quantity: 1, declaredGoodId: 'apple' }, { gold: -40 });
  assert.equal(r.success, false);
});

test('só o Xerife mexe nos botões, e só de bolsa ainda não avaliada', (t) => {
  const { room, match, mercadores, xerife } = ateFiscalizacao(t);
  const [a, b] = mercadores;
  assert.equal(jogo.handleBag(room.id, a.id, b.id, 1).success, false);
  assert.equal(jogo.handleBag(room.id, xerife.id, a.id, 3).success, false);
  assert.equal(jogo.handleBag(room.id, xerife.id, a.id, 2).success, true);
  assert.deepEqual(match.bagInHand, { targetPlayerId: a.id, openStuds: 2 });
  assert.equal(a.bag.length, 2, 'mexer nos botões não pode resolver a fiscalização');
  jogo.sheriffDecision(room.id, xerife.id, a.id, 'letPass', false);
  assert.equal(match.bagInHand, undefined);
  assert.equal(jogo.handleBag(room.id, xerife.id, a.id, 1).success, false);
});

test('contraproposta: só os dois envolvidos enxergam, e some depois da decisão', (t) => {
  const { room, mercadores, xerife } = ateFiscalizacao(t, 4);
  const [a, b] = mercadores;
  assert.equal(jogo.demandBribe(room.id, b.id, a.id, 8).success, false);
  assert.equal(jogo.demandBribe(room.id, xerife.id, a.id, -3).success, false);
  assert.equal(jogo.demandBribe(room.id, xerife.id, a.id, 8).success, true);
  const visto = (quem: string) => serializeRoomForPlayer(room, quem).players.find((p) => p.id === a.id)!.demand;
  assert.equal(visto(a.id), 8);
  assert.equal(visto(xerife.id), 8);
  assert.equal(visto(b.id), undefined);
  jogo.sheriffDecision(room.id, xerife.id, a.id, 'letPass', false);
  assert.equal(a.demand, undefined);
});

test('a ação guarda quem fiscalizou, com 1 xerife e com 2 fiscais', (t) => {
  const tres = ateFiscalizacao(t);
  jogo.sheriffDecision(tres.room.id, tres.xerife.id, tres.mercadores[0].id, 'inspect', false);
  assert.deepEqual(tres.match.actions.at(-1)!.payload!.inspectorIds, [tres.xerife.id]);

  const seis = ateFiscalizacao(t, 6);
  const alvo = seis.mercadores[0];
  const [f1, f2] = seis.match.sheriffIds;
  assert.equal(jogo.handleBag(seis.room.id, f2, alvo.id, 1).success, true);
  jogo.fiscalDecision(seis.room.id, f1, alvo.id, 'inspect', false);
  assert.ok(seis.match.bagInHand, 'com um fiscal só decidido a bolsa continua na mão');
  jogo.fiscalDecision(seis.room.id, f2, alvo.id, 'inspect', false);
  assert.deepEqual([...(seis.match.actions.at(-1)!.payload!.inspectorIds as string[])].sort(), [f1, f2].sort());
  assert.equal(seis.match.bagInHand, undefined);
});
