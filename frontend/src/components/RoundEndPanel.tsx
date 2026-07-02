import PhaseTimerBar from './PhaseTimerBar';

interface Props {
  phaseDeadline?: number;
  onAdvanceRound: () => void;
}

function RoundEndPanel({ phaseDeadline, onAdvanceRound }: Props) {
  return (
    <section className="panel-ornate round-end-panel">
      <h2>Rodada Concluída!</h2>
      <p>Todas as bolsas foram avaliadas. As mercadorias que passaram já estão nas barracas.</p>
      <button type="button" className="round-end-panel__button" onClick={onAdvanceRound}>
        Avançar Rodada
      </button>
      <p className="round-end-panel__timer-note">
        Avança automaticamente em <PhaseTimerBar deadlineMs={phaseDeadline} /> se ninguém confirmar antes.
      </p>
    </section>
  );
}

export default RoundEndPanel;
