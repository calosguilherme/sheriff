import { useEffect, useState } from 'react';
import CardPlacementBoard from '../components/CardPlacementBoard';
import EsperaNaMesa, { notaDePreparo } from '../components/mesa/EsperaNaMesa';
import type { ContextoDaMesa } from '../components/mesa/MesaDaFase';
import type { Good, Player } from '../../../shared/game/types.js';
import { tocar } from '../som';
import { enviar } from '../utils/api';

interface Props {
  mesa: ContextoDaMesa;
  player: Player;
  onAction: () => void;
  // Enquanto as cartas queimam, a mesa espera nesta tela, mesmo que a fase já tenha virado.
  onTrocando: (trocando: boolean) => void;
}

const MAX_CARTAS = 5;
const CHEGADA_MS = 1500;

function MerchantPhasePage({ mesa, player, onAction, onTrocando }: Props) {
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  // A mão como estava quando as cartas foram para o fogo.
  const [maoNaTroca, setMaoNaTroca] = useState<Good[] | null>(null);
  const [queimou, setQueimou] = useState(false);
  const { room } = mesa;
  const match = room.currentMatch!;
  const descartando = match.phase === 'transaction' || maoNaTroca !== null;
  const quantas = selectedIndices.length;
  // As cartas novas só entram em cena depois do fogo, e só quando o servidor já as entregou.
  const entregues = player.isReady || match.phase !== 'transaction';
  const chegando = maoNaTroca !== null && queimou && entregues;

  useEffect(() => () => onTrocando(false), [onTrocando]);

  useEffect(() => {
    if (!chegando) return undefined;
    tocar('carta');
    const id = window.setTimeout(() => {
      setMaoNaTroca(null);
      setSelectedIndices([]);
      onTrocando(false);
    }, CHEGADA_MS);
    return () => window.clearTimeout(id);
  }, [chegando, onTrocando]);

  const confirmar = async () => {
    const goodIds = selectedIndices.map((index) => player.hand[index].id);
    const comFogo = descartando && goodIds.length > 0;
    if (comFogo) {
      setQueimou(false);
      setMaoNaTroca(player.hand);
      onTrocando(true);
    }
    const falha = descartando
      ? await enviar(`/${room.id}/transaction`, { discardGoodIds: goodIds })
      : await enviar(`/${room.id}/bag`, { goodIds });
    setErro(falha);
    if (falha) {
      if (comFogo) {
        setMaoNaTroca(null);
        onTrocando(false);
      }
      return;
    }
    if (!descartando) tocar('fechar');
    if (!comFogo) setSelectedIndices([]);
    onAction();
  };

  if (player.isReady && !maoNaTroca) {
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
      nota={(outro) => (maoNaTroca && match.phase !== 'transaction' ? 'trocou as cartas' : notaDePreparo(outro, descartando))}
      hand={chegando || !maoNaTroca ? player.hand : maoNaTroca}
      placedIndices={chegando ? [] : selectedIndices}
      troca={chegando ? 'chegando' : maoNaTroca ? 'queimando' : undefined}
      novas={chegando ? player.hand.length - (maoNaTroca.length - quantas) : 0}
      onQueimou={() => setQueimou(true)}
      onPlacedIndicesChange={setSelectedIndices}
      destination={descartando ? 'trash' : 'bag'}
      maxCount={MAX_CARTAS}
      zoneColor={descartando ? undefined : player.color}
      revealOnHover={!descartando}
      acao={
        <>
          <button type="button" className="botao-mesa botao-mesa--abrir" disabled={maoNaTroca !== null || (!descartando && quantas < 1)} onClick={confirmar}>
            {descartando ? (quantas === 0 ? 'Ficar com todas' : `Trocar ${quantas}`) : `Fechar bolsa com ${quantas}`}
          </button>
          {erro && <p className="erro-mesa" role="alert">{erro}</p>}
        </>
      }
    />
  );
}

export default MerchantPhasePage;
