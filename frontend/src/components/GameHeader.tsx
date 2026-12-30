import { useState } from 'react';
import Icone, { type NomeDoIcone } from './Icone';
import PhaseNavigator from './PhaseNavigator';
import { ligarSom, somLigado, tocar } from '../som';

export type Aba = 'barracas' | 'historico' | 'chat' | 'regras';

export const ABAS: Record<Aba, { rotulo: string; icone: NomeDoIcone }> = {
  barracas: { rotulo: 'Barracas', icone: 'barraca' },
  historico: { rotulo: 'Histórico', icone: 'pergaminho' },
  chat: { rotulo: 'Chat', icone: 'fala' },
  regras: { rotulo: 'Regras', icone: 'livro' },
};

interface Props {
  round: number;
  totalRounds: number;
  phase: string;
  phaseDeadline?: number;
  aba: Aba | null;
  naoLidas: number;
  onAba: (aba: Aba) => void;
}

// Uma faixa só: em que ponto da partida estamos e o que dá para consultar. O resto da tela é da mesa.
function GameHeader({ round, totalRounds, phase, phaseDeadline, aba, naoLidas, onAba }: Props) {
  const [som, setSom] = useState(somLigado);

  const alternarSom = () => {
    ligarSom(!som);
    setSom(!som);
    tocar('balao');
  };

  return (
    <header className="faixa">
      <span className="faixa__rodada">
        Rodada {round} de {totalRounds}
      </span>
      <PhaseNavigator phase={phase} phaseDeadline={phaseDeadline} onAjuda={() => onAba('regras')} />
      <nav className="faixa__botoes" aria-label="Consultar">
        {(Object.keys(ABAS) as Aba[]).map((chave) => (
          <button
            key={chave}
            type="button"
            className="faixa__botao"
            aria-expanded={aba === chave}
            aria-label={chave === 'chat' && naoLidas > 0 ? `Chat, ${naoLidas} por ler` : ABAS[chave].rotulo}
            onClick={() => onAba(chave)}
          >
            <Icone nome={ABAS[chave].icone} />
            <span className="faixa__rotulo">{ABAS[chave].rotulo}</span>
            {chave === 'chat' && naoLidas > 0 && <span className="faixa__aviso">{naoLidas}</span>}
          </button>
        ))}
        <button type="button" className="faixa__botao" aria-pressed={som} aria-label={som ? 'Som ligado' : 'Som desligado'} title={som ? 'Som ligado' : 'Som desligado'} onClick={alternarSom}>
          <Icone nome={som ? 'som' : 'mudo'} />
        </button>
      </nav>
    </header>
  );
}

export default GameHeader;
