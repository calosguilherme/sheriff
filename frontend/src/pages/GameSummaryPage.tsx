import { useEffect, useState } from 'react';
import type { Player } from '../../../shared/game/types.js';

interface Props {
  roomId: string;
  players: Player[];
}

interface ScoreEntry {
  playerId: string;
  stallValue: number;
  gold: number;
  kingQueenBonus: number;
  total: number;
}

function GameSummaryPage({ roomId, players }: Props) {
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [winners, setWinners] = useState<string[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadResults = async () => {
      const response = await fetch(`/api/rooms/${roomId}/results`);
      if (!response.ok) {
        setError('Não foi possível calcular a pontuação final.');
        return;
      }
      const data = await response.json();
      setScores(data.scores);
      setWinners(data.winners);
    };
    loadResults();
  }, [roomId]);

  const nameOf = (playerId: string) => {
    const player = players.find((item) => item.id === playerId);
    if (!player) return playerId;
    return player.isBot ? `${player.name} (Bot)` : player.name;
  };

  const colorOf = (playerId: string) => players.find((item) => item.id === playerId)?.color;

  return (
    <section className="panel-ornate">
      <h1>Fim de Jogo</h1>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <table className="score-table">
        <thead>
          <tr>
            <th>Jogador</th>
            <th>Barraca</th>
            <th className="gold-badge">Ouro</th>
            <th>Bônus Rei/Rainha</th>
            <th>Total</th>
          </tr>
        </thead>

        <tbody>
          {[...scores]
            .sort((a, b) => b.total - a.total)
            .map((score) => {
              const isWinner = winners.includes(score.playerId);
              const playerColor = colorOf(score.playerId);

              return (
                <tr
                  key={score.playerId}
                  className={isWinner ? 'winner-row' : ''}
                >
                  <td
                    className="player-name"
                    style={playerColor ? { color: playerColor } : undefined}
                  >
                    {nameOf(score.playerId)}
                    {isWinner && <span className="winner-crown">👑</span>}
                  </td>

                  <td>{score.stallValue}</td>
                  <td>{score.gold}</td>
                  <td>{score.kingQueenBonus}</td>
                  <td className="total-score">{score.total}</td>
                </tr>
              );
            })}
        </tbody>
      </table>
    </section>
  );
}

export default GameSummaryPage;
