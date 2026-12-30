import MesaDaFase, { type ContextoDaMesa } from './MesaDaFase';
import type { Player } from '../../../../shared/game/types.js';

export function notaDePreparo(player: Player, descartando: boolean): string {
  if (player.isReady) return descartando ? 'trocou as cartas' : 'fechou a bolsa';
  return descartando ? 'escolhendo cartas' : 'enchendo a bolsa';
}

interface Props {
  mesa: ContextoDaMesa;
  aviso: string;
}

// Quem já fez a sua parte (ou é o Xerife) vê a mesa e quem ainda falta, no descarte e no carregamento.
function EsperaNaMesa({ mesa, aviso }: Props) {
  const match = mesa.room.currentMatch!;
  const descartando = match.phase === 'transaction';
  const souMercador = !match.sheriffIds.includes(mesa.viewerPlayerId);
  return (
    <MesaDaFase
      mesa={mesa}
      titulo={descartando ? 'Descarte' : 'Carregamento'}
      acoes={match.actions}
      legenda={aviso}
      nota={(player) => notaDePreparo(player, descartando)}
      mostrarReis={descartando || !souMercador}
      minhaBolsaNoCentro={!descartando && souMercador}
    />
  );
}

export default EsperaNaMesa;
