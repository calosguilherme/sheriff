import { useCallback, useEffect, useState } from 'react';
import InicioPage from './pages/InicioPage';
import MesaDeEntrada from './components/mesa/MesaDeEntrada';
import RoomLobbyPage from './pages/RoomLobbyPage';
import JoinRoomPage from './pages/JoinRoomPage';
import GameBoardPage from './pages/GameBoardPage';
import type { RoomSummary } from '../../shared/game/types.js';
import { chamar, usarChave } from './utils/api';
import { clearSession, loadSession, saveSession, type Session } from './session';

type Screen = 'home' | 'join' | 'lobby' | 'match';

interface ReconnectCandidate extends Session {
  started: boolean;
}

function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [roomId, setRoomId] = useState<string | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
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
      const response = await chamar(`/${session.roomId}`);
      if (!response.ok) {
        clearSession();
        return;
      }
      const room: RoomSummary = await response.json();
      const player = room.players.find((item) => item.id === session.playerId);
      if (!player) {
        clearSession();
        return;
      }
      setReconnectCandidate({ ...session, started: room.started });
    };
    checkSession();
  }, []);

  const enterRoom = ({ roomId: enteredRoomId, playerId: enteredPlayerId, chave }: Session, targetScreen: 'lobby' | 'match') => {
    usarChave(chave);
    setRoomId(enteredRoomId);
    setPlayerId(enteredPlayerId);
    setScreen(targetScreen);
    saveSession({ roomId: enteredRoomId, playerId: enteredPlayerId, chave });
  };

  const handleJoined = (lugar: Session) => enterRoom(lugar, 'lobby');

  const voltarParaSala = useCallback(() => setScreen('lobby'), []);

  const returnHome = () => {
    clearSession();
    usarChave(undefined);
    setRoomId(null);
    setPlayerId(null);
    setScreen('home');
  };

  const acceptReconnect = () => {
    if (!reconnectCandidate) return;
    enterRoom(reconnectCandidate, reconnectCandidate.started ? 'match' : 'lobby');
    setReconnectCandidate(null);
  };

  const declineReconnect = () => {
    clearSession();
    setReconnectCandidate(null);
  };

  if (reconnectCandidate) {
    return (
      <MesaDeEntrada>
        <h1 className="inicio__titulo">Seu lugar está guardado</h1>
        <p className="inicio__frase">Você saiu no meio {reconnectCandidate.started ? 'de uma partida' : 'da espera'}. Quer voltar?</p>
        <button type="button" className="botao-mesa botao-mesa--abrir" onClick={acceptReconnect}>
          Retornar
        </button>
        <button type="button" className="botao-mesa botao-mesa--texto" onClick={declineReconnect}>
          Deixar para lá
        </button>
      </MesaDeEntrada>
    );
  }

  if (screen === 'join') {
    return <JoinRoomPage initialRoomId={joinRoomId} onJoined={handleJoined} onCancel={() => setScreen('home')} />;
  }

  if (screen === 'lobby' && roomId && playerId) {
    return <RoomLobbyPage roomId={roomId} playerId={playerId} onMatchStarted={() => setScreen('match')} onLeftRoom={returnHome} />;
  }

  if (screen === 'match' && roomId && playerId) {
    return <GameBoardPage roomId={roomId} playerId={playerId} onReturnHome={returnHome} onVoltarParaSala={voltarParaSala} />;
  }

  return <InicioPage onEntrar={handleJoined} onTenhoCodigo={() => { setJoinRoomId(undefined); setScreen('join'); }} />;
}

export default App;
