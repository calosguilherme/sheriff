import { useEffect, useState } from 'react';
import type { RoomSettings } from '../../../shared/game/types.js';

interface Props {
  settings: RoomSettings;
  playerCount: number;
  isHost: boolean;
  onSave: (settings: RoomSettings) => void;
}

function RoomSettingsPanel({ settings, playerCount, isHost, onSave }: Props) {
  const [draft, setDraft] = useState<RoomSettings>(settings);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const canEnableRoyalGoods = playerCount >= 4;

  return (
    <section className="panel-ornate">
      <h3>Regras Opcionais</h3>
      <label style={{ display: 'block' }}>
        <input
          type="checkbox"
          checked={draft.royalGoodsEnabled}
          disabled={!isHost || !canEnableRoyalGoods}
          onChange={(event) => setDraft({ ...draft, royalGoodsEnabled: event.target.checked })}
        />{' '}
        Mercadorias Reais
        {!canEnableRoyalGoods && <small> (requer ao menos 4 jogadores)</small>}
      </label>
      <label style={{ display: 'block' }}>
        <input
          type="checkbox"
          checked={draft.handSize7}
          disabled={!isHost}
          onChange={(event) => setDraft({ ...draft, handSize7: event.target.checked })}
        />{' '}
        Mão de 7 cartas (padrão: 6)
      </label>
      <label style={{ display: 'block' }}>
        <input
          type="checkbox"
          checked={draft.inspectionTimeLimitEnabled}
          disabled={!isHost}
          onChange={(event) => setDraft({ ...draft, inspectionTimeLimitEnabled: event.target.checked })}
        />{' '}
        Limite de tempo na Fiscalização (1 minuto por comerciante)
      </label>
      <label style={{ display: 'block' }}>
        Limite de Carregamento (minutos, 0 = sem limite)
        <input
          type="number"
          min={0}
          max={60}
          disabled={!isHost}
          value={draft.loadingTimeLimitMinutes}
          onChange={(event) => setDraft({ ...draft, loadingTimeLimitMinutes: Number(event.target.value) })}
        />
      </label>
      <label style={{ display: 'block' }}>
        Limite de Declaração (minutos, 0 = sem limite)
        <input
          type="number"
          min={0}
          max={60}
          disabled={!isHost}
          value={draft.declarationTimeLimitMinutes}
          onChange={(event) => setDraft({ ...draft, declarationTimeLimitMinutes: Number(event.target.value) })}
        />
      </label>
      {isHost && (
        <button type="button" onClick={() => onSave(draft)}>
          Salvar configurações
        </button>
      )}
    </section>
  );
}

export default RoomSettingsPanel;
