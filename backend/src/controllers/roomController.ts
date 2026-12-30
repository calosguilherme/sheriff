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
import { darChave, donoDaChave } from '../services/chaves.ts';
import { serializeRoomForPlayer, summarizeRoom } from '../services/roomSerializer.ts';

const MAX_NAME_LENGTH = 16; // o mesmo limite do campo na tela

// Nome e identificador aparecem na tela de todos: um valor que não é texto deixaria a mesa em branco.
const nomeValido = (name: unknown): name is string =>
  typeof name === 'string' && name.trim().length > 0 && name.trim().length <= MAX_NAME_LENGTH;
// O identificador vira chave de objeto (votos, Fiscais); `in {}` barra '__proto__', 'constructor' e parecidos.
const idValido = (id: unknown): id is string => typeof id === 'string' && /^[\w-]{1,64}$/.test(id) && !(id in {});

const ERRO_NOME = `Escolha um nome de até ${MAX_NAME_LENGTH} letras.`;

// Sem "async" de propósito: no Express 4, um erro dentro de função async derruba o servidor inteiro.
export function createRoom(req, res) {
  const { hostId, hostName, visibility, code } = req.body;
  if (!hostId || !hostName || !visibility) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  if (!nomeValido(hostName) || !idValido(hostId)) {
    return res.status(400).json({ error: ERRO_NOME });
  }
  if (visibility === 'private' && !code) {
    return res.status(400).json({ error: 'Private rooms require a code' });
  }
  const room = createRoomService(hostId, hostName.trim(), visibility, code);
  return res.status(201).json({ ...summarizeRoom(room), chave: darChave(room, hostId) });
}

export function listRooms(req, res) {
  return res.status(200).json(getOpenRooms().map(summarizeRoom));
}

export function getRoomDetails(req, res) {
  const { roomId } = req.params;
  const room = getRoom(roomId);
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }
  const playerId = donoDaChave(room, req.get('x-chave'));
  return res.status(200).json(playerId ? serializeRoomForPlayer(room, playerId) : summarizeRoom(room));
}

export function joinRoom(req, res) {
  const { roomId, player, code } = req.body;
  if (!roomId || !player?.id || !player?.name) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  if (!nomeValido(player.name) || !idValido(player.id)) {
    return res.status(400).json({ error: ERRO_NOME });
  }
  const newPlayer = {
    id: player.id,
    name: player.name.trim(),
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
  return res.status(200).json({ success: true, chave: darChave(getRoom(roomId)!, newPlayer.id) });
}

export function leaveRoom(req, res) {
  const { roomId } = req.params;
  const result = leaveRoomService(roomId, req.playerId);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  return res.status(200).json({ success: true, newHostId: result.newHostId });
}

export function kickFromLobby(req, res) {
  const { roomId } = req.params;
  const { targetPlayerId } = req.body;
  if (!targetPlayerId) {
    return res.status(400).json({ error: 'Missing targetPlayerId' });
  }
  const result = kickFromLobbyService(roomId, req.playerId, targetPlayerId);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  return res.status(200).json({ success: true });
}

export function updateRoomSettings(req, res) {
  const { roomId } = req.params;
  const { settings } = req.body;
  if (!settings || typeof settings !== 'object') {
    return res.status(400).json({ error: 'Missing settings' });
  }
  const result = updateRoomSettingsService(roomId, req.playerId, settings);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  return res.status(200).json({ success: true });
}

export function validateStart(req, res) {
  const { roomId } = req.params;
  const result = canStartMatch(roomId);
  if (!result.allowed) {
    return res.status(400).json({ error: result.reason });
  }
  return res.status(200).json({ allowed: true });
}

export function startMatch(req, res) {
  const { roomId } = req.params;
  if (getRoom(roomId)?.hostId !== req.playerId) {
    return res.status(403).json({ error: 'Só o dono da mesa começa a partida.' });
  }
  const result = startMatchService(roomId);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  return res.status(200).json({ success: true });
}
