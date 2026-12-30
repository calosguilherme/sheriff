import { donoDaChave } from '../services/chaves.ts';
import { getRoom } from '../services/roomService.ts';

// Toda ação passa por aqui: quem age é o dono da chave, nunca quem o corpo do pedido diz ser.
export function exigirJogador(req, res, next) {
  const room = getRoom(req.params.roomId);
  if (!room) return res.status(404).json({ error: 'Room not found' });
  const player = room.players.find((item) => item.id === donoDaChave(room, req.get('x-chave')));
  if (!player) return res.status(403).json({ error: 'Só quem está sentado nesta mesa pode fazer isso.' });
  if (player.isBot && req.method === 'POST') return res.status(403).json({ error: 'Um bot assumiu o seu lugar.' });
  req.playerId = player.id;
  return next();
}
