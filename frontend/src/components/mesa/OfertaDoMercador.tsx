import { useState } from 'react';
import MontarOferta, { comoSuborno, ofertaVazia, type Oferta } from './MontarOferta';
import type { Player, RoomSettings } from '../../../../shared/game/types.js';
import { enviar } from '../../utils/api';

interface Props {
  roomId: string;
  player: Player;
  // Botões que o Xerife deixou abertos ao largar a bolsa deste jogador.
  botoesLargados?: 1 | 2;
  settings: RoomSettings;
  sheriffNames: string[];
  onAction: () => void;
}

// Marca, nas cartas da barraca, as que já estão na oferta registrada (a barraca pode ter repetidas).
function indicesOfertados(player: Player): number[] {
  const restantes = [...(player.bribe?.goodIds ?? [])];
  return player.stall.flatMap((good, indice) => {
    const posicao = restantes.indexOf(good.id);
    if (posicao === -1) return [];
    restantes.splice(posicao, 1);
    return [indice];
  });
}

function OfertaDoMercador({ roomId, player, botoesLargados, settings, sheriffNames, onAction }: Props) {
  const [oferta, setOferta] = useState<Oferta>(() => ({
    ouro: player.bribe?.gold ?? 0,
    daBarraca: indicesOfertados(player),
    prometidos: player.bribe?.bagPromiseGoodIds ?? [],
  }));
  const [erro, setErro] = useState<string | null>(null);
  const [enviada, setEnviada] = useState(Boolean(player.bribe));

  const oferecer = async (nova: Oferta) => {
    const falha = await enviar(`/${roomId}/bribe`, { bribe: comoSuborno(nova, player) });
    setErro(falha);
    setEnviada(!falha);
    if (!falha) {
      setOferta(nova);
      onAction();
    }
  };

  const demanda = player.demand;
  const demandaPaga = demanda !== undefined && (player.bribe?.gold ?? 0) >= demanda;
  const vazia = ofertaVazia(oferta);

  return (
    <div className="painel-mesa">
      {botoesLargados && (
        <p className="painel-mesa__largada" role="status">
          {botoesLargados === 2 ? 'Sua bolsa está a um botão de abrir.' : 'Sua bolsa ficou com um botão aberto.'} Ainda dá tempo de oferecer.
        </p>
      )}
      {demanda !== undefined && !demandaPaga && (
        <div className="bilhete" role="status">
          <span>
            <strong>{sheriffNames.join(' e ')}</strong> {sheriffNames.length > 1 ? 'querem' : 'quer'} <strong>{demanda} moedas</strong> para não olhar.
          </span>
          <button type="button" className="botao-mesa botao-mesa--forte" onClick={() => oferecer({ ...oferta, ouro: demanda })}>
            Oferecer {demanda}
          </button>
        </div>
      )}
      <MontarOferta
        player={player}
        settings={settings}
        oferta={oferta}
        onMudar={(nova) => {
          setEnviada(false);
          setOferta(nova);
        }}
        acao={
          <button type="button" className="botao-mesa botao-mesa--forte" disabled={enviada || (vazia && !player.bribe)} onClick={() => oferecer(oferta)}>
            {enviada ? 'Oferta na mesa' : vazia && player.bribe ? 'Retirar a oferta' : 'Pôr a oferta na mesa'}
          </button>
        }
      />
      {erro && <p className="erro-mesa" role="alert">{erro}</p>}
    </div>
  );
}

export default OfertaDoMercador;
