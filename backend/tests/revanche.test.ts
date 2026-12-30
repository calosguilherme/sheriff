import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { getFinalResults, reopenTable, startMatch } from '../src/services/gameService.ts';
import { joinRoom, leaveRoom } from '../src/services/roomService.ts';
import { createRoomModel, getRoomById } from '../src/models/gameModels.ts';
import { clearAllTimersForMatch } from '../src/services/timerRegistry.ts';
import { publicCrowns } from '../../shared/game/highlights.ts';
import { findGoodById, PLAYER_COLOR_PALETTE } from '../../shared/game/rules.ts';
import type { Player, Room } from '../../shared/game/types.ts';

const abertas: Room[] = [];
after(() => abertas.forEach((room) => room.currentMatch && clearAllTimersForMatch(room.currentMatch.id)));

function mesaNoFim(pessoas = 4) {
  const room = createRoomModel('p0', 'P0', 'public');
  abertas.push(room);
  for (let i = 1; i < pessoas; i += 1) room.players.push({ ...room.players[0], id: `p${i}`, name: `P${i}` });
  assert.ok(startMatch(room.id).success);
  room.players.forEach((p, i) => {
    p.coins = 10 * i;
    p.demand = 3;
    p.sheriffCount = 2;
    p.stall = [findGoodById('silk')!];
  });
  return room;
}
const acabar = (room: Room) => { room.currentMatch!.finished = true; };

test('revanche: só depois do fim', () => {
  const room = mesaNoFim();
  assert.equal(reopenTable(room.id, 'p1').success, false);
  assert.ok(room.started);
});

test('revanche: a mesma mesa recomeça do zero', () => {
  const room = mesaNoFim();
  acabar(room);
  const antiga = room.currentMatch!.id;
  assert.ok(reopenTable(room.id, 'p1').success);
  assert.equal(room.started, false);
  assert.equal(room.hostId, 'p0');
  assert.deepEqual(room.players.map((p) => Boolean(p.seeingScore)), [true, false, true, true], 'os outros ainda veem o placar');
  assert.ok(room.players.every((p) => p.stall.length === 0), 'barracas não vazam para a sala');
  assert.ok(reopenTable(room.id, 'p2').success, 'pedir de novo só senta quem pediu');
  assert.equal(room.players[2].seeingScore, undefined);
  assert.ok(startMatch(room.id).success);
  assert.ok(room.currentMatch!.id !== antiga || room.currentMatch!.round === 1);
  for (const p of room.players) {
    assert.equal(p.coins, 50);
    assert.equal(p.demand, undefined);
    assert.equal(p.sheriffCount, 0);
    assert.equal(p.stall.length, 0);
    assert.equal(p.hand.length, 6);
    assert.equal(p.seeingScore, undefined);
  }
});

test('revanche: expulso e quem saiu perdem o lugar, e a mesa ganha outro dono', () => {
  const room = mesaNoFim(5);
  room.players[2].isBot = true;
  assert.equal(leaveRoom(room.id, 'p0').success, false, 'no meio da partida ninguém sai');
  acabar(room);
  assert.ok(leaveRoom(room.id, 'p0').success);
  const placar = getFinalResults(room.id);
  assert.equal(placar.success && placar.scores.length, 5, 'o placar continua com todos');
  assert.ok(reopenTable(room.id, 'p3').success);
  assert.deepEqual(room.players.map((p) => p.id), ['p1', 'p3', 'p4']);
  assert.equal(room.hostId, 'p3');
  const novo = { ...room.players[0], id: 'novo', name: 'Novo' } as Player;
  assert.ok(joinRoom(room.id, novo).success, 'cabe gente nova');
});

test('fim: quando o último sai, a mesa some', () => {
  const room = mesaNoFim(3);
  acabar(room);
  room.players.forEach((p) => leaveRoom(room.id, p.id));
  assert.equal(getRoomById(room.id), undefined);
});

test('Reis durante a partida: conta só o que é público e não entrega Mercadoria Real', () => {
  const jogador = (id: string, ...ids: string[]) => ({ id, name: id, stall: ids.map((g) => findGoodById(g)!) }) as Player;
  const [maca, queijo] = publicCrowns([
    jogador('ana', 'apple', 'apple', 'cheese', 'royalGoldenApple'),
    jogador('bia', 'apple', 'cheese'),
    jogador('caio', 'royalGreenApple', 'royalGreenApple'),
  ]);
  assert.deepEqual([maca.kings, maca.count, maca.queens, maca.queenCount], [['ana'], 2, ['bia'], 1]);
  assert.deepEqual([queijo.kings, queijo.queens], [['ana', 'bia'], []], 'empate no Rei: os dois dividem, sem Rainha');
});

test('cores: seis pessoas, seis cores bem separadas', () => {
  assert.equal(new Set(PLAYER_COLOR_PALETTE).size, 6);
  const lab = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const [x, y, z] = [(0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883].map(f);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  };
  PLAYER_COLOR_PALETTE.forEach((a, i) => PLAYER_COLOR_PALETTE.slice(i + 1).forEach((b) => {
    const [p, q] = [lab(a), lab(b)];
    assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 40, `${a} e ${b} se confundem`);
  }));
});
