import type { Player, VoteKick } from '../../../shared/game/types.js';
import { useCountdown } from '../hooks/useCountdown';

interface Props {
  players: Player[];
  playerId: string;
  voteKick?: VoteKick;
  onStartVote: (targetPlayerId: string) => void;
  onCastVote: (vote: 'yes' | 'no') => void;
}

function VoteKickPanel({ players, playerId, voteKick, onStartVote, onCastVote }: Props) {
  const nameOf = (id: string) => players.find((player) => player.id === id)?.name ?? id;
  const { remainingMs, label } = useCountdown(voteKick?.deadline);

  if (voteKick) {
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
          <span className="phase-timer">⏱ {label}</span>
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

  const others = players.filter((player) => player.id !== playerId && !player.isBot);
  if (others.length === 0) return null;

  return (
    <section className="panel-ornate">
      <h3>Votação de expulsão</h3>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {others.map((player) => (
          <button key={player.id} type="button" onClick={() => onStartVote(player.id)}>
            Expulsar {player.name}
          </button>
        ))}
      </div>
    </section>
  );
}

export default VoteKickPanel;
