import { useState } from 'react';
import GoodIcon from './goodIcons';
import type { Good, Player } from '../../../shared/game/types.js';

interface Props {
  players: Player[];
  viewerPlayerId: string;
  sheriffIds: string[];
}

interface StallGroup {
  good: Good;
  count: number;
}

function aggregateStallByGood(stall: Good[]): StallGroup[] {
  const order: string[] = [];
  const byId = new Map<string, StallGroup>();
  stall.forEach((good) => {
    const existing = byId.get(good.id);
    if (existing) {
      existing.count += 1;
    } else {
      byId.set(good.id, { good, count: 1 });
      order.push(good.id);
    }
  });
  return order.map((id) => byId.get(id)!);
}

function initialsOf(name: string): string {
  return name.trim().slice(0, 2).toUpperCase();
}

function PlayerRail({ players, viewerPlayerId, sheriffIds }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="panel-ornate player-rail">
      <h3>Jogadores</h3>
      {players.map((player) => {
        const isSelf = player.id === viewerPlayerId;
        const isSheriff = sheriffIds.includes(player.id);
        const isExpanded = expandedId === player.id;

        return (
          <div key={player.id}>
            <div
              className={`player-rail__card${isSelf ? ' player-rail__card--self' : ''}${isSheriff ? ' player-rail__card--sheriff' : ''}`}
              onClick={() => setExpandedId(isExpanded ? null : player.id)}
              title="Clique para ver o total de mercadorias na barraca por tipo"
            >
              <div className="player-rail__avatar">{initialsOf(player.name)}</div>
              <div className="player-rail__info">
                <div className="player-rail__name">
                  <span>
                    {player.name}
                    {player.isBot && ' (Bot)'}
                  </span>
                  {isSelf && <span className="player-rail__you-tag">VOCÊ</span>}
                  {isSheriff && <span className="sheriff-badge" title="Xerife/Fiscal nesta rodada" />}
                </div>
                <div className="player-rail__stats">
                  <span className="gold-badge">{player.coins}</span>
                  <span title="Total de mercadorias na barraca">🎪 {player.stall.length}</span>
                </div>
              </div>
            </div>
            {isExpanded && (
              <div className="player-rail__expand">
                {player.stall.length === 0 && <p>Barraca vazia.</p>}
                {aggregateStallByGood(player.stall).map(({ good, count }) => (
                  <div key={good.id} className="player-rail__expand-row">
                    <GoodIcon goodId={good.id} style={{ width: '1.2rem', height: '1.2rem' }} />
                    <span>
                      {good.name} ×{count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default PlayerRail;
