import { useState } from 'react';
import { PHASE_HELP, PHASE_LABELS } from './PhaseNavigator';
import type { RoomSettings } from '../../../shared/game/types.js';

interface Props {
  roomLabel: string;
  round: number;
  totalRounds: number;
  settings: RoomSettings;
  chatVisible: boolean;
  onToggleChat: () => void;
}

function GameHeader({ roomLabel, round, totalRounds, settings, chatVisible, onToggleChat }: Props) {
  const [showRules, setShowRules] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  return (
    <div className="panel-ornate game-header">
      <div>
        <div className="game-header__title">Sheriff of Nottingham — Online</div>
        <div className="game-header__meta">
          Sala: {roomLabel} · Rodada {round} de {totalRounds}
        </div>
      </div>
      <div className="icon-button-row" style={{ position: 'relative' }}>
        <button
          type="button"
          className="icon-button"
          aria-expanded={showRules}
          onClick={() => {
            setShowRules((open) => !open);
            setShowSettings(false);
          }}
        >
          📖 Regras
        </button>
        <button
          type="button"
          className="icon-button"
          aria-expanded={showSettings}
          onClick={() => {
            setShowSettings((open) => !open);
            setShowRules(false);
          }}
        >
          ⚙️
        </button>
        <button type="button" className="icon-button" onClick={onToggleChat}>
          💬 {chatVisible ? 'Ocultar' : 'Chat'}
        </button>

        {showRules && (
          <div className="panel-ornate phase-help-popover" style={{ top: '2.6rem', left: 'auto', right: 0 }} role="tooltip">
            <h4 style={{ marginTop: 0 }}>Fases da rodada</h4>
            {Object.entries(PHASE_LABELS).map(([phaseKey, label]) => (
              <p key={phaseKey}>
                <strong>{label}:</strong> {PHASE_HELP[phaseKey]}
              </p>
            ))}
          </div>
        )}

        {showSettings && (
          <div className="panel-ornate phase-help-popover" style={{ top: '2.6rem', left: 'auto', right: 0 }} role="tooltip">
            <h4 style={{ marginTop: 0 }}>Configurações desta partida</h4>
            <p>Mercadorias Reais: {settings.royalGoodsEnabled ? 'ativadas' : 'desativadas'}</p>
            <p>Mão de 7 cartas: {settings.handSize7 ? 'ativada' : 'desativada'}</p>
            <p>Limite de tempo na Fiscalização: {settings.inspectionTimeLimitEnabled ? 'ativado' : 'desativado'}</p>
            <p>
              Limite de Carregamento:{' '}
              {settings.loadingTimeLimitMinutes > 0 ? `${settings.loadingTimeLimitMinutes} min` : 'sem limite'}
            </p>
            <p>
              Limite de Declaração:{' '}
              {settings.declarationTimeLimitMinutes > 0 ? `${settings.declarationTimeLimitMinutes} min` : 'sem limite'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default GameHeader;
