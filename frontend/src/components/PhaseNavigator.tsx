import { useRef, useState } from 'react';
import PhaseTimerBar from './PhaseTimerBar';
import SheriffActionsReminder from './SheriffActionsReminder';
import IconPopover from './IconPopover';

interface Props {
  phase: string;
  sheriffName: string;
  phaseDeadline?: number;
  isSixPlayerVariant?: boolean;
}

export const PHASE_LABELS: Record<string, string> = {
  transaction: 'Descarte',
  loading: 'Carregamento',
  declaration: 'Declaração',
  inspection: 'Fiscalização',
  roundEnd: 'Fim da Rodada',
};

export const PHASE_ICONS: Record<string, string> = {
  transaction: '🗑️',
  loading: '🎒',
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

function PhaseNavigator({ phase, sheriffName, phaseDeadline, isSixPlayerVariant }: Props) {
  const [helpOpen, setHelpOpen] = useState(false);
  const [sheriffInfoOpen, setSheriffInfoOpen] = useState(false);
  const sheriffButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="panel-ornate phase-navigator">
      <div className="phase-navigator__steps">
        {PHASE_ORDER.map((step) => {
          const isCurrent = step === phase;
          return (
            <span
              key={step}
              className={`phase-navigator__step${isCurrent ? ' phase-navigator__step--current' : ''}`}
            >
              {PHASE_ICONS[step] ? `${PHASE_ICONS[step]} ` : ''}
              {PHASE_LABELS[step] ?? step}
              {isCurrent && (
                <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <PhaseTimerBar deadlineMs={phaseDeadline} />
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
                </span>
              )}
            </span>
          );
        })}
      </div>
      <div style={{ position: 'relative' }}>
        <button
          ref={sheriffButtonRef}
          type="button"
          className="sheriff-badge sheriff-badge--button"
          onClick={() => setSheriffInfoOpen((open) => !open)}
        >
          {isSixPlayerVariant ? 'Fiscais' : 'Xerife'}: {sheriffName}
        </button>
        {sheriffInfoOpen && (
          <IconPopover anchorRef={sheriffButtonRef} align="right" onClose={() => setSheriffInfoOpen(false)}>
            <SheriffActionsReminder isSixPlayerVariant={isSixPlayerVariant} />
          </IconPopover>
        )}
      </div>
    </div>
  );
}

export default PhaseNavigator;
