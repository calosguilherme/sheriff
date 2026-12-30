import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createRoom, joinRoom } from '../src/services/roomService.ts';
import { darChave } from '../src/services/chaves.ts';
import { notifyRoomChanged, setupGameSocket } from '../src/websockets/gameSocket.ts';

const espera = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

async function sentar(porta: number, roomId: string, chave: string) {
  const socket = new WebSocket(`ws://127.0.0.1:${porta}/ws`);
  const recebidos: any[] = [];
  socket.onmessage = (m) => recebidos.push(JSON.parse(String(m.data)));
  await new Promise((ok) => { socket.onopen = ok; });
  socket.send(JSON.stringify({ type: 'sit', roomId, chave }));
  return { socket, recebidos };
}

test('a mesa ao vivo avisa só quem está sentado nela', async () => {
  const server = createServer();
  setupGameSocket(server);
  await new Promise<void>((ok) => { server.listen(0, () => ok()); });
  const porta = (server.address() as AddressInfo).port;
  const sala = createRoom('ana', 'Ana', 'public');
  joinRoom(sala.id, { id: 'bia', name: 'Bia', coins: 50, role: 'merchant', hand: [], bag: [], stall: [], sheriffCount: 0, isReady: false, isBot: false });

  const ana = await sentar(porta, sala.id, darChave(sala, 'ana'));
  const bia = await sentar(porta, sala.id, darChave(sala, 'bia'));
  const intruso = await sentar(porta, sala.id, 'nao-existe');
  await espera(80);
  assert.deepEqual(ana.recebidos.findLast((e) => e.type === 'presence').playerIds.sort(), ['ana', 'bia']);

  bia.socket.send(JSON.stringify({ type: 'react', reaction: 'mentira' }));
  bia.socket.send(JSON.stringify({ type: 'react', reaction: 'risada' }));
  ana.socket.send(JSON.stringify({ type: 'react', reaction: '<b>texto livre</b>' }));
  notifyRoomChanged(sala.id);
  await espera(80);
  assert.deepEqual(ana.recebidos.filter((e) => e.type === 'reaction'), [{ type: 'reaction', playerId: 'bia', reaction: 'mentira' }]);
  assert.equal(ana.recebidos.filter((e) => e.type === 'changed').length, 1);
  assert.deepEqual(intruso.recebidos, []);

  bia.socket.close();
  await espera(80);
  assert.deepEqual(ana.recebidos.findLast((e) => e.type === 'presence').playerIds, ['ana']);
  ana.socket.close();
  intruso.socket.close();
  server.closeAllConnections();
  server.close();
  setTimeout(() => process.exit(), 200).unref();
});
