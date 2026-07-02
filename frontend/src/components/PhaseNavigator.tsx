import { useState } from 'react';
import { useCountdown } from '../hooks/useCountdown';

interface Props {
  phase: string;
  sheriffName: string;
  phaseDeadline?: number;
  onAdvanceRound?: () => void;
  canAdvance?: boolean;
  isSixPlayerVariant?: boolean;
}

export const PHASE_LABELS: Record<string, string> = {
  transaction: 'Transação',
  loading: 'Carregamento',
  declaration: 'Declaração',
  inspection: 'Fiscalização',
  roundEnd: 'Fim da Rodada',
};

export const PHASE_HELP: Record<string, string> = {
  transaction:
    'Transação: troque até 5 cartas da sua mão, descartando-as e comprando novas do baralho, para tentar montar um conjunto melhor de mercadorias antes de carregar sua bolsa.',
  loading:
    'Carregamento: escolha de 1 a 5 mercadorias da sua mão para colocar dentro da sua bolsa. Você pode misturar mercadorias legais e contrabando — o Xerife não pode ver o conteúdo até decidir inspecionar.',
  declaration:
    'Declaração: anuncie ao Xerife a quantidade exata e o tipo de UMA mercadoria legal que está na sua bolsa. Você pode mentir sobre o tipo, mas a quantidade deve ser sempre verdadeira. Você também pode oferecer um suborno em ouro e/ou mercadorias da sua barraca para tentar evitar a inspeção.',
  inspection:
    'Fiscalização: o Xerife decide, um comerciante por vez, se inspeciona a bolsa ou deixa passar sem olhar. Se inspecionar e encontrar mentira, o contrabando é confiscado e o comerciante paga uma multa; se a declaração for verdadeira, o Xerife paga uma indenização. O Xerife também pode aceitar um suborno e deixar passar sem inspecionar.',
  roundEnd:
    'Fim da Rodada: todas as bolsas foram avaliadas. As mercadorias que passaram vão para a barraca de cada comerciante. Qualquer jogador ativo pode avançar para a próxima rodada, quando o papel de Xerife passa para o próximo jogador.',
};

function PhaseNavigator({ phase, sheriffName, phaseDeadline, onAdvanceRound, canAdvance, isSixPlayerVariant }: Props) {
  const [helpOpen, setHelpOpen] = useState(false);
  const { label: timerLabel } = useCountdown(phaseDeadline);

  return (
    <div className="panel-ornate" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ position: 'relative' }}>
        Fase: <strong>{PHASE_LABELS[phase] ?? phase}</strong>
        {timerLabel && <span className="phase-timer"> ⏱ {timerLabel}</span>}{' '}
        <button
          type="button"
          className="phase-help-button"
          aria-expanded={helpOpen}
          onClick={() => setHelpOpen((open) => !open)}
        >
          ?
        </button>
        {helpOpen && (
          <div className="panel-ornate phase-help-popover" role="tooltip">
            {PHASE_HELP[phase] ?? 'Sem informações para esta fase.'}
          </div>
        )}
      </div>
      <div className="sheriff-badge">{isSixPlayerVariant ? 'Fiscais' : 'Xerife'}: {sheriffName}</div>
      {phase === 'roundEnd' && onAdvanceRound && (
        <button type="button" onClick={onAdvanceRound} disabled={!canAdvance}>
          Avançar rodada
        </button>
      )}
    </div>
  );
}

export default PhaseNavigator;
