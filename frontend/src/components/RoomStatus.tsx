interface Props {
  players: { id: string; name: string }[];
  visibility: string;
  code?: string;
  hostId?: string;
  isHost?: boolean;
  onRemovePlayer?: (playerId: string) => void;
}

function RoomStatus({ players, visibility, code, hostId, isHost, onRemovePlayer }: Props) {
  return (
    <section className="panel-ornate">
      <h2>Status da sala</h2>
      <p>Visibilidade: {visibility}</p>
      {visibility === 'private' && code && <p>Código de acesso: {code}</p>}
      <h3>Jogadores ({players.length})</h3>
      <ul>
        {players.map((player) => (
          <li key={player.id}>
            {player.name}
            {player.id === hostId && ' 👑'}
            {isHost && player.id !== hostId && onRemovePlayer && (
              <button type="button" style={{ marginLeft: '0.5rem' }} onClick={() => onRemovePlayer(player.id)}>
                Remover
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default RoomStatus;
