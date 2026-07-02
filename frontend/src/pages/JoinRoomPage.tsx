import { useState } from 'react';

interface Props {
  initialRoomId?: string;
  onJoined: (roomId: string, playerId: string) => void;
  onCancel: () => void;
}

function JoinRoomPage({ initialRoomId, onJoined, onCancel }: Props) {
  const [roomId, setRoomId] = useState(initialRoomId ?? '');
  const [playerName, setPlayerName] = useState('Jogador');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const joinRoom = async () => {
    setError('');
    const playerId = `player-${Date.now()}`;
    const response = await fetch('/api/rooms/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        roomId,
        player: { id: playerId, name: playerName },
        code: code || undefined,
      }),
    });

    if (!response.ok) {
      const body = await response.json();
      setError(body.error ?? 'Falha ao entrar na sala');
      return;
    }

    onJoined(roomId, playerId);
  };

  return (
    <section className="panel-ornate">
      <h1>Entrar em uma sala</h1>
      <label>
        ID da sala
        <input value={roomId} onChange={(event) => setRoomId(event.target.value)} />
      </label>
      <label>
        Seu nome
        <input value={playerName} onChange={(event) => setPlayerName(event.target.value)} />
      </label>
      <label>
        Código (apenas para salas privadas)
        <input value={code} onChange={(event) => setCode(event.target.value)} />
      </label>
      <button type="button" onClick={joinRoom} disabled={!roomId || !playerName}>
        Entrar
      </button>
      <button type="button" onClick={onCancel}>
        Voltar
      </button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </section>
  );
}

export default JoinRoomPage;
