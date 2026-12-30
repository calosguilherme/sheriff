import { WebSocketServer, type WebSocket } from 'ws';
import { donoDaChave } from '../services/chaves.ts';
import { summarizeRoom } from '../services/roomSerializer.ts';
import { getOpenRooms, getRoom } from '../services/roomService.ts';
import { TABLE_REACTIONS } from '../../../shared/game/reactions.ts';

const REACTION_INTERVAL_MS = 500;
const HEARTBEAT_MS = 20000;

interface Seat {
  roomId: string;
  playerId: string;
  lastReactionAt: number;
}

const seats = new Map<WebSocket, Seat>();

function broadcast(roomId: string, event: Record<string, unknown>): void {
  const text = JSON.stringify(event);
  seats.forEach((seat, socket) => {
    if (seat.roomId === roomId && socket.readyState === socket.OPEN) socket.send(text);
  });
}

function broadcastPresence(roomId: string): void {
  const playerIds = new Set([...seats.values()].filter((seat) => seat.roomId === roomId).map((seat) => seat.playerId));
  broadcast(roomId, { type: 'presence', playerIds: [...playerIds] });
}

// Só avisa que algo mudou: cada navegador busca a própria versão da sala, já com os segredos ocultos.
export function notifyRoomChanged(roomId: string): void {
  broadcast(roomId, { type: 'changed' });
}

function leaveSeat(socket: WebSocket): void {
  const seat = seats.get(socket);
  if (!seat) return;
  seats.delete(socket);
  broadcastPresence(seat.roomId);
}

export function setupGameSocket(server) {
  const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 4096 });

  // Derruba conexões mortas (Wi-Fi que caiu não avisa), para a mesa saber quem saiu.
  const alive = new WeakSet<WebSocket>();
  const heartbeat = setInterval(() => {
    wss.clients.forEach((socket) => {
      if (!alive.has(socket)) {
        socket.terminate();
        return;
      }
      alive.delete(socket);
      socket.ping();
    });
  }, HEARTBEAT_MS);
  wss.on('close', () => clearInterval(heartbeat));

  wss.on('connection', (socket) => {
    alive.add(socket);
    socket.on('pong', () => alive.add(socket));
    socket.on('close', () => leaveSeat(socket));
    socket.on('error', () => leaveSeat(socket));
    socket.on('message', (message) => {
      try {
        const event = JSON.parse(message.toString());
        switch (event.type) {
          case 'list_rooms':
            socket.send(JSON.stringify({ type: 'rooms', data: getOpenRooms().map(summarizeRoom) }));
            break;
          case 'sit': {
            const room = getRoom(String(event.roomId));
            const playerId = room && donoDaChave(room, event.chave);
            if (!playerId) return;
            leaveSeat(socket);
            seats.set(socket, { roomId: room.id, playerId, lastReactionAt: 0 });
            broadcastPresence(room.id);
            break;
          }
          case 'react': {
            const seat = seats.get(socket);
            if (!seat || !Object.hasOwn(TABLE_REACTIONS, event.reaction)) return;
            const now = Date.now();
            if (now - seat.lastReactionAt < REACTION_INTERVAL_MS) return;
            seat.lastReactionAt = now;
            broadcast(seat.roomId, { type: 'reaction', playerId: seat.playerId, reaction: event.reaction });
            break;
          }
          default:
            socket.send(JSON.stringify({ type: 'error', error: 'Unknown event type' }));
        }
      } catch (error) {
        socket.send(JSON.stringify({ type: 'error', error: 'Invalid message format' }));
      }
    });
  });
}
