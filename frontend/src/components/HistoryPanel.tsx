import GoodIcon from './goodIcons';
import Icone from './Icone';
import type { Good, MatchAction, Player } from '../../../shared/game/types.js';
import { findSeenGood } from '../../../shared/game/rules.ts';
import { aggregateGoodsForDisplay } from '../utils/aggregateGoods';
import { colorOf, nameOf, textColor } from '../utils/playerDisplay';
import { quantos } from '../utils/quantidade';

interface Props {
  actions: MatchAction[];
  viewerPlayerId: string;
  players: Player[];
}

const VISIBLE_TYPES = new Set(['declare', 'inspect', 'pass', 'voteKickStart', 'voteKickResolved']);
const HAS_DETAIL_TYPES = new Set(['inspect', 'pass']);

function GoodsSummary({ goods, revealIllicitNames }: { goods: Good[]; revealIllicitNames: boolean }) {
  const groups = aggregateGoodsForDisplay(goods, revealIllicitNames);
  if (groups.length === 0) return null;
  return (
    <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
      {groups.map((group) => (
        <span key={group.key} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          {group.goodId ? (
            <GoodIcon goodId={group.goodId} style={{ width: '1.1rem', height: '1.1rem' }} />
          ) : (
            <Icone nome="contrabando" />
          )}
          {group.name} ×{group.count}
        </span>
      ))}
    </div>
  );
}

function summaryLine(action: MatchAction, players: Player[]): string {
  const payload = action.payload as Record<string, any> | undefined;
  switch (action.type) {
    case 'declare': {
      const declaration = payload?.declaration;
      return `declarou ${declaration ? quantos(declaration.quantity, declaration.declaredGoodId) : '—'}.`;
    }
    case 'inspect':
      return payload?.honest ? 'foi inspecionado(a) — declaração verdadeira.' : 'foi inspecionado(a) — mentiu e foi multado(a).';
    case 'pass':
      return payload?.bribeAccepted ? 'passou (suborno aceito).' : 'passou sem inspeção.';
    case 'voteKickStart':
      return `iniciou uma votação para expulsar ${nameOf(players, String(payload?.targetPlayerId ?? ''))}.`;
    case 'voteKickResolved':
      return payload?.kicked ? 'foi expulso(a) e agora é controlado(a) por um bot.' : 'não foi expulso(a) — a votação não atingiu maioria.';
    default:
      return '';
  }
}

function ActionDetail({ action, viewerPlayerId }: { action: MatchAction; viewerPlayerId: string }) {
  const payload = action.payload as Record<string, any> | undefined;
  if (!payload) return null;
  const revealIllicitNames = action.playerId === viewerPlayerId;

  return (
    <div>
      {payload.toStall?.length > 0 && (
        <>
          <p>Foi para a barraca:</p>
          <GoodsSummary goods={payload.toStall} revealIllicitNames={revealIllicitNames} />
        </>
      )}
      {payload.confiscated?.length > 0 && (
        <>
          <p>Confiscado:</p>
          <GoodsSummary goods={payload.confiscated} revealIllicitNames={revealIllicitNames} />
        </>
      )}
      {(payload.sheriffPaysToMerchant > 0 || payload.merchantPaysToSheriff > 0) && (
        <p>
          {payload.sheriffPaysToMerchant > 0 && <span><Icone nome="moeda" /> Xerife pagou {payload.sheriffPaysToMerchant} </span>}
          {payload.merchantPaysToSheriff > 0 && <span><Icone nome="moeda" /> Multa de {payload.merchantPaysToSheriff} </span>}
        </p>
      )}
      {payload.bribeSettlement?.deliveredBagGoodIds?.length > 0 && (
        <>
          <p>Promessas da bolsa cumpridas:</p>
          <GoodsSummary
            goods={payload.bribeSettlement.deliveredBagGoodIds.map(findSeenGood).filter(Boolean) as Good[]}
            revealIllicitNames={revealIllicitNames}
          />
        </>
      )}
      {payload.bribeSettlement?.unfulfilledBagPromiseGoodIds?.length > 0 && (
        <p className="badge-promise-broken">
          Blefe revelado: prometeu {payload.bribeSettlement.unfulfilledBagPromiseGoodIds.length} item(ns) da bolsa que não existiam.
        </p>
      )}
    </div>
  );
}

function HistoryPanel({ actions, viewerPlayerId, players }: Props) {
  const sorted = actions
    .filter((a) => VISIBLE_TYPES.has(a.type))
    .slice()
    .sort((a, b) => b.round - a.round || b.timestamp - a.timestamp);

  let lastRound: number | null = null;

  return (
    <div className="panel-ornate history-log">
      {sorted.length === 0 && <p>Nenhum evento ainda.</p>}
      {sorted.map((action, index) => {
        const line = summaryLine(action, players);
        if (!line) return null;
        const showRoundHeader = action.round !== lastRound;
        lastRound = action.round;
        const isOwn = action.playerId === viewerPlayerId;
        const color = textColor(colorOf(players, action.playerId));
        const nameSpan = <span style={color ? { color } : undefined}>{nameOf(players, action.playerId)}</span>;

        return (
          <div key={`${action.type}-${action.playerId}-${action.timestamp}-${index}`}>
            {showRoundHeader && <div className="history-log__round-header">Rodada {action.round}</div>}
            <div className="history-log__entry" style={isOwn ? { fontWeight: 'bold' } : undefined}>
              {HAS_DETAIL_TYPES.has(action.type) ? (
                <details>
                  <summary>
                    {nameSpan} {line}
                  </summary>
                  <ActionDetail action={action} viewerPlayerId={viewerPlayerId} />
                </details>
              ) : (
                <p style={{ margin: 0 }}>
                  {nameSpan} {line}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default HistoryPanel;
