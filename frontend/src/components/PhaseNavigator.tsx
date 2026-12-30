import PhaseTimerBar from './PhaseTimerBar';

interface Props {
  phase: string;
  phaseDeadline?: number;
  onAjuda: () => void;
}

export const PHASE_LABELS: Record<string, string> = {
  transaction: 'Descarte',
  loading: 'Carregamento',
  declaration: 'Declaração',
  inspection: 'Fiscalização',
  roundEnd: 'Fim da Rodada',
};

export const PHASE_HELP: Record<string, string> = {
  transaction:
    'Descarte: troque até 5 cartas da sua mão, descartando-as e comprando novas do baralho, para tentar montar um conjunto melhor de mercadorias antes de carregar sua bolsa.',
  loading:
    'Carregamento: escolha de 1 a 5 mercadorias da sua mão para colocar dentro da sua bolsa. Você pode misturar mercadorias legais e contrabando — o Xerife não pode ver o conteúdo até decidir inspecionar.',
  declaration:
    'Declaração: anuncie ao Xerife a quantidade exata e o tipo de UMA mercadoria legal que está na sua bolsa. Você pode mentir sobre o tipo, mas a quantidade deve ser sempre verdadeira. Você também pode oferecer um suborno em ouro e/ou mercadorias da sua barraca para tentar evitar a inspeção.',
  inspection:
    'Fiscalização: o Xerife decide, um comerciante por vez, se inspeciona a bolsa ou deixa passar sem olhar. Se inspecionar e encontrar mentira, o contrabando é confiscado e o comerciante paga uma multa; se a declaração for verdadeira, o Xerife paga uma indenização. O Xerife também pode aceitar um suborno e deixar passar sem inspecionar.',
  roundEnd:
    'Fim da Rodada: todas as bolsas foram avaliadas. As mercadorias que passaram vão para a barraca de cada comerciante. Qualquer jogador ativo pode avançar para a próxima rodada, quando o papel de Xerife passa para o próximo jogador.',
};

const PHASE_ORDER = ['transaction', 'loading', 'declaration', 'inspection', 'roundEnd'];

// As fases da rodada em fila. Tocar na fase de agora abre as regras.
function PhaseNavigator({ phase, phaseDeadline, onAjuda }: Props) {
  return (
    <ol className="fases">
      {PHASE_ORDER.map((step) =>
        step === phase ? (
          <li key={step} aria-current="step">
            <button type="button" className="fases__atual" onClick={onAjuda} title="Ver as regras desta fase">
              {PHASE_LABELS[step]}
              <PhaseTimerBar deadlineMs={phaseDeadline} />
            </button>
          </li>
        ) : (
          <li key={step}>{PHASE_LABELS[step]}</li>
        ),
      )}
    </ol>
  );
}

export default PhaseNavigator;
