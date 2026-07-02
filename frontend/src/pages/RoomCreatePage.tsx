import { useState } from 'react';

interface Props {
  onRoomCreated: (roomId: string, hostId: string) => void;
}

function RoomCreatePage({ onRoomCreated }: Props) {
  const [hostName, setHostName] = useState('Host');
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const createRoom = async () => {
    setError('');
    const hostId = `player-${Date.now()}`;
    const response = await fetch('/api/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hostId, hostName, visibility, code: visibility === 'private' ? code : undefined }),
    });

    if (!response.ok) {
      const body = await response.json();
      setError(body.error ?? 'Failed to create room');
      return;
    }

    const room = await response.json();
    onRoomCreated(room.id, room.hostId);
  };

  return (
    <section className="panel-ornate">
      <h1>Criar Sala</h1>
      <label>
        Nome do anfitrião
        <input value={hostName} onChange={(event) => setHostName(event.target.value)} />
      </label>
      <label>
        Visibilidade
        <select value={visibility} onChange={(event) => setVisibility(event.target.value as 'public' | 'private')}>
          <option value="public">Pública</option>
          <option value="private">Privada</option>
        </select>
      </label>
      {visibility === 'private' && (
        <label>
          Código da sala
          <input value={code} onChange={(event) => setCode(event.target.value)} />
        </label>
      )}
      <button type="button" onClick={createRoom}>
        Criar sala
      </button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </section>
  );
}

export default RoomCreatePage;
