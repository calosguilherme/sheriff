import { useRef, useState } from 'react';
import BagIcon from './BagIcon';
import GoodCard from './GoodCard';
import GoodIcon from './goodIcons';
import SheriffActionsReminder from './SheriffActionsReminder';
import IconPopover from './IconPopover';
import type { Good, MatchAction, Player } from '../../../shared/game/types.js';
import { findGoodById } from '../../../shared/game/rules.ts';
import { aggregateGoodsForDisplay } from '../utils/aggregateGoods';

interface Props {
  players: Player[];
  viewerPlayerId: string;
  sheriffIds: string[];
  isSixPlayerVariant?: boolean;
  round: number;
  actions: MatchAction[];
}

const RADIUS = 110;
// Metade da largura/altura aproximada de um assento (`.declaration-circle__seat`), usada para
// centralizar cada assento no ponto calculado sem recorrer a `transform` — que criaria um novo
// contexto de empilhamento e prenderia popovers internos atrás de assentos vizinhos.
const SEAT_HALF_WIDTH = 52;
const SEAT_HALF_HEIGHT = 45;

// A ordem da mesa é sempre a ordem dos jogadores da sala (fixa desde o início da partida),
// só rotacionada para começar no Xerife/Fiscal atual — sentido horário a partir dele.
function getSeatOrder(players: Player[], sheriffIds: string[]): Player[] {
  if (sheriffIds.length === 0) return players;
  const startIndex = players.findIndex((player) => player.id === sheriffIds[0]);
  if (startIndex === -1) return players;
  return [...players.slice(startIndex), ...players.slice(0, startIndex)];
}

// Se o comerciante já foi inspecionado nesta rodada, o conteúdo real da bolsa foi revelado
// publicamente (verdade ou mentira) — diferente de "deixar passar", que nunca revela nada.
function getRevealedInspectionGoods(actions: MatchAction[], round: number, playerId: string): Good[] | null {
  const action = actions.find((a) => a.round === round && a.playerId === playerId && a.type === 'inspect');
  if (!action?.payload) return null;
  const payload = action.payload as { toStall?: Good[]; confiscated?: Good[] };
  return [...(payload.toStall ?? []), ...(payload.confiscated ?? [])];
}

// Soma o ouro e as mercadorias que o(s) Xerife/Fiscal(is) efetivamente receberam de subornos
// aceitos e liquidados nesta rodada (dado já público, mesmo já exibido no Histórico).
function getBribeReceivedThisRound(actions: MatchAction[], round: number): { gold: number; goods: Good[] } {
  let gold = 0;
  const goods: Good[] = [];
  actions
    .filter((a) => a.round === round && (a.type === 'inspect' || a.type === 'pass'))
    .forEach((a) => {
      const payload = a.payload as
        | { bribeAccepted?: boolean; bribeSettlement?: { gold?: number; deliveredStallGoodIds?: string[]; deliveredBagGoodIds?: string[] } }
        | undefined;
      if (!payload?.bribeAccepted || !payload.bribeSettlement) return;
      gold += payload.bribeSettlement.gold ?? 0;
      [...(payload.bribeSettlement.deliveredStallGoodIds ?? []), ...(payload.bribeSettlement.deliveredBagGoodIds ?? [])].forEach(
        (goodId) => {
          const good = findGoodById(goodId);
          if (good) goods.push(good);
        },
      );
    });
  return { gold, goods };
}

function GoodsSummary({ goods, revealIllicitNames }: { goods: Good[]; revealIllicitNames: boolean }) {
  const groups = aggregateGoodsForDisplay(goods, revealIllicitNames);
  if (groups.length === 0) return <small>Nada ainda.</small>;
  return (
    <>
      {groups.map((group) => (
        <span key={group.key} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          {group.goodId ? (
            <GoodIcon goodId={group.goodId} style={{ width: '1.1rem', height: '1.1rem' }} />
          ) : (
            <span className="contraband-badge" />
          )}
          {group.name} ×{group.count}
        </span>
      ))}
    </>
  );
}

