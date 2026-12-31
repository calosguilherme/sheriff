import { useCallback, useEffect, useRef, useState } from 'react';
import GameHeader, { type Aba } from '../components/GameHeader';
import PlayerRail from '../components/PlayerRail';
import VoteKickPanel from '../components/VoteKickPanel';
import ChatPanel from '../components/ChatPanel';
import DeclarationBoard from '../components/DeclarationBoard';
import HistoryPanel from '../components/HistoryPanel';
import Caderno from '../components/mesa/Caderno';
import QuadroDosReis from '../components/mesa/QuadroDosReis';
import RegrasDaMesa from '../components/mesa/RegrasDaMesa';
import Fiscalizacao from '../components/mesa/Fiscalizacao';
import MesaDeEntrada from '../components/mesa/MesaDeEntrada';
import PainelDaDeclaracao from '../components/mesa/PainelDaDeclaracao';
import type { ContextoDaMesa } from '../components/mesa/MesaDaFase';
import { chamar } from '../utils/api';
import { useMesa } from '../hooks/useMesa';
import { useConversa } from '../hooks/useConversa';
import { useRevelacoes } from '../hooks/useRevelacoes';
import MerchantPhasePage from './MerchantPhasePage';
import SheriffPhasePage from './SheriffPhasePage';
import GameSummaryPage from './GameSummaryPage';
import type { Player, Room } from '../../../shared/game/types.js';

interface Props {
  roomId: string;
  playerId: string;
  onReturnHome: () => void;
  onVoltarParaSala: () => void;
}

