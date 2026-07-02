import { WebSocketServer } from 'ws';
import { getOpenRooms } from '../services/roomService.ts';

export function setupGameSocket(server) {
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (socket) => {
    socket.on('message', (message) => {
      try {
        const event = JSON.parse(message.toString());
        switch (event.type) {
          case 'list_rooms':
            socket.send(JSON.stringify({ type: 'rooms', data: getOpenRooms() }));
            break;
          default:
            socket.send(JSON.stringify({ type: 'error', error: 'Unknown event type' }));
        }
      } catch (error) {
        socket.send(JSON.stringify({ type: 'error', error: 'Invalid message format' }));
      }
    });
  });
}
