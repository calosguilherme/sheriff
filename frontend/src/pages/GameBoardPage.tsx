import { useCallback, useEffect, useState } from 'react';
import GameHeader from '../components/GameHeader';
import PhaseNavigator from '../components/PhaseNavigator';
import PlayerRail from '../components/PlayerRail';
import VoteKickPanel from '../components/VoteKickPanel';
import ChatPanel from '../components/ChatPanel';
import DeclarationBoard from '../components/DeclarationBoard';
import HistoryPanel from '../components/HistoryPanel';
import RoundEndPanel from '../components/RoundEndPanel';
import MerchantPhasePage from './MerchantPhasePage';
import SheriffPhasePage from './SheriffPhasePage';
import GameSummaryPage from './GameSummaryPage';
import type { Room } from '../../../shared/game/types.js';

interface Props {
  roomId: string;
  playerId: string;
  onReturnHome: () => void;
}

function GameBoardPage({ roomId, playerId, onReturnHome }: Props) {
  const [room, setRoom] = useState<Room | null>(null);
  const [error, setError] = useState('');
  const [voteError, setVoteError] = useState('');
  const [chatVisible, setChatVisible] = useState(true);

  const loadRoom = useCallback(async () => {
    const response = await fetch(`/api/rooms/${roomId}?playerId=${playerId}`);
    if (!response.ok) {
      setError('Não foi possível carregar a partida.');
      return;
    }
    setRoom(await response.json());
  }, [roomId, playerId]);

  useEffect(() => {
    loadRoom();
    const interval = setInterval(loadRoom, 1500);
    return () => clearInterval(interval);
  }, [loadRoom]);

  const advanceRound = async () => {
    const response = await fetch(`/api/rooms/${roomId}/end-round`, { method: 'POST' });
    if (response.ok) {
      loadRoom();
    }
  };

  const startVote = async (targetPlayerId: string) => {
    setVoteError('');
    const response = await fetch(`/api/rooms/${roomId}/vote-kick/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ initiatorId: playerId, targetPlayerId }),
    });
    if (!response.ok) {
      const body = await response.json();
      setVoteError(body.error ?? 'Não foi possível iniciar a votação.');
      return;
    }
    loadRoom();
  };

  const castVote = async (vote: 'yes' | 'no') => {
    setVoteError('');
    const response = await fetch(`/api/rooms/${roomId}/vote-kick/cast`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId, vote }),
    });
    if (!response.ok) {
      const body = await response.json();
      setVoteError(body.error ?? 'Não foi possível registrar seu voto.');
      return;
    }
    loadRoom();
  };

  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!room || !room.currentMatch) return <p>Carregando partida...</p>;

  const match = room.currentMatch;
  const player = room.players.find((item) => item.id === playerId);
  if (!player) return <p>Jogador não encontrado nesta partida.</p>;

  if (match.finished) {
    return (
      <>
        <GameSummaryPage roomId={roomId} players={room.players} />
        <button type="button" onClick={onReturnHome}>
          Voltar à página inicial
        </button>
      </>
    );
  }

  if (player.isBot) {
    return (
      <section className="panel-ornate">
        <h2>Você foi expulso da partida</h2>
        <p>Um bot assumiu sua posição e continuará jogando até o fim da partida.</p>
      </section>
    );
  }

  const sheriffs = room.players.filter((item) => match.sheriffIds.includes(item.id));
  const sheriffName = sheriffs.map((s) => `${s.name}${s.isBot ? ' (Bot)' : ''}`).join(' e ') || '—';
  const totalRounds = match.isSixPlayerVariant
    ? match.fiscalPairings?.length ?? 3
    : room.players.length * match.sheriffRotationsRequired;

  return (
    <div>
      <GameHeader
        roomLabel={room.code ?? roomId}
        round={match.round}
        totalRounds={totalRounds}
        settings={room.settings}
        chatVisible={chatVisible}
        onToggleChat={() => setChatVisible((visible) => !visible)}
      />
      <PhaseNavigator
        phase={match.phase}
        sheriffName={sheriffName}
        isSixPlayerVariant={match.isSixPlayerVariant}
        phaseDeadline={match.phaseDeadline}
      />
      <div className="game-columns" style={{ gridTemplateColumns: chatVisible ? '220px minmax(0, 1fr) 300px' : '220px minmax(0, 1fr)' }}>
        <div className="game-columns__rail">
          <PlayerRail
            players={room.players}
            viewerPlayerId={playerId}
            sheriffIds={match.sheriffIds}
            isSixPlayerVariant={match.isSixPlayerVariant}
            canStartVote={!match.voteKick}
            onStartVote={startVote}
          />
          <HistoryPanel actions={match.actions} viewerPlayerId={playerId} players={room.players} />
        </div>
        <div className="game-columns__stage">
          {(match.phase === 'declaration' || match.phase === 'inspection' || match.phase === 'roundEnd') && (
            <DeclarationBoard
              players={room.players}
              viewerPlayerId={playerId}
              sheriffIds={match.sheriffIds}
              isSixPlayerVariant={match.isSixPlayerVariant}
              round={match.round}
              actions={match.actions}
            />
          )}
          {match.phase === 'roundEnd' ? (
            <RoundEndPanel phaseDeadline={match.phaseDeadline} onAdvanceRound={advanceRound} />
          ) : player.role === 'sheriff' ? (
            <SheriffPhasePage roomId={roomId} playerId={playerId} match={match} players={room.players} onAction={loadRoom} />
          ) : (
            <MerchantPhasePage
              roomId={roomId}
              playerId={playerId}
              match={match}
              player={player}
              settings={room.settings}
              onAction={loadRoom}
            />
          )}
        </div>
        {chatVisible && (
          <div className="game-columns__sidebar">
            {voteError && <p style={{ color: 'red' }}>{voteError}</p>}
            <VoteKickPanel players={room.players} playerId={playerId} voteKick={match.voteKick} onCastVote={castVote} />
            <ChatPanel roomId={roomId} playerId={playerId} messages={match.chat} players={room.players} onSent={loadRoom} />
          </div>
        )}
      </div>
    </div>
  );
}

export default GameBoardPage;
