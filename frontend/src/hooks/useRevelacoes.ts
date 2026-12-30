import { useCallback, useEffect, useRef, useState } from 'react';
import type { MatchAction } from '../../../shared/game/types.js';

export const chaveDaAcao = (acao: MatchAction) => `${acao.round}-${acao.type}-${acao.playerId}-${acao.timestamp}`;

const ehResultado = (acao: MatchAction) => acao.type === 'inspect' || acao.type === 'pass';

// Fila de bolsas já decididas cuja abertura ainda não foi mostrada. Quem entra no meio da partida
// não reassiste ao que já passou.
export function useRevelacoes(acoes: MatchAction[] | undefined, rodada: number | undefined) {
  const vistasRef = useRef<Set<string> | null>(null);
  const [fila, setFila] = useState<MatchAction[]>([]);

  useEffect(() => {
    if (!acoes || rodada === undefined) return;
    const resultados = acoes.filter(ehResultado);
    if (!vistasRef.current) {
      vistasRef.current = new Set(resultados.map(chaveDaAcao));
      return;
    }
    const vistas = vistasRef.current;
    const novas = resultados.filter((acao) => acao.round === rodada && !vistas.has(chaveDaAcao(acao)));
    novas.forEach((acao) => vistas.add(chaveDaAcao(acao)));
    setFila((atual) => {
      const daRodada = atual.filter((acao) => acao.round === rodada);
      return novas.length === 0 && daRodada.length === atual.length ? atual : [...daRodada, ...novas];
    });
  }, [acoes, rodada]);

  const concluir = useCallback(() => setFila((atual) => atual.slice(1)), []);

  // Entre a chegada da ação e a fila ser montada há um quadro; `pendente` cobre esse instante,
  // para o resultado não aparecer no histórico antes de a bolsa abrir.
  const pendente = useCallback(
    (acao: MatchAction) =>
      ehResultado(acao) &&
      (fila.some((item) => chaveDaAcao(item) === chaveDaAcao(acao)) ||
        (vistasRef.current !== null && acao.round === rodada && !vistasRef.current.has(chaveDaAcao(acao)))),
    [fila, rodada],
  );

  return { atual: fila[0] as MatchAction | undefined, concluir, pendente };
}
