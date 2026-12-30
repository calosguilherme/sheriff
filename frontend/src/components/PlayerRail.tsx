import { useRef, useState } from 'react';
import GoodIcon from './goodIcons';
import Icone from './Icone';
import ConfirmModal from './ConfirmModal';
import SheriffActionsReminder from './SheriffActionsReminder';
import IconPopover from './IconPopover';
import type { Player } from '../../../shared/game/types.js';
import { aggregateGoodsForDisplay } from '../utils/aggregateGoods';
import { textColor } from '../utils/playerDisplay';

interface Props {
  players: Player[];
  viewerPlayerId: string;
  sheriffIds: string[];
  isSixPlayerVariant?: boolean;
  canStartVote: boolean;
  onStartVote: (targetPlayerId: string) => void;
  // Jogador cuja barraca já aparece aberta.
  aberto?: string;
}

function initialsOf(name: string): string {
  return name.trim().slice(0, 2).toUpperCase();
}

function PlayerRail({ players, viewerPlayerId, sheriffIds, isSixPlayerVariant, canStartVote, onStartVote, aberto }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(aberto ?? null);
  const [voteTargetId, setVoteTargetId] = useState<string | null>(null);
  const [sheriffInfoOpenFor, setSheriffInfoOpenFor] = useState<string | null>(null);
  const [menuOpenFor, setMenuOpenFor] = useState<string | null>(null);
  const sheriffButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const kickButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const voteTarget = players.find((p) => p.id === voteTargetId);

  return (
    <div className="panel-ornate player-rail">
      {players.map((player) => {
        const isSelf = player.id === viewerPlayerId;
        const isSheriff = sheriffIds.includes(player.id);
        const isExpanded = expandedId === player.id;
        const color = player.color;

        return (
          <div key={player.id}>
            <div
              className={`player-rail__card${isSelf ? ' player-rail__card--self' : ''}${isSheriff ? ' player-rail__card--sheriff' : ''}`}
              style={color ? { borderColor: color } : undefined}
              onClick={() => setExpandedId(isExpanded ? null : player.id)}
              title="Clique para ver o total de mercadorias na barraca por tipo"
            >
              <div className="player-rail__avatar" style={color ? { borderColor: color } : undefined}>
                {initialsOf(player.name)}
              </div>
              <div className="player-rail__info">
                <div className="player-rail__name" style={{ color: textColor(color) }}>
                  <span>
                    {player.name}
                    {player.isBot && ' (Bot)'}
                  </span>
                  {isSelf && <span className="player-rail__you-tag">VOCÊ</span>}
                  {isSheriff && (
                    <span style={{ position: 'relative' }}>
                      <button
                        ref={(el) => {
                          if (el) sheriffButtonRefs.current.set(player.id, el);
                        }}
                        type="button"
                        className="sheriff-badge sheriff-badge--icon"
                        title="Xerife/Fiscal nesta rodada — clique para ver o que ele pode fazer"
                        onClick={(event) => {
                          event.stopPropagation();
                          setSheriffInfoOpenFor((current) => (current === player.id ? null : player.id));
                        }}
                      >
                        <Icone nome="estrela" />
                      </button>
                      {sheriffInfoOpenFor === player.id && (
                        <IconPopover
                          anchorRef={{ current: sheriffButtonRefs.current.get(player.id) ?? null }}
                          onClose={() => setSheriffInfoOpenFor(null)}
                        >
                          <SheriffActionsReminder isSixPlayerVariant={isSixPlayerVariant} />
                        </IconPopover>
                      )}
                    </span>
                  )}
                </div>
                <div className="player-rail__stats">
                  <span><Icone nome="moeda" /> {player.coins}</span>
                  <span title="Total de mercadorias na barraca"><Icone nome="barraca" /> {player.stall.length}</span>
                </div>
              </div>
              {!isSelf && !player.isBot && (
                <span style={{ position: 'relative' }}>
                  <button
                    ref={(el) => {
                      if (el) kickButtonRefs.current.set(player.id, el);
                    }}
                    type="button"
                    className="player-rail__menu-button"
                    onClick={(event) => {
                      event.stopPropagation();
                      setMenuOpenFor((current) => (current === player.id ? null : player.id));
                    }}
                    title="Mais opções"
                    aria-label="Mais opções"
                  >
                    <Icone nome="mais" />
                  </button>
                  {menuOpenFor === player.id && (
                    <IconPopover
                      anchorRef={{ current: kickButtonRefs.current.get(player.id) ?? null }}
                      align="right"
                      onClose={() => setMenuOpenFor(null)}
                    >
                      <div className="panel-ornate player-rail__menu">
                        <button
                          type="button"
                          className="player-rail__menu-item"
                          disabled={!canStartVote}
                          onClick={() => {
                            setVoteTargetId(player.id);
                            setMenuOpenFor(null);
                          }}
                        >
                          Expulsar
                        </button>
                      </div>
                    </IconPopover>
                  )}
                </span>
              )}
            </div>
            {isExpanded && (
              <div className="player-rail__expand">
                {player.stall.length === 0 && <p>Barraca vazia.</p>}
                {aggregateGoodsForDisplay(player.stall, isSelf).map((group) => (
                  <div key={group.key} className="player-rail__expand-row">
                    {group.goodId ? (
                      <GoodIcon goodId={group.goodId} style={{ width: '1.2rem', height: '1.2rem' }} />
                    ) : (
                      <Icone nome="contrabando" />
                    )}
                    <span>
                      {group.name} ×{group.count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      {voteTarget && (
        <ConfirmModal
          message={`Tem certeza que deseja iniciar uma votação para expulsar ${voteTarget.name}?`}
          confirmLabel="Iniciar votação"
          onConfirm={() => {
            onStartVote(voteTarget.id);
            setVoteTargetId(null);
          }}
          onCancel={() => setVoteTargetId(null)}
        />
      )}
    </div>
  );
}

export default PlayerRail;
