import { useEffect, useState } from 'react';
import RoomStatus from '../components/RoomStatus';
import RoomSettingsPanel from '../components/RoomSettingsPanel';
import MesaDeEntrada from '../components/mesa/MesaDeEntrada';
import type { RoomSettings } from '../../../shared/game/types.js';
import { chamar, enviar, traduzirErro } from '../utils/api';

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
  players: { id: string; name: string; seeingScore?: boolean }[];
  hostId: string;
  started: boolean;
  settings: RoomSettings;
}

function RoomLobbyPage({ roomId, playerId, onMatchStarted, onLeftRoom }: Props) {
  const [room, setRoom] = useState<RoomShape | null>(null);
  const [erroDaSala, setErroDaSala] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  // Muda depois de cada ação minha, para buscar a sala na hora em vez de esperar os 2 s.
  const [acoesMinhas, setAcoesMinhas] = useState(0);
  const [removido, setRemovido] = useState(false);
  const [convite, setConvite] = useState<'pronto' | 'copiado' | 'manual'>('pronto');

  useEffect(() => {
    if (removido) return;
    let cancelled = false;

    const loadRoom = async () => {
      try {
        const response = await chamar(`/${roomId}`);
        if (cancelled) return;
        if (!response.ok) {
          setErroDaSala('Essa mesa não existe mais.');
          return;
        }
        const data: RoomShape = await response.json();
        if (cancelled) return;
        if (!data.players.some((player) => player.id === playerId)) {
          setRemovido(true);
          return;
        }
        setErroDaSala('');
        setRoom(data);
        if (data.started) onMatchStarted();
      } catch {
        if (!cancelled) setErroDaSala('Sem resposta do servidor. Tentando de novo.');
      }
    };

    loadRoom();
    const interval = setInterval(loadRoom, 2000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [roomId, playerId, onMatchStarted, removido, acoesMinhas]);

  const agir = async (caminho: string, corpo: Record<string, unknown>) => {
    setErro(await enviar(`/${roomId}/${caminho}`, corpo));
    setAcoesMinhas((quantas) => quantas + 1);
  };

  const startMatch = async () => {
    const validation = await chamar(`/${roomId}/validate-start`);
    if (!validation.ok) {
      setErro(traduzirErro((await validation.json()).error));
      return;
    }
    const falha = await enviar(`/${roomId}/start`, {});
    setErro(falha);
    if (!falha) onMatchStarted();
  };

  const leaveRoom = async () => {
    await enviar(`/${roomId}/leave`, {});
    onLeftRoom();
  };

  const link = `${window.location.origin}${window.location.pathname}?room=${roomId}`;
  // Fora de https o navegador não deixa copiar sozinho; nesse caso o link aparece para copiar à mão.
  const copyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setConvite('copiado');
      window.setTimeout(() => setConvite('pronto'), 2000);
    } catch {
      setConvite('manual');
    }
  };

  if (removido) {
    return (
      <MesaDeEntrada>
        <p className="inicio__frase">O dono da mesa tirou você deste jogo.</p>
        <button type="button" className="botao-mesa botao-mesa--abrir" onClick={onLeftRoom}>
          Voltar ao início
        </button>
      </MesaDeEntrada>
    );
  }

  if (!room) {
    return (
      <MesaDeEntrada>
        <p className="inicio__frase">{erroDaSala || 'Puxando a cadeira...'}</p>
        {erroDaSala && (
          <button type="button" className="botao-mesa" onClick={onLeftRoom}>
            Voltar ao início
          </button>
        )}
      </MesaDeEntrada>
    );
  }

  const isHost = room.hostId === playerId;
  const host = room.players.find((player) => player.id === room.hostId);

  return (
    <div className="sala">
      <h1>Mesa de {host?.name}</h1>
      <div className="sala__colunas">
        <RoomStatus
          players={room.players}
          viewerPlayerId={playerId}
          hostId={room.hostId}
          onRemovePlayer={(targetPlayerId) => agir('kick', { targetPlayerId })}
        >
          <button type="button" className="botao-mesa botao-mesa--forte" onClick={copyInviteLink}>
            {convite === 'copiado' ? 'Link copiado!' : 'Copiar convite'}
          </button>
          {convite === 'manual' && <input readOnly value={link} aria-label="Link do convite" onFocus={(event) => event.target.select()} />}
          {room.visibility === 'private' && room.code ? (
            <span>
              Código: <strong>{room.code}</strong>
            </span>
          ) : (
            <span>Mesa aberta, sem código</span>
          )}
        </RoomStatus>
        <RoomSettingsPanel
          settings={room.settings}
          playerCount={room.players.length}
          isHost={isHost}
          onSave={(settings) => agir('settings', { settings })}
        />
      </div>
      {(erro || erroDaSala) && <p className="erro-mesa" role="alert">{erro || erroDaSala}</p>}
      <div className="sala__acoes">
        {isHost ? (
          <button type="button" className="botao-mesa botao-mesa--abrir" onClick={startMatch}>
            Iniciar partida
          </button>
        ) : (
          <p>Esperando {host?.name} começar.</p>
        )}
        <button type="button" className="botao-mesa botao-mesa--texto" onClick={leaveRoom}>
          Sair da mesa
        </button>
      </div>
    </div>
  );
}

export default RoomLobbyPage;
