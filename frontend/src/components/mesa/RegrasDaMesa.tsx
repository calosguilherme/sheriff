import { PHASE_HELP, PHASE_LABELS } from '../PhaseNavigator';
import type { RoomSettings } from '../../../../shared/game/types.js';

interface Props {
  phase: string;
  settings: RoomSettings;
  codigo?: string;
}

const minutos = (quantos: number) => (quantos > 0 ? `${quantos} min` : 'sem limite');

function RegrasDaMesa({ phase, settings, codigo }: Props) {
  return (
    <div className="regras">
      {Object.entries(PHASE_LABELS).map(([chave, rotulo]) => (
        // A explicação já começa com o nome da fase, que aqui vira o título.
        <details key={chave} open={chave === phase}>
          <summary>{rotulo}</summary>
          <p>{PHASE_HELP[chave].replace(/^[^:]+:\s*/, '').replace(/^./, (letra) => letra.toUpperCase())}</p>
        </details>
      ))}
      <h3>Combinados desta mesa</h3>
      <ul>
        <li>Mercadorias Reais: {settings.royalGoodsEnabled ? 'sim' : 'não'}</li>
        <li>Mão de {settings.handSize7 ? 7 : 6} cartas</li>
        <li>Relógio na Fiscalização: {settings.inspectionTimeLimitEnabled ? 'sim' : 'não'}</li>
        <li>Tempo para encher a bolsa: {minutos(settings.loadingTimeLimitMinutes)}</li>
        <li>Tempo para declarar: {minutos(settings.declarationTimeLimitMinutes)}</li>
        {codigo && <li>Código da mesa: {codigo}</li>}
      </ul>
    </div>
  );
}

export default RegrasDaMesa;
