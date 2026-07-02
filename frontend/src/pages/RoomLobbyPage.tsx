import { useEffect, useState } from 'react';
import RoomStatus from '../components/RoomStatus';
import RoomSettingsPanel from '../components/RoomSettingsPanel';
import type { RoomSettings } from '../../../shared/game/types.js';

interface Props {
  roomId: string;
  playerId: string;
  onMatchStarted: () => void;
  onLeftRoom: () => void;
}

interface RoomShape {
  id: string;
  visibility: string;
  code?: string;
  players: { id: string; name: string }[];
  hostId: string;
  started: boolean;
  settings: RoomSettings;
}

function RoomLobbyPage({ roomId, playerId, onMatchStarted, onLeftRoom }: Props) {
  const [room, setRoom] = useState<RoomShape | null>(null);
  const [error, setError] = useState('');
  const [startError, setStartError] = useState('');
  const [removedMessage, setRemovedMessage] = useState('');
  const [linkCopied, setLinkCopied] = useState(false);
  const [settingsError, setSettingsError] = useState('');

  useEffect(() => {
    if (removedMessage) return;
    let cancelled = false;

    const loadRoom = async () => {
      try {
        const response = await fetch(`/api/rooms/${roomId}?playerId=${playerId}`);
        if (!response.ok) {
          if (!cancelled) setError('Sala não encontrada.');
          return;
        }
        const data: RoomShape = await response.json();
        if (cancelled) return;

        if (!data.players.some((player) => player.id === playerId)) {
          setRemovedMessage('Você foi removido desta sala pelo anfitrião.');
          return;
        }

        setError('');
        setRoom(data);
        if (data.started) {
          onMatchStarted();
        }
      } catch {
        if (!cancelled) setError('Não foi possível carregar a sala.');
      }
    };

    loadRoom();
    const interval = setInterval(loadRoom, 2000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [roomId, playerId, onMatchStarted, removedMessage]);

  const startMatch = async () => {
    setStartError('');
    const validation = await fetch(`/api/rooms/${roomId}/validate-start`);
    if (!validation.ok) {
      const body = await validation.json();
      setStartError(body.error ?? 'Não é possível iniciar a partida ainda.');
      return;
    }

    const response = await fetch(`/api/rooms/${roomId}/start`, { method: 'POST' });
    if (!response.ok) {
      const body = await response.json();
      setStartError(body.error ?? 'Falha ao iniciar a partida.');
      return;
    }

    onMatchStarted();
  };

  const leaveRoom = async () => {
    await fetch(`/api/rooms/${roomId}/leave`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId }),
    });
    onLeftRoom();
  };

  const removePlayer = async (targetPlayerId: string) => {
    setStartError('');
    const response = await fetch(`/api/rooms/${roomId}/kick`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hostId: playerId, targetPlayerId }),
    });
    if (!response.ok) {
      const body = await response.json();
      setStartError(body.error ?? 'Falha ao remover jogador.');
    }
  };

  const saveSettings = async (settings: RoomSettings) => {
    setSettingsError('');
    const response = await fetch(`/api/rooms/${roomId}/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hostId: playerId, settings }),
    });
    if (!response.ok) {
      const body = await response.json();
      setSettingsError(body.error ?? 'Falha ao salvar configurações.');
    }
  };

  const copyInviteLink = async () => {
    const link = `${window.location.origin}${window.location.pathname}?room=${roomId}`;
    await navigator.clipboard.writeText(link);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  if (removedMessage) {
    return (
      <section className="panel-ornate">
        <p>{removedMessage}</p>
        <button type="button" onClick={onLeftRoom}>
          Voltar à página inicial
        </button>
      </section>
    );
  }

  const isHost = room?.hostId === playerId;

  return (
    <section className="panel-ornate">
      <h1>Lobby da Sala</h1>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {room ? (
        <>
          <RoomStatus
            players={room.players}
            visibility={room.visibility}
            code={room.code}
            hostId={room.hostId}
            isHost={isHost}
            onRemovePlayer={removePlayer}
          />
          {room.settings && (
            <RoomSettingsPanel
              settings={room.settings}
              playerCount={room.players.length}
              isHost={isHost}
              onSave={saveSettings}
            />
          )}
          {settingsError && <p style={{ color: 'red' }}>{settingsError}</p>}
          <button type="button" onClick={copyInviteLink}>
            {linkCopied ? 'Link copiado!' : 'Copiar link de convite'}
          </button>
          <button type="button" onClick={leaveRoom}>
            Sair da sala
          </button>
          {isHost && !room.started && (
            <div>
              <button type="button" onClick={startMatch}>
                Iniciar partida
              </button>
              {startError && <p style={{ color: 'red' }}>{startError}</p>}
            </div>
          )}
        </>
      ) : (
        <p>Carregando dados da sala...</p>
      )}
    </section>
  );
}

export default RoomLobbyPage;
