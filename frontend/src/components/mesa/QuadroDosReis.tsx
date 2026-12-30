import Icone from '../Icone';
import GoodIcon from '../goodIcons';
import type { Player } from '../../../../shared/game/types.js';
import { publicCrowns } from '../../../../shared/game/highlights.ts';
import { KING_QUEEN_BONUS } from '../../../../shared/game/rules.ts';
import { nameOf } from '../../utils/playerDisplay';

interface Props {
  players: Player[];
  // Com as Mercadorias Reais ligadas, há pontos escondidos que o quadro não pode contar.
  comReais: boolean;
}

// Quem está na frente em cada mercadoria, contando só o que todo mundo pode ver nas barracas.
function QuadroDosReis({ players, comReais }: Props) {
  const linha = (nomes: string[], quantas: number, bonus: number, titulo: 'Rei' | 'Rainha') => (
    <span className={`reis__linha${nomes.length === 0 ? ' reis__linha--vaga' : ''}`} title={`${titulo}: +${bonus} no fim da partida`}>
      <Icone nome={titulo === 'Rei' ? 'coroa' : 'coroaRainha'} />
      {nomes.length === 0 ? <span>{titulo} +{bonus}</span> : (
        <>
          <span className="reis__nome">{nomes.map((id) => nameOf(players, id)).join(', ')}</span>
          <strong>{quantas}</strong>
        </>
      )}
    </span>
  );
  return (
    <div className="reis" role="group" aria-label="Reis e Rainhas até agora">
      {publicCrowns(players).map((coroa) => (
        <div key={coroa.goodId} className="reis__mercadoria">
          <GoodIcon goodId={coroa.goodId} />
          <span className="reis__linhas">
            {linha(coroa.kings, coroa.count, KING_QUEEN_BONUS[coroa.goodId].king, 'Rei')}
            {coroa.kings.length > 1
              ? <span className="reis__linha reis__linha--vaga">dividem os prêmios</span>
              : linha(coroa.queens, coroa.queenCount, KING_QUEEN_BONUS[coroa.goodId].queen, 'Rainha')}
          </span>
        </div>
      ))}
      {comReais && <p className="reis__nota">Mercadorias Reais só entram na conta no fim.</p>}
    </div>
  );
}

export default QuadroDosReis;
