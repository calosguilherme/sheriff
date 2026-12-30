import type { Good, InspectionActionPayload, Match, MatchAction, Player, Room, RoomSummary } from '../../../shared/game/types.ts';
import { findGoodById, hiddenIllicit } from '../../../shared/game/rules.ts';

export interface RedactedGoods {
  redacted: true;
  count: number;
}

function redactGoods(goods: Player['hand']): RedactedGoods {
  return { redacted: true, count: goods.length };
}

// FR-024: a quantidade de contrabando é pública, o nome não.
const hideIllicit = (goods: Good[]): Good[] => goods.map((good) => (good.type === 'illegal' ? hiddenIllicit : good));
const hideIllicitIds = (ids?: string[]): string[] | undefined =>
  ids?.map((id) => (findGoodById(id)?.type === 'illegal' ? hiddenIllicit.id : id));

function redactPlayer(player: Player, requestingPlayerId: string, { sheriffIds, finished }: Match): Player {
  if (player.id === requestingPlayerId) {
    return player;
  }

  const canSeeBribe = player.id === requestingPlayerId || sheriffIds.includes(requestingPlayerId);

  return {
    ...player,
    hand: redactGoods(player.hand) as unknown as Player['hand'],
    bag: player.bag.length > 0 ? (redactGoods(player.bag) as unknown as Player['bag']) : player.bag,
    bribe: canSeeBribe ? player.bribe : undefined,
    demand: canSeeBribe ? player.demand : undefined,
    // Com a partida encerrada as barracas se abrem: a tela final conta os Reis e Rainhas de todos.
    stall: finished ? player.stall : hideIllicit(player.stall),
    // declaration is intentionally never redacted.
  };
}

// O histórico de ações (match.actions) guarda o suborno cru nos tipos 'declare' e 'bribe' —
// assim como o campo Player.bribe, isso só pode ser visto pelo próprio autor e o(s) Xerife/
// Fiscal(is) da rodada em que foi feito. bribeSettlement (resultado já resolvido) é público de propósito,
// menos o nome do contrabando, que só o mercador e quem recebeu conhecem.
function redactAction(action: MatchAction, requestingPlayerId: string, { sheriffIds, round }: Match): MatchAction {
  if (action.type === 'inspect' || action.type === 'pass') {
    if (action.playerId === requestingPlayerId) return action;
    const payload = action.payload as unknown as InspectionActionPayload;
    const { bribeSettlement: settlement, inspectorIds } = payload;
    return {
      ...action,
      payload: {
        ...payload,
        toStall: hideIllicit(payload.toStall),
        confiscated: hideIllicit(payload.confiscated),
        bribeSettlement: settlement && !inspectorIds.includes(requestingPlayerId)
          ? {
              ...settlement,
              deliveredStallGoodIds: hideIllicitIds(settlement.deliveredStallGoodIds),
              deliveredBagGoodIds: hideIllicitIds(settlement.deliveredBagGoodIds),
              unfulfilledBagPromiseGoodIds: hideIllicitIds(settlement.unfulfilledBagPromiseGoodIds),
            }
          : settlement,
      },
    };
  }
  if (action.type !== 'declare' && action.type !== 'bribe') {
    return action;
  }
  const canSeeBribe = action.playerId === requestingPlayerId || (action.round === round && sheriffIds.includes(requestingPlayerId));
  if (canSeeBribe || !action.payload || !('bribe' in action.payload)) {
    return action;
  }
  return {
    ...action,
    payload: { ...action.payload, bribe: undefined },
  };
}

// O que qualquer pessoa pode saber de uma sala sem estar sentada nela.
export function summarizeRoom({ id, visibility, hostId, started, settings, players }: Room): RoomSummary {
  return { id, visibility, hostId, started, settings, players: players.map((player) => ({ id: player.id, name: player.name })) };
}

export function serializeRoomForPlayer(room: Room, requestingPlayerId: string): Room {
  if (!room.currentMatch) {
    return room;
  }

  const match = room.currentMatch;
  const redact = (player: Player) => redactPlayer(player, requestingPlayerId, match);

  return {
    ...room,
    players: room.players.map(redact),
    currentMatch: {
      ...match,
      players: match.players.map(redact),
      deck: redactGoods(match.deck) as unknown as Good[],
      discard: redactGoods(match.discard) as unknown as Good[],
      // Enquanto o segundo Fiscal não decide, só os dois sabem a escolha do primeiro.
      pendingFiscalDecisions: match.sheriffIds.includes(requestingPlayerId) ? match.pendingFiscalDecisions : undefined,
      spoils: match.spoils && !match.sheriffIds.includes(requestingPlayerId)
        ? { ...match.spoils, goods: hideIllicit(match.spoils.goods) }
        : match.spoils,
      actions: match.actions.map((action) => redactAction(action, requestingPlayerId, match)),
    },
  };
}
