import { useEffect, useRef, useState } from 'react';
import type { ChatMessage, Player } from '../../../shared/game/types.js';
import { colorOf, textColor } from '../utils/playerDisplay';
import { chamar } from '../utils/api';

interface Props {
  roomId: string;
  messages: ChatMessage[];
  players: Player[];
  onSent: () => void;
}

const ROLE_LABELS: Record<'merchant' | 'sheriff', string> = {
  merchant: 'Comerciante',
  sheriff: 'Xerife',
};

function ChatPanel({ roomId, messages, players, onSent }: Props) {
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
    const response = await chamar(`/${roomId}/chat`, { text: trimmed });
    if (!response.ok) {
      const body = await response.json();
      setError(body.error ?? 'Falha ao enviar mensagem');
      return;
    }
    setText('');
    onSent();
  };

  return (
    <div className="panel-ornate">
      <div className="chat-panel__messages" ref={listRef}>
        {messages.map((message) => {
          const color = textColor(colorOf(players, message.playerId));
          return (
            <div key={message.id} className={`chat-message--${message.playerRole}`}>
              <strong style={color ? { color } : undefined}>
                {message.playerName} ({ROLE_LABELS[message.playerRole]}):
              </strong>{' '}
              {message.text}
            </div>
          );
        })}
        {messages.length === 0 && <p>Nenhuma mensagem ainda.</p>}
      </div>
      <div className="chat-panel__input-row">
        <input
          type="text"
          value={text}
          maxLength={500}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') send();
          }}
          placeholder="Digite uma mensagem..."
        />
        <button type="button" onClick={send} disabled={!text.trim()}>
          Enviar
        </button>
      </div>
      {error && <p className="erro-mesa" role="alert">{error}</p>}
    </div>
  );
}

export default ChatPanel;
