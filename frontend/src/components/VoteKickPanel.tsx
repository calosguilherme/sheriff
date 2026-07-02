import type { Player, VoteKick } from '../../../shared/game/types.js';
import { useCountdown } from '../hooks/useCountdown';
import PhaseTimerBar from './PhaseTimerBar';

interface Props {
  players: Player[];
  playerId: string;
  voteKick?: VoteKick;
  onCastVote: (vote: 'yes' | 'no') => void;
}

function VoteKickPanel({ players, playerId, voteKick, onCastVote }: Props) {
  const nameOf = (id: string) => players.find((player) => player.id === id)?.name ?? id;
  const { remainingMs } = useCountdown(voteKick?.deadline);

  if (!voteKick) return null;

  const yesCount = Object.values(voteKick.votes).filter((v) => v === 'yes').length;
  const majority = Math.floor(voteKick.eligibleVoterIds.length / 2) + 1;
  const canVote = voteKick.eligibleVoterIds.includes(playerId) && !voteKick.votes[playerId];

  if (remainingMs === 0) {
    return (
      <section className="panel-ornate">
        <h3>Votação em andamento</h3>
        <p>Tempo esgotado — encerrando votação...</p>
      </section>
    );
  }

  return (
    <section className="panel-ornate">
      <h3>Votação em andamento</h3>
      <p>
        Expulsar <strong>{nameOf(voteKick.targetPlayerId)}</strong>? {yesCount}/{majority} votos "sim" necessários.{' '}
        <PhaseTimerBar deadlineMs={voteKick.deadline} />
      </p>
      {canVote ? (
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="button" onClick={() => onCastVote('yes')}>
            Votar Sim
          </button>
          <button type="button" onClick={() => onCastVote('no')}>
            Votar Não
          </button>
        </div>
      ) : (
        <p>Aguardando os demais votos.</p>
      )}
    </section>
  );
}

export default VoteKickPanel;