function DeclarationBoard({ players, viewerPlayerId, sheriffIds, isSixPlayerVariant, round, actions }: Props) {
  const [hoveredBagFor, setHoveredBagFor] = useState<string | null>(null);
  const [hoveredSheriffFor, setHoveredSheriffFor] = useState<string | null>(null);
  const [sheriffInfoOpenFor, setSheriffInfoOpenFor] = useState<string | null>(null);
  const sheriffButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const seats = getSeatOrder(players, sheriffIds);
  const angleStep = seats.length > 0 ? (2 * Math.PI) / seats.length : 0;
  const bribeReceived = getBribeReceivedThisRound(actions, round);
  const viewerIsSheriff = sheriffIds.includes(viewerPlayerId);

  return (
    <section className="panel-ornate">
      <h3>Declarações</h3>
      <div className="declaration-circle">
        {seats.map((player, index) => {
          const isSheriff = sheriffIds.includes(player.id);
          const isSelf = player.id === viewerPlayerId;
          const angle = index * angleStep - Math.PI / 2;
          const x = RADIUS * Math.cos(angle);
          const y = RADIUS * Math.sin(angle);
          const declaredGood = player.declaration ? findGoodById(player.declaration.declaredGoodId) : undefined;
          const revealedGoods = isSelf ? null : getRevealedInspectionGoods(actions, round, player.id);

          return (
            <div
              key={player.id}
              className="declaration-circle__seat"
              style={{
                left: `calc(50% + ${(x - SEAT_HALF_WIDTH).toFixed(1)}px)`,
                top: `calc(50% + ${(y - SEAT_HALF_HEIGHT).toFixed(1)}px)`,
              }}
            >
              {isSheriff ? (
                <span
                  style={{ position: 'relative' }}
                  onMouseEnter={() => setHoveredSheriffFor(player.id)}
                  onMouseLeave={() => setHoveredSheriffFor((current) => (current === player.id ? null : current))}
                >
                  <button
                    ref={(el) => {
                      if (el) sheriffButtonRefs.current.set(player.id, el);
                    }}
                    type="button"
                    className="declaration-circle__sheriff-icon"
                    style={player.color ? { borderColor: player.color } : undefined}
                    onClick={() => setSheriffInfoOpenFor((current) => (current === player.id ? null : player.id))}
                    title={`${player.name} — ${isSixPlayerVariant ? 'Fiscal' : 'Xerife'} desta rodada. Passe o mouse para ver o suborno recebido.`}
                  >
                    🎖
                  </button>
                  {sheriffInfoOpenFor === player.id && (
                    <IconPopover
                      anchorRef={{ current: sheriffButtonRefs.current.get(player.id) ?? null }}
                      onClose={() => setSheriffInfoOpenFor(null)}
                    >
                      <SheriffActionsReminder isSixPlayerVariant={isSixPlayerVariant} />
                    </IconPopover>
                  )}
                  {hoveredSheriffFor === player.id && (bribeReceived.gold > 0 || bribeReceived.goods.length > 0) && (
                    <div className="declaration-circle__bag-peek declaration-circle__bag-peek--summary">
                      <strong>Suborno recebido na rodada</strong>
                      {bribeReceived.gold > 0 && <span className="gold-badge">{bribeReceived.gold} moedas</span>}
                      <GoodsSummary goods={bribeReceived.goods} revealIllicitNames={viewerIsSheriff} />
                    </div>
                  )}
                </span>
              ) : (
                <div
                  className="declaration-circle__bag"
                  onMouseEnter={() => setHoveredBagFor(player.id)}
                  onMouseLeave={() => setHoveredBagFor((current) => (current === player.id ? null : current))}
                >
                  <BagIcon color={player.color ?? '#a9835a'} size={44} />
                  {hoveredBagFor === player.id && isSelf && player.bag.length > 0 && (
                    <div className="declaration-circle__bag-peek">
                      {player.bag.map((bagGood, bagIndex) => (
                        <GoodCard key={`${bagGood.id}-${bagIndex}`} good={bagGood} small />
                      ))}
                    </div>
                  )}
                  {hoveredBagFor === player.id && !isSelf && revealedGoods && revealedGoods.length > 0 && (
                    <div className="declaration-circle__bag-peek declaration-circle__bag-peek--summary">
                      <strong>Revelado na fiscalização</strong>
                      <GoodsSummary goods={revealedGoods} revealIllicitNames={false} />
                    </div>
                  )}
                </div>
              )}
              <div className="declaration-circle__label">
                <span style={player.color ? { color: player.color } : undefined}>
                  {player.name}
                  {player.isBot && ' (Bot)'}
                </span>
                {!isSheriff && (
                  <div className="declaration-circle__declared">
                    {player.declaration ? `${player.declaration.quantity} × ${declaredGood?.name ?? '—'}` : 'Aguardando declaração...'}
                    {player.bribe?.gold ? <span className="gold-badge"> suborno: {player.bribe.gold}</span> : null}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default DeclarationBoard;
