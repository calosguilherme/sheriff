import type { ReactNode } from 'react';
import Contador from './Contador';
import GoodIcon from '../goodIcons';
import type { Bribe, Player, RoomSettings } from '../../../../shared/game/types.js';
import { allGoods, allGoodsIncludingRoyal } from '../../../../shared/game/rules.ts';

export interface Oferta {
  ouro: number;
  // Posições na barraca, que pode ter cartas repetidas.
  daBarraca: number[];
  prometidos: string[];
}

export const OFERTA_VAZIA: Oferta = { ouro: 0, daBarraca: [], prometidos: [] };

export const ofertaVazia = ({ ouro, daBarraca, prometidos }: Oferta) => ouro === 0 && daBarraca.length === 0 && prometidos.length === 0;

export function comoSuborno(oferta: Oferta, player: Player): Bribe {
  return {
    gold: oferta.ouro,
    goodIds: oferta.daBarraca.length > 0 ? oferta.daBarraca.map((indice) => player.stall[indice].id) : undefined,
    bagPromiseGoodIds: oferta.prometidos.length > 0 ? oferta.prometidos : undefined,
  };
}

interface Props {
  player: Player;
  settings: RoomSettings;
  oferta: Oferta;
  onMudar: (oferta: Oferta) => void;
  // Botão que fica ao lado das moedas.
  acao?: ReactNode;
}

const alternar = <T,>(lista: T[], item: T) => (lista.includes(item) ? lista.filter((i) => i !== item) : [...lista, item]);

function MontarOferta({ player, settings, oferta, onMudar, acao }: Props) {
  const catalogo = settings.royalGoodsEnabled ? allGoodsIncludingRoyal : allGoods;
  return (
    <>
      <div className="painel-mesa__linha">
        <Contador rotulo="Moedas do suborno" valor={oferta.ouro} maximo={player.coins} onMudar={(ouro) => onMudar({ ...oferta, ouro })} />
        {acao}
      </div>
      <div className="painel-mesa__linha painel-mesa__linha--itens">
        <span className="painel-mesa__rotulo">Prometer da bolsa <em>(pode ser blefe)</em></span>
        {catalogo.map((good) => (
          <button
            key={good.id}
            type="button"
            className={`item-mesa item-mesa--${good.type}`}
            aria-pressed={oferta.prometidos.includes(good.id)}
            onClick={() => onMudar({ ...oferta, prometidos: alternar(oferta.prometidos, good.id) })}
          >
            <GoodIcon goodId={good.id} style={{ width: '1.3rem', height: '1.3rem' }} />
            {good.name}
          </button>
        ))}
      </div>
      {player.stall.length > 0 && (
        <div className="painel-mesa__linha painel-mesa__linha--itens">
          <span className="painel-mesa__rotulo">Dar da barraca</span>
          {player.stall.map((good, indice) => (
            <button
              key={`${good.id}-${indice}`}
              type="button"
              className={`item-mesa item-mesa--${good.type}`}
              aria-pressed={oferta.daBarraca.includes(indice)}
              onClick={() => onMudar({ ...oferta, daBarraca: alternar(oferta.daBarraca, indice) })}
            >
              <GoodIcon goodId={good.id} style={{ width: '1.3rem', height: '1.3rem' }} />
              {good.name}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

export default MontarOferta;
