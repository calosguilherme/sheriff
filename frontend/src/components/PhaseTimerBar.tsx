import Icone from './Icone';
import { useCountdown } from '../hooks/useCountdown';

interface Props {
  deadlineMs?: number;
}

function PhaseTimerBar({ deadlineMs }: Props) {
  const { remainingMs, label, progress } = useCountdown(deadlineMs);

  if (remainingMs === null) return null;

  const urgent = progress < 0.2;

  return (
    <span className="phase-timer-bar" title={`Tempo restante: ${label}`}>
      <Icone nome="ampulheta" />
      <span className="phase-timer-bar__track">
        <span
          className={`phase-timer-bar__fill${urgent ? ' phase-timer-bar__fill--urgent' : ''}`}
          style={{ width: `${progress * 100}%` }}
        />
      </span>
      <span className="phase-timer-bar__label">{label}</span>
    </span>
  );
}

export default PhaseTimerBar;
