import { useEffect, useState } from 'react';
import GoodCard from '../GoodCard';
import CardBack from '../CardBack';
import type { Good, InspectionActionPayload, MatchAction, Player } from '../../../../shared/game/types.js';
import illegalFrame from '../../assets/cards/carta-ilegal.webp';
import { nameOf } from '../../utils/playerDisplay';
import { tocar } from '../../som';

const CARTA_MS = 480;
const CARIMBO_MS = 450;
const LEITURA_MS = 2600;
const PASSOU_MS = 1700;

interface Props {
  acao: MatchAction;
  players: Player[];
  viewerPlayerId: string;
  onFim: () => void;
}

// Contrabando alheio aparece sem o nome, como o resto do jogo já faz ("Ilícitos").
function CartaIlicita() {
  return (
    <div className="good-card good-card--small carta-ilicita" style={{ backgroundImage: `url(${illegalFrame})` }}>
      <div className="good-card__illustration-wrap">
        <span className="carta-ilicita__marca">?</span>
        <strong className="good-card__name">Ilícito</strong>
      </div>
    </div>
  );
}

// O que foi declarado sai primeiro; o que era mentira fica para o fim.
function cartasEmOrdem(payload: InspectionActionPayload): Good[] {
  return [...payload.toStall, ...payload.confiscated];
}

function Revelacao({ acao, players, viewerPlayerId, onFim }: Props) {
  const payload = acao.payload as unknown as InspectionActionPayload;
  const aberta = acao.type === 'inspect';
  const cartas = aberta ? cartasEmOrdem(payload) : [];
  const [viradas, setViradas] = useState(0);
  const [carimbada, setCarimbada] = useState(false);
  const total = cartas.length;

  useEffect(() => {
    const tempos: number[] = [];
    const depois = (ms: number, fazer: () => void) => tempos.push(window.setTimeout(fazer, ms));

    if (!aberta) {
      tocar(payload.bribeAccepted ? 'moeda' : 'pano', payload.bribeSettlement?.gold);
      depois(PASSOU_MS, onFim);
    } else {
      tocar('botao', 3);
      for (let i = 1; i <= total; i += 1) {
        depois(300 + i * CARTA_MS, () => {
          setViradas(i);
          tocar('carta');
        });
      }
      const fimDasCartas = 300 + total * CARTA_MS + CARIMBO_MS;
      depois(fimDasCartas, () => {
        setCarimbada(true);
        tocar(payload.honest ? 'verdade' : 'mentira');
      });
      depois(fimDasCartas + 700, () => tocar('moeda', payload.sheriffPaysToMerchant || payload.merchantPaysToSheriff));
      depois(fimDasCartas + LEITURA_MS, onFim);
    }
    return () => tempos.forEach((id) => window.clearTimeout(id));
    // A ação é imutável e o componente é remontado (key) a cada bolsa.
  }, []);

  const mercador = nameOf(players, acao.playerId);
  const fiscais = payload.inspectorIds.map((id) => nameOf(players, id)).join(' e ');

  if (!aberta) {
    return (
      <div className="revelacao revelacao--fechada" role="status">
        <strong>{mercador} passou com a bolsa fechada</strong>
        <span>{payload.bribeAccepted ? 'O suborno mudou de mão. O que havia dentro, ninguém viu.' : 'O que havia dentro, ninguém viu.'}</span>
      </div>
    );
  }

  return (
    <div className="revelacao">
      <div className="revelacao__cartas">
        {cartas.map((carta, indice) => {
          const virada = indice < viradas;
          const oculta = carta.type === 'illegal' && acao.playerId !== viewerPlayerId;
          return (
            <div key={indice} className={`revelacao__carta${virada ? ' revelacao__carta--virada' : ''}`}>
              {!virada ? <CardBack /> : oculta ? <CartaIlicita /> : <GoodCard good={carta} small />}
            </div>
          );
        })}
      </div>
      {carimbada && (
        <>
          <span className={`carimbo carimbo--${payload.honest ? 'verdade' : 'mentira'}`}>{payload.honest ? 'Verdade' : 'Mentira'}</span>
          <p className="revelacao__conta" role="status">
            {payload.honest
              ? `${fiscais} ${payload.inspectorIds.length > 1 ? 'pagam' : 'paga'} ${payload.sheriffPaysToMerchant} moedas a ${mercador} pela desconfiança.`
              : `${mercador} perde ${payload.confiscated.length} ${payload.confiscated.length === 1 ? 'carta' : 'cartas'} e paga ${payload.merchantPaysToSheriff} moedas de multa.`}
          </p>
        </>
      )}
    </div>
  );
}

export default Revelacao;
