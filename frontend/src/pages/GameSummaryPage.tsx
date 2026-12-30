import { useEffect, useMemo, useState } from 'react';
import Bolsa from '../components/mesa/Bolsa';
import GoodIcon from '../components/goodIcons';
import type { MatchAction, Player } from '../../../shared/game/types.js';
import type { FinalScore } from '../../../shared/game/rules.ts';
import { goodCrowns, matchHighlights, type Highlight } from '../../../shared/game/highlights.ts';
import { colorOf, nameOf } from '../utils/playerDisplay';
import { tocar } from '../som';
import { chamar, enviar } from '../utils/api';

interface Props {
  roomId: string;
  players: Player[];
  actions: MatchAction[];
  // Alguém já pediu revanche: a sala está montada, esperando.
  mesaReaberta: boolean;
  // Ausente para quem foi expulso, que não tem mais lugar.
  onRevanche?: () => void;
  onReturnHome: () => void;
}

const LINHA_MS = 700;

const TITULO: Record<Highlight['id'], string> = {
  boldestLie: 'Cara de pau',
  sharpestEye: 'Faro de Xerife',
  costliestDoubt: 'Dúvida cara',
  openHand: 'Mão aberta',
  neverLied: 'Palavra de honra',
};

const lista = (nomes: string[]) => new Intl.ListFormat('pt-BR').format(nomes);

function GameSummaryPage({ roomId, players, actions, mesaReaberta, onRevanche, onReturnHome }: Props) {
  const [scores, setScores] = useState<FinalScore[]>([]);
  const [winners, setWinners] = useState<string[]>([]);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const buscar = async () => {
      const resposta = await chamar(`/${roomId}/results`);
      if (!resposta.ok) {
        setErro('Não consegui somar os pontos. Recarregue a página.');
        return;
      }
      const dados = await resposta.json();
      setScores([...dados.scores].sort((a: FinalScore, b: FinalScore) =>
        Number(dados.winners.includes(b.playerId)) - Number(dados.winners.includes(a.playerId)) || b.total - a.total));
      setWinners(dados.winners);
    };
    buscar();
  }, [roomId]);

  // Do último para o primeiro, como quem soma no papel.
  useEffect(() => {
    const tempos = scores.map((_, i) => window.setTimeout(() => tocar(i === scores.length - 1 ? 'verdade' : 'lapis'), i * LINHA_MS + 300));
    return () => tempos.forEach((id) => window.clearTimeout(id));
  }, [scores]);

  const jogarDeNovo = async () => {
    const falha = await enviar(`/${roomId}/rematch`, {});
    setErro(falha ?? '');
    if (!falha) onRevanche?.();
  };

  const sair = async () => {
    // Libera o lugar para outra pessoa, se a mesa jogar de novo.
    await enviar(`/${roomId}/leave`, {});
    onReturnHome();
  };

  const lembrancas = useMemo(() => matchHighlights(actions, players).slice(0, 4), [actions, players]);
  const reis = useMemo(() => goodCrowns(players), [players]);
  const nome = (id: string) => nameOf(players, id);

  return (
    <div className="placar">
      <section className="placar__bloco">
        <header>
          <h1>Fim de jogo</h1>
          {winners.length > 0 && <p>{lista(winners.map(nome))} {winners.length > 1 ? 'dividem a vitória' : 'levou a noite'}.</p>}
        </header>
        {erro && <p className="erro-mesa" role="alert">{erro}</p>}
        <table className="placar__tabela">
          <thead>
            <tr>
              <th scope="col">Jogador</th>
              <th scope="col">Barraca</th>
              <th scope="col">Ouro</th>
              <th scope="col">Rei e Rainha</th>
              <th scope="col">Total</th>
            </tr>
          </thead>
          <tbody>
            {scores.map((score, indice) => (
              <tr
                key={score.playerId}
                className={winners.includes(score.playerId) ? 'placar__vencedor' : undefined}
                style={{ animationDelay: `${(scores.length - 1 - indice) * LINHA_MS}ms` }}
              >
                <th scope="row">
                  <span className="placar__bolsa"><Bolsa cor={colorOf(players, score.playerId) ?? '#a9835a'} /></span>
                  {nome(score.playerId)}
                </th>
                <td>{score.stallValue}</td>
                <td>{score.gold}</td>
                <td>{score.kingQueenBonus}</td>
                <td className="placar__total">
                  {score.total}
                  {winners.includes(score.playerId) && (
                    <svg viewBox="0 0 100 60" aria-hidden="true" preserveAspectRatio="none">
                      <path d="M52 5 C20 3 4 16 5 31 C6 50 30 57 55 55 C82 53 97 42 94 26 C91 9 66 3 38 8" />
                    </svg>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {reis.length > 0 && (
          <ul className="placar__reis">
            <li><em>Reis da mesa</em></li>
            {reis.map((rei) => (
              <li key={rei.goodId}>
                <GoodIcon goodId={rei.goodId} style={{ width: '1.5rem', height: '1.5rem' }} />
                <span>
                  {rei.goodName}: <strong>{lista(rei.kings.map(nome))}</strong> ({rei.count})
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {lembrancas.length > 0 && (
        <section className="placar__lembrancas">
          <h2>O que a mesa vai lembrar</h2>
          <ul>
            {lembrancas.map((item) => (
              <li key={item.id} style={{ borderColor: colorOf(players, item.playerId) }}>
                <h3>{TITULO[item.id]}</h3>
                <strong>{nome(item.playerId)}</strong>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {onRevanche && mesaReaberta && <p className="placar__chamado" role="status">Tem gente na mesa esperando a próxima.</p>}
      <div className="placar__acoes">
        {onRevanche && (
          <button type="button" className="botao-mesa botao-mesa--abrir placar__voltar" onClick={jogarDeNovo}>
            Jogar de novo com esta mesa
          </button>
        )}
        <button type="button" className={`botao-mesa ${onRevanche ? 'botao-mesa--texto' : 'botao-mesa--abrir'}`} onClick={sair}>
          Voltar ao início
        </button>
      </div>
    </div>
  );
}

export default GameSummaryPage;
