import type { ReactNode } from 'react';
import MesaDaFase, { declaracaoDe, type ContextoDaMesa } from './mesa/MesaDaFase';

const EM_LISTA = new Intl.ListFormat('pt-BR');

interface Props {
  mesa: ContextoDaMesa;
  children?: ReactNode;
}

function DeclarationBoard({ mesa, children }: Props) {
  const { room, viewerPlayerId } = mesa;
  const match = room.currentMatch!;
  const faltam = room.players.filter((player) => !match.sheriffIds.includes(player.id) && !player.declaration);
  const faltoEu = faltam.some((player) => player.id === viewerPlayerId);

  return (
    <MesaDaFase
      mesa={mesa}
      titulo="Declarações"
      acoes={match.actions}
      legenda={faltoEu ? `${match.isSixPlayerVariant ? 'Os Fiscais querem' : 'O Xerife quer'} saber o que tem na sua bolsa.` : `${faltam.length > 1 ? 'Faltam' : 'Falta'} ${EM_LISTA.format(faltam.map((player) => player.name))} declarar.`}
      nota={(player) => {
        if (!player.declaration) return 'pensando';
        return player.bribe?.gold ? `${declaracaoDe(player)}, oferece ${player.bribe.gold}` : declaracaoDe(player);
      }}
      mostrarReis
      comFalas
    >
      {children}
    </MesaDaFase>
  );
}

export default DeclarationBoard;
