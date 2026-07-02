import { useEffect, useState } from 'react';
import RoomCreatePage from './pages/RoomCreatePage';
import RoomLobbyPage from './pages/RoomLobbyPage';
import JoinRoomPage from './pages/JoinRoomPage';
import GameBoardPage from './pages/GameBoardPage';
import RoomList from './components/RoomList';
import type { Room } from '../../shared/game/types.js';
import { clearSession, loadSession, saveSession, type Session } from './session';

type Screen = 'home' | 'join' | 'lobby' | 'match';

interface ReconnectCandidate extends Session {
  started: boolean;
}

function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [roomId, setRoomId] = useState<string | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [publicRooms, setPublicRooms] = useState<Room[]>([]);
  const [joinRoomId, setJoinRoomId] = useState<string | undefined>(undefined);
  const [reconnectCandidate, setReconnectCandidate] = useState<ReconnectCandidate | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const linkedRoomId = params.get('room');
    if (linkedRoomId) {
      setJoinRoomId(linkedRoomId);
      setScreen('join');
      return;
    }

    const session = loadSession();
    if (!session) return;

    const checkSession = async () => {
      const response = await fetch(`/api/rooms/${session.roomId}`);
      if (!response.ok) {
        clearSession();
        return;
      }
      const room: Room = await response.json();
      const player = room.players.find((item) => item.id === session.playerId);
      if (!player) {
        clearSession();
        return;
      }
      setReconnectCandidate({ ...session, started: room.started });
    };
    checkSession();
  }, []);

  useEffect(() => {
    if (screen !== 'home') return;
    const loadRooms = async () => {
      const response = await fetch('/api/rooms');
      if (response.ok) {
        setPublicRooms(await response.json());
      }
    };
    loadRooms();
    const interval = setInterval(loadRooms, 3000);
    return () => clearInterval(interval);
  }, [screen]);

  const enterRoom = (enteredRoomId: string, enteredPlayerId: string, targetScreen: 'lobby' | 'match') => {
    setRoomId(enteredRoomId);
    setPlayerId(enteredPlayerId);
    setScreen(targetScreen);
    saveSession({ roomId: enteredRoomId, playerId: enteredPlayerId });
  };

  const handleRoomCreated = (createdRoomId: string, hostId: string) => enterRoom(createdRoomId, hostId, 'lobby');
  const handleJoined = (joinedRoomId: string, joinedPlayerId: string) => enterRoom(joinedRoomId, joinedPlayerId, 'lobby');

  const returnHome = () => {
    clearSession();
    setRoomId(null);
    setPlayerId(null);
    setScreen('home');
  };

  const acceptReconnect = () => {
    if (!reconnectCandidate) return;
    enterRoom(reconnectCandidate.roomId, reconnectCandidate.playerId, reconnectCandidate.started ? 'match' : 'lobby');
    setReconnectCandidate(null);
  };

  const declineReconnect = () => {
    clearSession();
    setReconnectCandidate(null);
  };

  const containerMaxWidth = screen === 'match' ? '1800px' : '900px';
  const containerPadding = screen === 'match' ? '0.5rem 0.75rem' : '1rem';

  return (
    <main style={{ maxWidth: containerMaxWidth, margin: '0 auto', padding: containerPadding }}>
      <h1 style={{ textAlign: 'center' }}>Sheriff of Nottingham Online</h1>

      {reconnectCandidate && (
        <section className="panel-ornate">
          <h2>Retomar sessão?</h2>
          <p>Você estava em uma sala ou partida em andamento. Deseja retornar?</p>
          <button type="button" onClick={acceptReconnect}>
            Retornar
          </button>
          <button type="button" onClick={declineReconnect}>
            Descartar
          </button>
        </section>
      )}

      {!reconnectCandidate && screen === 'home' && (
        <>
          <RoomCreatePage onRoomCreated={handleRoomCreated} />
          <button type="button" onClick={() => { setJoinRoomId(undefined); setScreen('join'); }}>
            Entrar em uma sala existente
          </button>
          <RoomList
            rooms={publicRooms}
            onJoinRoom={(id) => { setJoinRoomId(id); setScreen('join'); }}
          />
        </>
      )}

      {!reconnectCandidate && screen === 'join' && (
        <JoinRoomPage
          initialRoomId={joinRoomId}
          onJoined={handleJoined}
          onCancel={() => setScreen('home')}
        />
      )}

      {!reconnectCandidate && screen === 'lobby' && roomId && playerId && (
        <RoomLobbyPage
          roomId={roomId}
          playerId={playerId}
          onMatchStarted={() => setScreen('match')}
          onLeftRoom={returnHome}
        />
      )}

      {!reconnectCandidate && screen === 'match' && roomId && playerId && (
        <GameBoardPage roomId={roomId} playerId={playerId} onReturnHome={returnHome} />
      )}
    </main>
  );
}

export default App;
