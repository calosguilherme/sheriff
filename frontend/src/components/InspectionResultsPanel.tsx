import GoodCard from './GoodCard';
import type { MatchAction, Player } from '../../../shared/game/types.js';
import { findGoodById } from '../../../shared/game/rules.ts';

interface Props {
  actions: MatchAction[];
  round: number;
  viewerPlayerId: string;
  sheriffIds: string[];
  players: Player[];
}

function nameOf(players: Player[], playerId: string): string {
  const player = players.find((item) => item.id === playerId);
  if (!player) return playerId;
  return player.isBot ? `${player.name} (Bot)` : player.name;
}

function summaryLine(action: MatchAction): string {
  const payload = action.payload as Record<string, any> | undefined;
  if (!payload) return '';
  if (payload.decision === 'inspect') {
    return payload.honest ? 'foi inspecionado(a) — declaração verdadeira.' : 'foi inspecionado(a) — mentiu e foi multado(a).';
  }
  return payload.bribeAccepted ? 'passou (suborno aceito).' : 'passou sem inspeção.';
}

function ResultDetail({ action }: { action: MatchAction }) {
  const payload = action.payload as Record<string, any> | undefined;
  if (!payload) return null;

  const decisionLabel = payload.decision === 'inspect' ? 'Inspecionada' : 'Deixou passar';
  const honestLabel = payload.honest === true ? 'Declaração verdadeira' : payload.honest === false ? 'Declaração mentirosa' : null;

  return (
    <div>
      <p>
        {decisionLabel}
        {honestLabel ? ` — ${honestLabel}` : ''}
      </p>
      {payload.toStall?.length > 0 && (
        <>
          <p>Foi para a barraca:</p>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {payload.toStall.map((good: any, index: number) => (
              <GoodCard key={`${good.id}-${index}`} good={good} />
            ))}
          </div>
        </>
      )}
      {payload.confiscated?.length > 0 && (
        <>
          <p>Confiscado:</p>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {payload.confiscated.map((good: any, index: number) => (
              <GoodCard key={`${good.id}-${index}`} good={good} />
            ))}
          </div>
        </>
      )}
      <p>
        {payload.sheriffPaysToMerchant > 0 && <span className="gold-badge">Xerife pagou {payload.sheriffPaysToMerchant} </span>}
        {payload.merchantPaysToSheriff > 0 && <span className="gold-badge">Multa de {payload.merchantPaysToSheriff} </span>}
        {payload.bribeAccepted && <span> — suborno aceito</span>}
      </p>
      {payload.bribeSettlement?.deliveredBagGoodIds?.length > 0 && (
        <>
          <p>Promessas da bolsa cumpridas:</p>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {payload.bribeSettlement.deliveredBagGoodIds.map((goodId: string, index: number) => {
              const good = findGoodById(goodId);
              return good ? <GoodCard key={`delivered-${goodId}-${index}`} good={good} /> : null;
            })}
          </div>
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

function InspectionResultsPanel({ actions, round, viewerPlayerId, sheriffIds, players }: Props) {
  const roundActions = actions.filter((a) => a.round === round && (a.type === 'inspect' || a.type === 'pass'));
  if (roundActions.length === 0) return null;

  const ownAction = roundActions.find((a) => a.playerId === viewerPlayerId);
  const otherActions = roundActions.filter((a) => a.playerId !== viewerPlayerId);

  const goldDelta = roundActions.reduce((sum, a) => {
    const payload = a.payload as Record<string, any> | undefined;
    return sum + (payload?.merchantPaysToSheriff ?? 0) - (payload?.sheriffPaysToMerchant ?? 0);
  }, 0);

  return (
    <div className="panel-ornate history-log">
      <h3>Histórico</h3>

      {ownAction && (
        <div className="history-log__entry" style={{ fontWeight: 'bold' }}>
          <details open>
            <summary>Você {summaryLine(ownAction)}</summary>
            <ResultDetail action={ownAction} />
          </details>
        </div>
      )}

      <div className="history-log__entry">
        {sheriffIds.map((id) => nameOf(players, id)).join(' e ')} ({sheriffIds.length > 1 ? 'Fiscais' : 'Xerife'}) — saldo:{' '}
        <span className="gold-badge">{goldDelta >= 0 ? `+${goldDelta}` : goldDelta}</span>
      </div>

      {otherActions.map((action) => (
        <div className="history-log__entry" key={action.playerId}>
          <details>
            <summary>
              {nameOf(players, action.playerId)} {summaryLine(action)}
            </summary>
            <ResultDetail action={action} />
          </details>
        </div>
      ))}
    </div>
  );
}

export default InspectionResultsPanel;
