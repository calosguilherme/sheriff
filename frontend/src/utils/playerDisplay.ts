import type { Player } from '../../../shared/game/types.js';

export function nameOf(players: Player[], playerId: string): string {
  const player = players.find((item) => item.id === playerId);
  if (!player) return playerId;
  return player.isBot ? `${player.name} (Bot)` : player.name;
}

export function colorOf(players: Player[], playerId: string): string | undefined {
  return players.find((item) => item.id === playerId)?.color;
}
