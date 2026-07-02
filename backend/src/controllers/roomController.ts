import {
  createRoom as createRoomService,
  getOpenRooms,
  getRoom,
  joinRoom as joinRoomService,
  leaveRoom as leaveRoomService,
  kickFromLobby as kickFromLobbyService,
  updateRoomSettings as updateRoomSettingsService,
  canStartMatch,
} from '../services/roomService.ts';
import { startMatch as startMatchService } from '../services/gameService.ts';
import { serializeRoomForPlayer } from '../services/roomSerializer.ts';

export async function createRoom(req, res) {
  const { hostId, hostName, visibility, code } = req.body;
  if (!hostId || !hostName || !visibility) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  if (visibility === 'private' && !code) {
    return res.status(400).json({ error: 'Private rooms require a code' });
  }
  const room = createRoomService(hostId, hostName, visibility, code);
  return res.status(201).json(room);
}

export async function listRooms(req, res) {
  const rooms = getOpenRooms();
  return res.status(200).json(rooms);
}

export async function getRoomDetails(req, res) {
  const { roomId } = req.params;
  const { playerId } = req.query;
  const room = getRoom(roomId);
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }
  const serialized = serializeRoomForPlayer(room, typeof playerId === 'string' ? playerId : undefined);
  return res.status(200).json(serialized);
}

export async function joinRoom(req, res) {
  const { roomId, player, code } = req.body;
  if (!roomId || !player?.id || !player?.name) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  const newPlayer = {
    id: player.id,
    name: player.name,
    coins: 50,
    role: 'merchant' as const,
    hand: [],
    bag: [],
    stall: [],
    sheriffCount: 0,
    isReady: false,
    isBot: false,
  };
  const result = joinRoomService(roomId, newPlayer, code);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  return res.status(200).json({ success: true });
}

export async function leaveRoom(req, res) {
  const { roomId } = req.params;
  const { playerId } = req.body;
  if (!playerId) {
    return res.status(400).json({ error: 'Missing playerId' });
  }
  const result = leaveRoomService(roomId, playerId);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  return res.status(200).json({ success: true, newHostId: result.newHostId });
}

export async function kickFromLobby(req, res) {
  const { roomId } = req.params;
  const { hostId, targetPlayerId } = req.body;
  if (!hostId || !targetPlayerId) {
    return res.status(400).json({ error: 'Missing hostId or targetPlayerId' });
  }
  const result = kickFromLobbyService(roomId, hostId, targetPlayerId);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  return res.status(200).json({ success: true });
}

export async function updateRoomSettings(req, res) {
  const { roomId } = req.params;
  const { hostId, settings } = req.body;
  if (!hostId || !settings || typeof settings !== 'object') {
    return res.status(400).json({ error: 'Missing hostId or settings' });
  }
  const result = updateRoomSettingsService(roomId, hostId, settings);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  return res.status(200).json({ success: true, room: result.room });
}

export async function validateStart(req, res) {
  const { roomId } = req.params;
  const result = canStartMatch(roomId);
  if (!result.allowed) {
    return res.status(400).json({ error: result.reason });
  }
  return res.status(200).json({ allowed: true });
}

export async function startMatch(req, res) {
  const { roomId } = req.params;
  const result = startMatchService(roomId);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  return res.status(200).json({ success: true, room: result.room });
}
