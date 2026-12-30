import type { Session } from '../session';

const SEM_RESPOSTA = 'Sem resposta do servidor. Confira sua conexão.';

export const novoId = () => `player-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;

const MENSAGENS: Record<string, string> = {
  'Room not found': 'Essa mesa não existe mais.',
  'Match already started': 'Essa partida já começou.',
  'Room is full': 'Essa mesa já está cheia.',
  'Invalid room code': 'O código não confere.',
  'Merchant has not declared yet': 'Esse mercador ainda não declarou.',
  'This merchant has already been resolved this round': 'Essa bolsa já foi avaliada.',
  'Not in the Fiscalização phase': 'A Fiscalização já terminou.',
  'Not in the Transação phase': 'O descarte já terminou.',
  'Not in the Carregamento phase': 'O carregamento já terminou.',
  'Not in the Declaração phase': 'A declaração já terminou.',
  'Minimum of 3 players required': 'A partida precisa de pelo menos 3 jogadores.',
  'Royal Goods require at least 4 players': 'Mercadorias Reais só com 4 jogadores ou mais.',
  'Loading time limit must be between 0 and 60 minutes': 'O tempo para encher a bolsa vai de 0 a 60 minutos.',
  'Declaration time limit must be between 0 and 60 minutes': 'O tempo para declarar vai de 0 a 60 minutos.',
  'Player not found in room': 'Esse jogador já saiu da mesa.',
};

export const traduzirErro = (error?: string): string => (error && MENSAGENS[error]) ?? error ?? 'Não deu certo. Tente de novo.';

// Chave secreta do meu lugar. Fica nesta aba: duas abas do mesmo navegador podem ser dois jogadores.
let chave: string | undefined;
export const minhaChave = () => chave;
export const usarChave = (nova?: string): void => {
  chave = nova;
};

// Toda conversa com o servidor passa por aqui, para a chave ir junto. Sem corpo é consulta; com corpo, ação.
export const chamar = (caminho: string, corpo?: Record<string, unknown>): Promise<Response> =>
  fetch(`/api/rooms${caminho}`, {
    method: corpo ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(chave ? { 'x-chave': chave } : {}) },
    body: corpo && JSON.stringify(corpo),
  });

// Senta numa mesa e devolve o lugar, já com a chave, ou a mensagem de erro.
export async function sentar(roomId: string, name: string, code?: string): Promise<Session | string> {
  const playerId = novoId();
  try {
    const resposta = await chamar('/join', { roomId, player: { id: playerId, name }, code });
    const dados = await resposta.json();
    return resposta.ok ? { roomId, playerId, chave: dados.chave } : traduzirErro(dados.error);
  } catch {
    return SEM_RESPOSTA;
  }
}

// Envia uma ação e devolve a mensagem de erro para mostrar na tela, ou null se deu certo.
export async function enviar(caminho: string, corpo: Record<string, unknown>): Promise<string | null> {
  try {
    const resposta = await chamar(caminho, corpo);
    if (resposta.ok) return null;
    const { error } = await resposta.json();
    return traduzirErro(error);
  } catch {
    return SEM_RESPOSTA;
  }
}
