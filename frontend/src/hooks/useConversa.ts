import { useEffect, useRef, useState } from 'react';
import type { ChatMessage } from '../../../shared/game/types.js';
import type { Balao } from './useMesa';
import { tocar } from '../som';

const BALAO_MS = 6000;
const LETRAS_NO_BALAO = 60;

const cortar = (texto: string) => (texto.length > LETRAS_NO_BALAO ? `${texto.slice(0, LETRAS_NO_BALAO).trimEnd()}…` : texto);

// O chat fica guardado, mas o que alguém escreve aparece na mesa, em cima da bolsa de quem falou.
export function useConversa(mensagens: ChatMessage[] | undefined, viewerPlayerId: string, chatAberto: boolean) {
  const vistasRef = useRef<number | null>(null);
  const [baloes, setBaloes] = useState<Balao[]>([]);
  const [lidas, setLidas] = useState(0);
  const total = mensagens?.length;

  useEffect(() => {
    if (!mensagens || total === undefined) return;
    // Quem acabou de sentar não relê a conversa inteira em balões.
    const novas = vistasRef.current === null ? [] : mensagens.slice(vistasRef.current);
    if (vistasRef.current === null || total < vistasRef.current) setLidas(total);
    vistasRef.current = total;
    if (novas.length === 0) return;
    if (novas.some((mensagem) => mensagem.playerId !== viewerPlayerId)) tocar('balao');
    const ultimas = new Map(novas.map((mensagem) => [mensagem.playerId, mensagem]));
    const chegando = [...ultimas.values()].map((mensagem): Balao => ({
      playerId: mensagem.playerId,
      reaction: '',
      chave: mensagem.timestamp,
      texto: cortar(mensagem.text),
    }));
    setBaloes((atuais) => [...atuais.filter((balao) => !ultimas.has(balao.playerId)), ...chegando]);
    window.setTimeout(() => setBaloes((atuais) => atuais.filter((balao) => !chegando.includes(balao))), BALAO_MS);
    // A lista chega nova a cada consulta; só o tamanho diz se há o que mostrar.
  }, [total]);

  useEffect(() => {
    if (chatAberto && total !== undefined) setLidas(total);
  }, [chatAberto, total]);

  return { baloes, naoLidas: chatAberto || total === undefined ? 0 : Math.max(0, total - lidas) };
}
