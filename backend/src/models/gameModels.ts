import type { Room, Player, RoomVisibility } from '../../../shared/game/types.ts';

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 6;

const rooms: Record<string, Room> = {};

export function createRoomModel(hostId: string, hostName: string, visibility: RoomVisibility, code?: string): Room {
  const id = `room-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const room: Room = {
    id,
    visibility,
    code,
    players: [
      {
        id: hostId,
        name: hostName,
        coins: 50,
        role: 'merchant',
        hand: [],
        bag: [],
        stall: [],
        sheriffCount: 0,
        isReady: false,
        isBot: false,
      },
    ],
    hostId,
    started: false,
    settings: {
      royalGoodsEnabled: false,
      handSize7: false,
      inspectionTimeLimitEnabled: false,
      loadingTimeLimitMinutes: 0,
      declarationTimeLimitMinutes: 0,
    },
  };
  rooms[id] = room;
  return room;
}

export function getRoomById(roomId: string): Room | undefined {
  // Object.hasOwn: 'constructor' e parecidos existem em todo objeto e não são salas.
  return Object.hasOwn(rooms, roomId) ? rooms[roomId] : undefined;
}

export function listPublicRooms(): Room[] {
  return Object.values(rooms).filter((room) => room.visibility === 'public' && !room.started);
}

export function addPlayerToRoom(roomId: string, player: Player, code?: string): boolean {
  const room = rooms[roomId];
  if (!room) {
    return false;
  }
  if (room.visibility === 'private' && room.code !== code) {
    return false;
  }
  if (room.players.length >= MAX_PLAYERS) {
    return false;
  }
  room.players.push(player);
  return true;
}

export function removePlayerFromRoom(roomId: string, playerId: string): boolean {
  const room = rooms[roomId];
  if (!room) {
    return false;
  }
  const index = room.players.findIndex((player) => player.id === playerId);
  if (index === -1) {
    return false;
  }
  room.players.splice(index, 1);
  return true;
}

export function deleteRoom(roomId: string): void {
  delete rooms[roomId];
}
