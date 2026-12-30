import { useState } from 'react';
import CardPlacementBoard from '../components/CardPlacementBoard';
import EsperaNaMesa, { notaDePreparo } from '../components/mesa/EsperaNaMesa';
import type { ContextoDaMesa } from '../components/mesa/MesaDaFase';
import type { Player } from '../../../shared/game/types.js';
import { tocar } from '../som';
import { enviar } from '../utils/api';

interface Props {
  mesa: ContextoDaMesa;
  player: Player;
  onAction: () => void;
}

const MAX_CARTAS = 5;

function MerchantPhasePage({ mesa, player, onAction }: Props) {
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const { room } = mesa;
  const match = room.currentMatch!;
  const descartando = match.phase === 'transaction';
  const quantas = selectedIndices.length;

  const confirmar = async () => {
    const goodIds = selectedIndices.map((index) => player.hand[index].id);
    const falha = descartando
      ? await enviar(`/${room.id}/transaction`, { discardGoodIds: goodIds })
      : await enviar(`/${room.id}/bag`, { goodIds });
    setErro(falha);
    if (falha) return;
    if (!descartando) tocar('fechar');
    setSelectedIndices([]);
    onAction();
  };

  if (player.isReady) {
    return <EsperaNaMesa mesa={mesa} aviso={descartando ? 'Você trocou suas cartas. Esperando os outros mercadores.' : 'Sua bolsa está fechada. Esperando os outros mercadores.'} />;
  }

  return (
    <CardPlacementBoard
      mesa={mesa}
      titulo={descartando ? 'Trocar cartas' : 'Encher a bolsa'}
      regra={
        descartando
          ? `O que for para o fogo vai embora, e você compra outras. Até ${MAX_CARTAS}, ou nenhuma.`
          : `O que entrar na bolsa você leva ao Xerife. De 1 a ${MAX_CARTAS}; ele não vê quais.`
      }
      nota={(outro) => notaDePreparo(outro, descartando)}
      hand={player.hand}
      placedIndices={selectedIndices}
      onPlacedIndicesChange={setSelectedIndices}
      destination={descartando ? 'trash' : 'bag'}
      maxCount={MAX_CARTAS}
      zoneColor={descartando ? undefined : player.color}
      revealOnHover={!descartando}
      acao={
        <>
          <button type="button" className="botao-mesa botao-mesa--abrir" disabled={!descartando && quantas < 1} onClick={confirmar}>
            {descartando ? (quantas === 0 ? 'Ficar com todas' : `Trocar ${quantas}`) : `Fechar bolsa com ${quantas}`}
          </button>
          {erro && <p className="erro-mesa" role="alert">{erro}</p>}
        </>
      }
    />
  );
}

export default MerchantPhasePage;
