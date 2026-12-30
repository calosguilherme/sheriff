import type { ReactNode } from 'react';
import Bolsa from './mesa/Bolsa';
import { COR_PADRAO, posicaoNaMesa } from './mesa/MesaDaFase';

const LUGARES = 6;

interface Props {
  players: { id: string; name: string; seeingScore?: boolean }[];
  viewerPlayerId: string;
  hostId: string;
  onRemovePlayer: (playerId: string) => void;
  children: ReactNode;
}

// A mesa antes da partida: seis lugares, quem já sentou e o convite no meio. As cores só são
// sorteadas no começo da partida, por isso todas as bolsas aqui são de pano cru.
function RoomStatus({ players, viewerPlayerId, hostId, onRemovePlayer, children }: Props) {
  return (
    <div className="mesa__tampo mesa__tampo--sala">
      <div className="mesa__tapete" />
      {Array.from({ length: LUGARES }, (_, indice) => {
        const player = players[indice];
        const { x, y } = posicaoNaMesa(indice, LUGARES);
        return (
          <div key={player?.id ?? `vago-${indice}`} className="lugar" style={{ left: `${50 + x}%`, top: `${50 + y}%` }}>
            {player ? (
              <>
                <span className="lugar__peca"><Bolsa cor={COR_PADRAO} /></span>
                <span className="lugar__nome" style={{ borderColor: COR_PADRAO }}>
                  {player.name}
                  {player.id === viewerPlayerId && <small> você</small>}
                </span>
                {player.seeingScore && <span className="lugar__nota">ainda no placar</span>}
                {player.id === hostId ? (
                  <span className="lugar__nota">dono da mesa</span>
                ) : (
                  viewerPlayerId === hostId && (
                    <button type="button" className="lugar__remover" onClick={() => onRemovePlayer(player.id)} aria-label={`Remover ${player.name} da mesa`}>
                      Remover
                    </button>
                  )
                )}
              </>
            ) : (
              <span className="lugar__vago">vago</span>
            )}
          </div>
        );
      })}
      <div className="sala__convite">{children}</div>
    </div>
  );
}

export default RoomStatus;
