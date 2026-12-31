import { useEffect, useState } from 'react';
import Contador from './Contador';
import GoodIcon from '../goodIcons';
import type { FiscalStance, Player } from '../../../../shared/game/types.js';
import { findGoodById } from '../../../../shared/game/rules.ts';

interface Props {
  target: Player;
  openStuds: 0 | 1 | 2;
  // Há outra bolsa esperando: dá para largar esta como está e ameaçar a outra.
  temOutras: boolean;
  ownStance?: FiscalStance;
  partnerStance?: FiscalStance;
  partnerName?: string;
  onStuds: (openStuds: 0 | 1 | 2) => void;
  onDemand: (gold: number) => void;
  onDecide: (decision: 'inspect' | 'letPass', acceptBribe: boolean) => void;
}

const ROTULO_DO_BOTAO = ['Abrir o 1º botão', 'Abrir o 2º botão', 'Abrir de vez'];

// Os três botões ficam no mesmo lugar da tela. Esta pausa impede que cliques apressados abram a bolsa.
const PAUSA_ANTES_DE_ABRIR_MS = 700;

const escolha = (stance: FiscalStance) =>
  stance.decision === 'inspect' ? 'abrir' : stance.acceptBribe ? 'aceitar o suborno' : 'deixar passar';

function Itens({ goodIds }: { goodIds: string[] }) {
  return (
    <>
      {goodIds.map((goodId, indice) => {
        const good = findGoodById(goodId);
        return good ? (
          <span key={`${goodId}-${indice}`} className={`item-mesa item-mesa--${good.type}`}>
            <GoodIcon goodId={goodId} style={{ width: '1.3rem', height: '1.3rem' }} />
            {good.name}
          </span>
        ) : null;
      })}
    </>
  );
}

function PainelDoXerife({ target, openStuds, temOutras, ownStance, partnerStance, partnerName, onStuds, onDemand, onDecide }: Props) {
  const [pedido, setPedido] = useState(Math.min(5, Math.max(1, target.coins)));
  const [podeAbrir, setPodeAbrir] = useState(false);
  useEffect(() => {
    setPodeAbrir(false);
    if (openStuds !== 2) return;
    const id = window.setTimeout(() => setPodeAbrir(true), PAUSA_ANTES_DE_ABRIR_MS);
    return () => window.clearTimeout(id);
  }, [openStuds]);
  const { gold = 0, goodIds = [], bagPromiseGoodIds = [] } = target.bribe ?? {};
  const temOferta = gold > 0 || goodIds.length > 0 || bagPromiseGoodIds.length > 0;

  return (
    <div className="painel-mesa">
      {(ownStance || partnerStance) && (
        <p className="painel-mesa__aviso" role="status">
          {ownStance && `Você escolheu ${escolha(ownStance)}. `}
          {partnerStance ? `${partnerName} escolheu ${escolha(partnerStance)}.` : `Falta ${partnerName} escolher.`}
        </p>
      )}
      <div className="painel-mesa__linha painel-mesa__linha--itens">
        <span className="painel-mesa__rotulo">Oferta de {target.name}</span>
        {gold > 0 && <span className="moedas">{gold} moedas</span>}
        <Itens goodIds={goodIds} />
        {bagPromiseGoodIds.length > 0 && <em>promete da bolsa, sem prova:</em>}
        <Itens goodIds={bagPromiseGoodIds} />
        {!temOferta && <em>nada ainda</em>}
      </div>
      <div className="painel-mesa__linha">
        <button type="button" className="botao-mesa botao-mesa--abrir" disabled={openStuds === 2 && !podeAbrir} onClick={() => (openStuds === 2 ? onDecide('inspect', false) : onStuds((openStuds + 1) as 1 | 2))}>
          {ROTULO_DO_BOTAO[openStuds]}
        </button>
        {openStuds > 0 && (
          <button type="button" className="botao-mesa" onClick={() => onStuds(0)}>
            Fechar os botões
          </button>
        )}
        <button type="button" className="botao-mesa" onClick={() => onDecide('letPass', false)}>
          Deixar passar
        </button>
        {temOferta && (
          <button type="button" className="botao-mesa botao-mesa--forte" onClick={() => onDecide('letPass', true)}>
            Aceitar o suborno
          </button>
        )}
      </div>
      {target.coins > 0 && (
        <div className="painel-mesa__linha">
          <Contador rotulo="Moedas a pedir" valor={pedido} minimo={1} maximo={target.coins} onMudar={setPedido} />
          <button type="button" className="botao-mesa" disabled={target.demand === pedido} onClick={() => onDemand(pedido)}>
            {target.demand === pedido ? `Você pediu ${pedido}` : `Pedir ${pedido} moedas`}
          </button>
        </div>
      )}
      <p className="painel-mesa__regra">
        {openStuds === 2 ? 'O próximo botão abre a bolsa. Não tem volta.' : 'Todos veem cada botão que você abre. Só o terceiro abre a bolsa.'}
        {temOutras && <strong> {openStuds === 0 ? 'Ou pegue outra bolsa.' : 'Ou pegue outra bolsa: esta fica desabotoada.'}</strong>}
      </p>
    </div>
  );
}

export default PainelDoXerife;