function GameBoardPage({ roomId, playerId, onReturnHome, onVoltarParaSala }: Props) {
  const [room, setRoom] = useState<Room | null>(null);
  // Última sala vista. Quando alguém pede revanche, a partida some do servidor, mas o placar fica aqui.
  const salaRef = useRef<Room | null>(null);
  const [mesaReaberta, setMesaReaberta] = useState(false);
  const [error, setError] = useState('');
  const [voteError, setVoteError] = useState('');
  const [aba, setAba] = useState<Aba | null>(null);
  const [trocando, setTrocando] = useState(false);
  const [barracaAberta, setBarracaAberta] = useState<string | undefined>();
  const fecharCaderno = useCallback(() => setAba(null), []);

  const loadRoom = useCallback(async () => {
    try {
      const response = await chamar(`/${roomId}`);
      if (!response.ok) {
        setError('Essa partida não existe mais no servidor.');
        return;
      }
      const sala: Room = await response.json();
      setError('');
      setMesaReaberta(!sala.currentMatch);
      if (!sala.currentMatch) {
        const vendoPlacar = salaRef.current?.currentMatch?.finished;
        if (!vendoPlacar && sala.players.some((item) => item.id === playerId)) onVoltarParaSala();
        if (vendoPlacar) return;
      }
      salaRef.current = sala;
      setRoom(sala);
    } catch {
      setError('Sem contato com a mesa. Tentando de novo.');
    }
  }, [roomId, playerId, onVoltarParaSala]);

  useEffect(() => {
    loadRoom();
    const interval = setInterval(loadRoom, 1500);
    return () => clearInterval(interval);
  }, [loadRoom]);

  const { presentes, baloes, reagir } = useMesa(roomId, loadRoom);
  const conversa = useConversa(room?.currentMatch?.chat, playerId, aba === 'chat');
  const revelacoes = useRevelacoes(room?.currentMatch?.actions, room?.currentMatch?.round);

  // Enquanto a bolsa é aberta, moedas e barracas ficam como estavam: mudar antes entregaria o resultado.
  const jogadoresNoPlacar = useRef<Player[]>([]);
  if (room && !room.currentMatch?.actions.some(revelacoes.pendente)) jogadoresNoPlacar.current = room.players;

  const advanceRound = async () => {
    const response = await chamar(`/${roomId}/end-round`, {});
    if (response.ok) {
      loadRoom();
    }
  };

  const startVote = async (targetPlayerId: string) => {
    setVoteError('');
    const response = await chamar(`/${roomId}/vote-kick/start`, { targetPlayerId });
    if (!response.ok) {
      const body = await response.json();
      setVoteError(body.error ?? 'Não foi possível iniciar a votação.');
      return;
    }
    loadRoom();
  };

  const castVote = async (vote: 'yes' | 'no') => {
    setVoteError('');
    const response = await chamar(`/${roomId}/vote-kick/cast`, { vote });
    if (!response.ok) {
      const body = await response.json();
      setVoteError(body.error ?? 'Não foi possível registrar seu voto.');
      return;
    }
    loadRoom();
  };

  if (!room || !room.currentMatch) return <MesaDeEntrada><p className="inicio__frase">{error || 'Arrumando a mesa...'}</p></MesaDeEntrada>;

  const match = room.currentMatch;
  const player = room.players.find((item) => item.id === playerId);
  if (!player) return <MesaDeEntrada><p className="inicio__frase">Você não está nesta partida.</p></MesaDeEntrada>;

  if (match.finished) {
    return (
      <GameSummaryPage
        key={match.id}
        roomId={roomId}
        players={room.players}
        actions={match.actions}
        mesaReaberta={mesaReaberta}
        onRevanche={player.isBot ? undefined : onVoltarParaSala}
        onReturnHome={onReturnHome}
      />
    );
  }

  if (player.isBot) {
    return (
      <MesaDeEntrada>
        <h1 className="inicio__titulo">Você foi expulso da partida</h1>
        <p className="inicio__frase">Um bot assumiu seu lugar e joga por você até o fim.</p>
      </MesaDeEntrada>
    );
  }

  const totalRounds = match.isSixPlayerVariant
    ? match.fiscalPairings?.length ?? 3
    : room.players.length * match.sheriffRotationsRequired;

  const mesa: ContextoDaMesa = {
    room,
    viewerPlayerId: playerId,
    presentes,
    baloes: [...conversa.baloes, ...baloes], onReagir: reagir,
    placar: jogadoresNoPlacar.current,
    onVerBarraca: (id) => {
      setBarracaAberta(id);
      setAba('barracas');
    },
  };
  const acoesVistas = match.actions.filter((acao) => !revelacoes.pendente(acao));
  const naFiscalizacao = match.phase === 'inspection' || match.phase === 'roundEnd';

  return (
    <div className="partida">
      {error && <p className="erro-mesa" role="alert">{error}</p>}
      <GameHeader
        round={match.round}
        totalRounds={totalRounds}
        phase={match.phase}
        phaseDeadline={match.phaseDeadline}
        aba={aba}
        naoLidas={conversa.naoLidas}
        onAba={(escolhida) => {
          setBarracaAberta(undefined);
          setAba((atual) => (atual === escolhida ? null : escolhida));
        }}
      />
      {(voteError || match.voteKick) && (
        <div className="partida__votacao">
          {voteError && <p className="erro-mesa" role="alert">{voteError}</p>}
          <VoteKickPanel players={room.players} playerId={playerId} voteKick={match.voteKick} onCastVote={castVote} />
        </div>
      )}
      <div className={`partida__corpo${aba ? ' partida__corpo--com-caderno' : ''}`}>
        <main className="partida__mesa">
          {naFiscalizacao ? (
            <Fiscalizacao
              mesa={mesa}
              revelacao={revelacoes.atual}
              acoes={acoesVistas}
              onRevelacaoFim={revelacoes.concluir}
              onAction={loadRoom}
              onAdvanceRound={advanceRound}
            />
          ) : match.phase === 'declaration' ? (
            <DeclarationBoard mesa={mesa}>
              {player.role === 'merchant' && !player.isReady && !player.declaration && (
                <PainelDaDeclaracao roomId={roomId} player={player} settings={room.settings} onAction={loadRoom} />
              )}
            </DeclarationBoard>
          ) : player.role === 'sheriff' ? (
            <SheriffPhasePage mesa={mesa} />
          ) : (
            // Cada fase começa sem nenhuma carta escolhida.
            <MerchantPhasePage key={trocando ? 'transaction' : match.phase} mesa={mesa} player={player} onAction={loadRoom} onTrocando={setTrocando} />
          )}
        </main>
        {aba && (
          <Caderno aba={aba} onFechar={fecharCaderno}>
            {aba === 'barracas' && (
              <>
                <PlayerRail
                  key={barracaAberta ?? 'todas'}
                  aberto={barracaAberta}
                  players={jogadoresNoPlacar.current}
                  viewerPlayerId={playerId}
                  sheriffIds={match.sheriffIds}
                  isSixPlayerVariant={match.isSixPlayerVariant}
                  canStartVote={!match.voteKick}
                  onStartVote={startVote}
                />
                <h3>Reis e Rainhas até agora</h3>
                <QuadroDosReis players={jogadoresNoPlacar.current} comReais={room.settings.royalGoodsEnabled} />
              </>
            )}
            {aba === 'historico' && <HistoryPanel actions={acoesVistas} viewerPlayerId={playerId} players={room.players} />}
            {aba === 'chat' && <ChatPanel roomId={roomId} messages={match.chat} players={room.players} onSent={loadRoom} />}
            {aba === 'regras' && <RegrasDaMesa key={match.phase} phase={match.phase} settings={room.settings} codigo={room.code} />}
          </Caderno>
        )}
      </div>
    </div>
  );
}

export default GameBoardPage;
