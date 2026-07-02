import { useState } from 'react';
import InspectionControls from '../components/InspectionControls';
import type { Match, Player } from '../../../shared/game/types.js';

interface Props {
  roomId: string;
  playerId: string;
  match: Match;
  players: Player[];
  onAction: () => void;
}

function SheriffPhasePage({ roomId, playerId, match, players, onAction }: Props) {
  const [message, setMessage] = useState('');
  const roleLabel = match.isSixPlayerVariant ? 'um Fiscal' : 'o Xerife';

  if (match.phase !== 'inspection') {
    return (
      <section className="panel-ornate">
        <h2>Você é {roleLabel} nesta rodada</h2>
        <p>Aguarde os comerciantes concluírem a Transação, o Carregamento e a Declaração.</p>
      </section>
    );
  }

  const pending = players.filter((player) => player.role === 'merchant' && !player.isReady && player.declaration);
  const resolved = players.filter((player) => player.role === 'merchant' && player.isReady);
  const partnerId = match.isSixPlayerVariant ? match.sheriffIds.find((id) => id !== playerId) : undefined;
  const partner = partnerId ? players.find((p) => p.id === partnerId) : undefined;
  const partnerName = partner?.name;

  const decisionLabel = (stance: { decision: 'inspect' | 'letPass'; acceptBribe: boolean }) =>
    `${stance.decision === 'inspect' ? 'inspecionar' : 'deixar passar'}${stance.acceptBribe ? ' (com suborno)' : ''}`;

  const decide = async (targetPlayerId: string, decision: 'inspect' | 'letPass', acceptBribe: boolean) => {
    setMessage('');
    const path = match.isSixPlayerVariant ? 'fiscal-decision' : 'inspection';
    const body = match.isSixPlayerVariant
      ? { fiscalId: playerId, targetPlayerId, decision, acceptBribe }
      : { sheriffId: playerId, targetPlayerId, decision, acceptBribe };
    const response = await fetch(`/api/rooms/${roomId}/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const data = await response.json();
      setMessage(data.error ?? 'Erro ao processar decisão');
      return;
    }
    onAction();
  };

  return (
    <section>
      <h2>Fiscalização — Você é {roleLabel}</h2>
      {match.isSixPlayerVariant && partnerName && (
        <p>
          Fiscal parceiro nesta rodada:{' '}
          <strong style={partner?.color ? { color: partner.color } : undefined}>{partnerName}</strong>. Se vocês
          concordarem, decidem juntos; se divergirem, quem quiser inspecionar age sozinho.
        </p>
      )}
      {message && <p style={{ color: 'red' }}>{message}</p>}
      {pending.length === 0 && <p>Todas as bolsas foram avaliadas. Aguardando o fim da rodada.</p>}
      {pending.map((merchant) => {
        const stances = match.pendingFiscalDecisions?.[merchant.id];
        const ownStance = stances?.[playerId];
        const partnerStance = partnerId ? stances?.[partnerId] : undefined;
        return (
          <div key={merchant.id}>
            {match.isSixPlayerVariant && (ownStance || partnerStance) && (
              <p>
                {ownStance && `Você decidiu: ${decisionLabel(ownStance)}. `}
                {partnerStance
                  ? `${partnerName} decidiu: ${decisionLabel(partnerStance)}.`
                  : ownStance && `Aguardando ${partnerName ?? 'o outro Fiscal'}...`}
              </p>
            )}
            <InspectionControls merchant={merchant} onDecide={(decision, acceptBribe) => decide(merchant.id, decision, acceptBribe)} />
          </div>
        );
      })}
      {resolved.length > 0 && (
        <div className="panel-ornate">
          <h3>Já avaliados</h3>
          <ul>
            {resolved.map((merchant) => (
              <li key={merchant.id} style={merchant.color ? { color: merchant.color } : undefined}>
                {merchant.name}
                {merchant.isBot && ' (Bot)'}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export default SheriffPhasePage;
