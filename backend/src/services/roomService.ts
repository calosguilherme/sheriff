import type { Player, RoomSettings, RoomVisibility } from '../../../shared/game/types.ts';
import {
  addPlayerToRoom,
  createRoomModel,
  deleteRoom,
  getRoomById,
  listPublicRooms,
  removePlayerFromRoom,
  MAX_PLAYERS,
  MIN_PLAYERS,
} from '../models/gameModels.ts';
import { clearAllTimersForMatch } from './timerRegistry.ts';

export function createRoom(hostId: string, hostName: string, visibility: RoomVisibility, code?: string) {
  return createRoomModel(hostId, hostName, visibility, code);
}

export function joinRoom(roomId: string, player: Player, code?: string): { success: boolean; error?: string } {
  const room = getRoomById(roomId);
  if (!room) {
    return { success: false, error: 'Room not found' };
  }
  if (room.started) {
    return { success: false, error: 'Match already started' };
  }
  if (room.players.length >= MAX_PLAYERS) {
    return { success: false, error: 'Room is full' };
  }
  if (room.visibility === 'private' && room.code !== code) {
    return { success: false, error: 'Invalid room code' };
  }
  if (room.players.some((item) => item.id === player.id)) {
    return { success: false, error: 'Esse lugar já é de outra pessoa.' };
  }
  const joined = addPlayerToRoom(roomId, player, code);
  if (!joined) {
    return { success: false, error: 'Unable to join room' };
  }
  return { success: true };
}

export function getOpenRooms() {
  return listPublicRooms();
}

export function getRoom(roomId: string) {
  return getRoomById(roomId);
}

function deleteRoomAndCleanup(roomId: string): void {
  const room = getRoomById(roomId);
  if (room?.currentMatch) {
    clearAllTimersForMatch(room.currentMatch.id);
  }
  deleteRoom(roomId);
}

export function leaveRoom(roomId: string, playerId: string): { success: boolean; error?: string; newHostId?: string } {
  const room = getRoomById(roomId);
  if (!room) {
    return { success: false, error: 'Room not found' };
  }
  if (room.started && !room.currentMatch?.finished) {
    return { success: false, error: 'Cannot leave after the match has started' };
  }
  const player = room.players.find((item) => item.id === playerId);
  if (!player) {
    return { success: false, error: 'Player not found in room' };
  }
  if (room.started) {
    // O placar ainda precisa dos pontos de quem saiu: o lugar só fica vago quando a mesa for reaberta.
    player.leftTable = true;
    if (room.players.every((item) => item.isBot || item.leftTable)) deleteRoomAndCleanup(roomId);
    return { success: true };
  }

  removePlayerFromRoom(roomId, playerId);

  if (room.players.length === 0) {
    deleteRoomAndCleanup(roomId);
    return { success: true };
  }

  if (room.hostId === playerId) {
    room.hostId = room.players[0].id;
    return { success: true, newHostId: room.hostId };
  }

  return { success: true };
}

export function kickFromLobby(
  roomId: string,
  hostId: string,
  targetPlayerId: string,
): { success: boolean; error?: string } {
  const room = getRoomById(roomId);
  if (!room) {
    return { success: false, error: 'Room not found' };
  }
  if (room.started) {
    return { success: false, error: 'Cannot remove players after the match has started' };
  }
  if (room.hostId !== hostId) {
    return { success: false, error: 'Only the host can remove players' };
  }
  if (targetPlayerId === hostId) {
    return { success: false, error: 'The host cannot remove themselves; use leave instead' };
  }
  const removed = removePlayerFromRoom(roomId, targetPlayerId);
  if (!removed) {
    return { success: false, error: 'Player not found in room' };
  }
  return { success: true };
}

export function updateRoomSettings(
  roomId: string,
  hostId: string,
  settings: Partial<RoomSettings>,
): { success: boolean; error?: string; room?: ReturnType<typeof getRoomById> } {
  const room = getRoomById(roomId);
  if (!room) {
    return { success: false, error: 'Room not found' };
  }
  if (room.started) {
    return { success: false, error: 'Cannot change settings after the match has started' };
  }
  if (room.hostId !== hostId) {
    return { success: false, error: 'Only the host can change room settings' };
  }

  // Cada combinado precisa existir e ser do tipo certo: eles aparecem na tela de todos.
  const known = Object.entries(settings).every(
    ([key, value]) => Object.hasOwn(room.settings, key) && typeof value === typeof room.settings[key as keyof RoomSettings],
  );
  if (!known) {
    return { success: false, error: 'Esses combinados não valem.' };
  }
  if (settings.royalGoodsEnabled && room.players.length < 4) {
    return { success: false, error: 'Royal Goods require at least 4 players' };
  }
  if (settings.loadingTimeLimitMinutes !== undefined && (settings.loadingTimeLimitMinutes < 0 || settings.loadingTimeLimitMinutes > 60)) {
    return { success: false, error: 'Loading time limit must be between 0 and 60 minutes' };
  }
  if (settings.declarationTimeLimitMinutes !== undefined && (settings.declarationTimeLimitMinutes < 0 || settings.declarationTimeLimitMinutes > 60)) {
    return { success: false, error: 'Declaration time limit must be between 0 and 60 minutes' };
  }

  room.settings = { ...room.settings, ...settings };
  return { success: true, room };
}

export function canStartMatch(roomId: string): { allowed: boolean; reason?: string } {
  const room = getRoomById(roomId);
  if (!room) {
    return { allowed: false, reason: 'Room not found' };
  }
  if (room.players.length < MIN_PLAYERS) {
    return { allowed: false, reason: `Minimum of ${MIN_PLAYERS} players required` };
  }
  return { allowed: true };
}
