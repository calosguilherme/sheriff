import { randomUUID } from 'node:crypto';
import type { Room } from '../../../shared/game/types.ts';

// A chave prova quem é cada jogador; o identificador é público. Ela fica fora da sala de propósito,
// para nunca ser enviada junto com os dados da mesa.
const chavesPorSala = new WeakMap<Room, Map<string, string>>();

export function darChave(room: Room, playerId: string): string {
  const chave = randomUUID();
  const chaves = chavesPorSala.get(room) ?? new Map<string, string>();
  chavesPorSala.set(room, chaves.set(chave, playerId));
  return chave;
}

// Quem saiu ou foi removido da sala perde a chave.
export function donoDaChave(room: Room, chave: unknown): string | undefined {
  const playerId = typeof chave === 'string' ? chavesPorSala.get(room)?.get(chave) : undefined;
  return room.players.some((player) => player.id === playerId) ? playerId : undefined;
}
