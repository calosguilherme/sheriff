import type { MatchAction, Player, Room } from '../../../shared/game/types.ts';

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

// O histórico de ações (match.actions) guarda o suborno cru nos tipos 'declare' e 'bribe' —
// assim como o campo Player.bribe, isso só pode ser visto pelo próprio autor e o(s) Xerife/
// Fiscal(is) da rodada. bribeSettlement (resultado já resolvido) permanece público de propósito.
function redactAction(action: MatchAction, requestingPlayerId: string, sheriffIds: string[]): MatchAction {
  if (action.type !== 'declare' && action.type !== 'bribe') {
    return action;
  }
  const canSeeBribe = action.playerId === requestingPlayerId || sheriffIds.includes(requestingPlayerId);
  if (canSeeBribe || !action.payload || !('bribe' in action.payload)) {
    return action;
  }
  return {
    ...action,
    payload: { ...action.payload, bribe: undefined },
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
      actions: match.actions.map((action) => redactAction(action, requestingPlayerId, sheriffIds)),
    },
  };
}
