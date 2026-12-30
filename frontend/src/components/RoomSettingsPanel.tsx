import { useEffect, useState } from 'react';
import type { RoomSettings } from '../../../shared/game/types.js';

interface Props {
  settings: RoomSettings;
  playerCount: number;
  isHost: boolean;
  onSave: (settings: RoomSettings) => void;
}

const MAX_MINUTOS = 60;

function RoomSettingsPanel({ settings, playerCount, isHost, onSave }: Props) {
  const [draft, setDraft] = useState<RoomSettings>(settings);

  // A sala é buscada de novo a cada 2 s. Comparar pelo conteúdo evita apagar o que o dono da mesa
  // marcou e ainda não salvou.
  const salvas = JSON.stringify(settings);
  useEffect(() => {
    setDraft(JSON.parse(salvas));
  }, [salvas]);

  const canEnableRoyalGoods = playerCount >= 4;
  const mudou = JSON.stringify(draft) !== salvas;

  const marcar = (campo: 'royalGoodsEnabled' | 'handSize7' | 'inspectionTimeLimitEnabled', texto: string, detalhe: string, pode = true) => (
    <label className="combinado">
      <input type="checkbox" checked={draft[campo]} disabled={!isHost || !pode} onChange={(event) => setDraft({ ...draft, [campo]: event.target.checked })} />
      <span>
        {texto} <small>{detalhe}</small>
      </span>
    </label>
  );
  const minutos = (campo: 'loadingTimeLimitMinutes' | 'declarationTimeLimitMinutes', texto: string) => (
    <label className="combinado">
      <input
        type="number"
        min={0}
        max={MAX_MINUTOS}
        disabled={!isHost}
        value={draft[campo]}
        onChange={(event) => setDraft({ ...draft, [campo]: Number(event.target.value) })}
      />
      <span>
        {texto} <small>em minutos; 0 é sem limite</small>
      </span>
    </label>
  );

  return (
    <section className="papel sala__regras">
      <h2>Combinados da casa</h2>
      {marcar('royalGoodsEnabled', 'Mercadorias Reais', canEnableRoyalGoods ? '' : 'a partir de 4 jogadores', canEnableRoyalGoods)}
      {marcar('handSize7', 'Mão de 7 cartas', 'o normal é 6')}
      {marcar('inspectionTimeLimitEnabled', 'Relógio na Fiscalização', '1 minuto por mercador')}
      {minutos('loadingTimeLimitMinutes', 'Tempo para encher a bolsa')}
      {minutos('declarationTimeLimitMinutes', 'Tempo para declarar')}
      {isHost ? (
        <button type="button" className="botao-mesa botao-mesa--forte" disabled={!mudou} onClick={() => onSave(draft)}>
          {mudou ? 'Salvar combinados' : 'Combinados salvos'}
        </button>
      ) : (
        <p>Só o dono da mesa muda.</p>
      )}
    </section>
  );
}

export default RoomSettingsPanel;
