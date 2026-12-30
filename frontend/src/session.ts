const STORAGE_KEY = 'sheriff-session';
const NAME_KEY = 'sheriff-nome';

export const nomeLembrado = (): string => localStorage.getItem(NAME_KEY) ?? '';
export const lembrarNome = (nome: string): void => localStorage.setItem(NAME_KEY, nome);

export interface Session {
  roomId: string;
  playerId: string;
  // Segredo que prova que o lugar é meu. Nunca aparece para os outros.
  chave: string;
}

export function saveSession(session: Session): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function loadSession(): Session | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const session = JSON.parse(raw) as Session;
    return session.chave ? session : null;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  localStorage.removeItem(STORAGE_KEY);
}
