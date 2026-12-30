import { useState } from 'react';
import MontarOferta, { comoSuborno, OFERTA_VAZIA, ofertaVazia, type Oferta } from './MontarOferta';
import GoodIcon from '../goodIcons';
import type { Player, RoomSettings } from '../../../../shared/game/types.js';
import { legalGoods } from '../../../../shared/game/rules.ts';
import { tocar } from '../../som';
import { enviar } from '../../utils/api';
import { quantos } from '../../utils/quantidade';

interface Props {
  roomId: string;
  player: Player;
  settings: RoomSettings;
  onAction: () => void;
}

function PainelDaDeclaracao({ roomId, player, settings, onAction }: Props) {
  const [declaredGoodId, setDeclaredGoodId] = useState(legalGoods[0].id);
  const [subornoAberto, setSubornoAberto] = useState(false);
  const [oferta, setOferta] = useState<Oferta>(OFERTA_VAZIA);
  const [erro, setErro] = useState<string | null>(null);
  const quantidade = player.bag.length;

  const declarar = async () => {
    const falha = await enviar(`/${roomId}/declaration`, {
      declaration: { quantity: quantidade, declaredGoodId },
      bribe: ofertaVazia(oferta) ? undefined : comoSuborno(oferta, player),
    });
    setErro(falha);
    if (falha) return;
    tocar('balao');
    onAction();
  };

  const alternarSuborno = () => {
    setSubornoAberto((aberto) => !aberto);
    setOferta(OFERTA_VAZIA);
  };
  const botaoDoSuborno = (
    <button type="button" className="botao-mesa botao-mesa--texto painel-mesa__suborno" aria-expanded={subornoAberto} onClick={alternarSuborno}>
      {subornoAberto ? 'Sem suborno' : 'Antecipar suborno'}
    </button>
  );

  return (
    <div className="painel-mesa">
      <p className="painel-mesa__regra">
        A quantidade é sempre verdadeira: {quantidade} {quantidade === 1 ? 'carta' : 'cartas'}. O tipo pode ser mentira.
      </p>
      <div className="painel-mesa__linha" role="group" aria-label="Mercadoria declarada">
        {legalGoods.map((good) => (
          <button key={good.id} type="button" className="declarar__tipo" aria-pressed={declaredGoodId === good.id} onClick={() => setDeclaredGoodId(good.id)}>
            <GoodIcon goodId={good.id} />
            {good.name}
          </button>
        ))}
        <button type="button" className="botao-mesa botao-mesa--abrir declarar__botao" onClick={declarar}>
          {`Declarar "${quantos(quantidade, declaredGoodId)}"`}
        </button>
      </div>
      {subornoAberto ? <MontarOferta player={player} settings={settings} oferta={oferta} onMudar={setOferta} acao={botaoDoSuborno} /> : botaoDoSuborno}
      {erro && <p className="erro-mesa" role="alert">{erro}</p>}
    </div>
  );
}

export default PainelDaDeclaracao;
