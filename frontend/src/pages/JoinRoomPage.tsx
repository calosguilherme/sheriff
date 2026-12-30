import { useEffect, useState } from 'react';
import MesaDeEntrada from '../components/mesa/MesaDeEntrada';
import type { RoomSummary } from '../../../shared/game/types.js';
import { lembrarNome, nomeLembrado, type Session } from '../session';
import { chamar, sentar } from '../utils/api';

interface Props {
  initialRoomId?: string;
  onJoined: (lugar: Session) => void;
  onCancel: () => void;
}

function JoinRoomPage({ initialRoomId, onJoined, onCancel }: Props) {
  const [roomId, setRoomId] = useState(initialRoomId ?? '');
  const [playerName, setPlayerName] = useState(nomeLembrado);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [convite, setConvite] = useState<RoomSummary | null>(null);

  // Quem chega pelo link vê de quem é a mesa em vez do número da sala.
  useEffect(() => {
    if (!initialRoomId) return;
    let ativo = true;
    chamar(`/${initialRoomId}`)
      .then((resposta) => (resposta.ok ? resposta.json() : null))
      .then((sala: RoomSummary | null) => {
        if (!ativo) return;
        if (sala) setConvite(sala);
        else setError('Essa mesa não existe mais.');
      })
      .catch(() => ativo && setError('Sem resposta do servidor. Confira sua conexão.'));
    return () => {
      ativo = false;
    };
  }, [initialRoomId]);

  const joinRoom = async () => {
    const name = playerName.trim();
    const lugar = await sentar(roomId.trim(), name, code.trim() || undefined);
    if (typeof lugar === 'string') {
      setError(lugar);
      return;
    }
    lembrarNome(name);
    onJoined(lugar);
  };

  const dono = convite?.players.find((player) => player.id === convite.hostId)?.name;

  return (
    <MesaDeEntrada>
      <h1 className="inicio__titulo">{dono ? `${dono} guardou um lugar` : 'Sentar numa mesa'}</h1>
      {convite && <p className="inicio__frase">{convite.players.length} de 6 já estão sentados.</p>}
      <label className="campo">
        <span>Seu nome</span>
        <input value={playerName} maxLength={16} autoComplete="nickname" onChange={(event) => setPlayerName(event.target.value)} />
      </label>
      {!convite && (
        <label className="campo">
          <span>Número da mesa</span>
          <input value={roomId} onChange={(event) => setRoomId(event.target.value)} />
        </label>
      )}
      {convite?.visibility !== 'public' && (
        <label className="campo">
          <span>Código, se a mesa tiver um</span>
          <input value={code} onChange={(event) => setCode(event.target.value)} />
        </label>
      )}
      {error && <p className="erro-mesa" role="alert">{error}</p>}
      <button type="button" className="botao-mesa botao-mesa--abrir inicio__abrir" onClick={joinRoom} disabled={!roomId.trim() || !playerName.trim()}>
        Sentar
      </button>
      <button type="button" className="botao-mesa botao-mesa--texto" onClick={onCancel}>
        Voltar
      </button>
    </MesaDeEntrada>
  );
}

export default JoinRoomPage;
