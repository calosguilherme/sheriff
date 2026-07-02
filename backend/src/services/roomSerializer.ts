import type { Player, Room } from '../../../shared/game/types.ts';

export interface RedactedGoods {
  redacted: true;
  count: number;
}

function redactGoods(goods: Player['hand']): RedactedGoods {
  return { redacted: true, count: goods.length };
}

function redactPlayer(player: Player, requestingPlayerId: string, sheriffIds: string[]): Player {
  if (player.id === requestingPlayerId) {
    return player;
  }

  const canSeeBribe = player.id === requestingPlayerId || sheriffIds.includes(requestingPlayerId);

  return {
    ...player,
    hand: redactGoods(player.hand) as unknown as Player['hand'],
    bag: player.bag.length > 0 ? (redactGoods(player.bag) as unknown as Player['bag']) : player.bag,
    bribe: canSeeBribe ? player.bribe : undefined,
    // declaration and stall are intentionally never redacted.
  };
}

export function serializeRoomForPlayer(room: Room, requestingPlayerId?: string): Room {
  if (!requestingPlayerId) {
    return room;
  }
  if (!room.currentMatch) {
    return room;
  }

  const match = room.currentMatch;
  const sheriffIds = match.sheriffIds;
  const redact = (player: Player) => redactPlayer(player, requestingPlayerId, sheriffIds);

  return {
    ...room,
    players: room.players.map(redact),
    currentMatch: {
      ...match,
      players: match.players.map(redact),
    },
  };
}
