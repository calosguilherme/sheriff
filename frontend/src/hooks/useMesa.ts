import { useCallback, useEffect, useRef, useState } from 'react';
import { tocar } from '../som';
import { minhaChave } from '../utils/api';

const BALAO_MS = 2600;
const RECONEXAO_MS = 1500;

export interface Balao {
  playerId: string;
  reaction: string;
  chave: number;
  // Mensagem do chat, quando o balão não é uma fala pronta.
  texto?: string;
}

// Ligação ao vivo com a mesa: quem está presente, as falas jogadas e o aviso de que algo mudou.
// Se cair, reconecta sozinha. A consulta periódica da partida segue funcionando nesse meio-tempo.
export function useMesa(roomId: string, onMudou: () => void) {
  const [presentes, setPresentes] = useState<string[] | null>(null);
  const [baloes, setBaloes] = useState<Balao[]>([]);
  const socketRef = useRef<WebSocket | null>(null);
  const onMudouRef = useRef(onMudou);
  onMudouRef.current = onMudou;

  useEffect(() => {
    let encerrado = false;
    let espera: number | undefined;
    const temporizadores = new Set<number>();
    let chave = 0;

    const conectar = () => {
      const protocolo = window.location.protocol === 'https:' ? 'wss' : 'ws';
      const socket = new WebSocket(`${protocolo}://${window.location.host}/ws`);
      socketRef.current = socket;
      socket.onopen = () => {
        socket.send(JSON.stringify({ type: 'sit', roomId, chave: minhaChave() }));
        onMudouRef.current();
      };
      socket.onmessage = (mensagem) => {
        const evento = JSON.parse(mensagem.data);
        if (evento.type === 'changed') onMudouRef.current();
        if (evento.type === 'presence') setPresentes(evento.playerIds);
        if (evento.type === 'reaction') {
          chave += 1;
          const balao: Balao = { playerId: evento.playerId, reaction: evento.reaction, chave };
          setBaloes((atuais) => [...atuais.filter((b) => b.playerId !== balao.playerId), balao]);
          tocar('balao');
          const id = window.setTimeout(() => {
            temporizadores.delete(id);
            setBaloes((atuais) => atuais.filter((b) => b.chave !== balao.chave));
          }, BALAO_MS);
          temporizadores.add(id);
        }
      };
      socket.onclose = () => {
        if (encerrado) return;
        setPresentes(null);
        espera = window.setTimeout(conectar, RECONEXAO_MS);
      };
    };
    conectar();

    return () => {
      encerrado = true;
      window.clearTimeout(espera);
      temporizadores.forEach((id) => window.clearTimeout(id));
      socketRef.current?.close();
    };
  }, [roomId]);

  const reagir = useCallback((reaction: string) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ type: 'react', reaction }));
    }
  }, []);

  return { presentes, baloes, reagir };
}
