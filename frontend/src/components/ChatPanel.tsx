import { useEffect, useRef, useState } from 'react';
import type { ChatMessage } from '../../../shared/game/types.js';

interface Props {
  roomId: string;
  playerId: string;
  messages: ChatMessage[];
  onSent: () => void;
}

const ROLE_LABELS: Record<'merchant' | 'sheriff', string> = {
  merchant: 'Comerciante',
  sheriff: 'Xerife',
};

function ChatPanel({ roomId, playerId, messages, onSent }: Props) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages.length]);

  const send = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setError('');
    const response = await fetch(`/api/rooms/${roomId}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId, text: trimmed }),
    });
    if (!response.ok) {
      const body = await response.json();
      setError(body.error ?? 'Falha ao enviar mensagem');
      return;
    }
    setText('');
    onSent();
  };

  return (
    <aside className="panel-ornate">
      <h3>Chat da Partida</h3>
      <div className="chat-panel__messages" ref={listRef}>
        {messages.map((message) => (
          <div key={message.id} className={`chat-message--${message.playerRole}`}>
            <strong>
              {message.playerName} ({ROLE_LABELS[message.playerRole]}):
            </strong>{' '}
            {message.text}
          </div>
        ))}
        {messages.length === 0 && <p>Nenhuma mensagem ainda.</p>}
      </div>
      <div style={{ display: 'flex', gap: '0.4rem' }}>
        <input
          value={text}
          maxLength={500}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') send();
          }}
          placeholder="Digite uma mensagem..."
          style={{ flex: 1 }}
        />
        <button type="button" onClick={send} disabled={!text.trim()}>
          Enviar
        </button>
      </div>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </aside>
  );
}

export default ChatPanel;
