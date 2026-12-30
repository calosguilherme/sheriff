import express from 'express';
import http from 'http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { exigirJogador } from './controllers/acesso.ts';
import { notifyRoomChanged, setupGameSocket } from './websockets/gameSocket.ts';
import {
  createRoom,
  listRooms,
  getRoomDetails,
  joinRoom,
  leaveRoom,
  kickFromLobby,
  updateRoomSettings,
  validateStart,
  startMatch,
} from './controllers/roomController.ts';
import {
  submitTransactionHandler,
  submitBagHandler,
  submitDeclaration,
  submitBribe,
  handleBagHandler,
  demandBribeHandler,
  submitSheriffDecision,
  submitFiscalDecision,
  endRoundHandler,
  startVoteKickHandler,
  castVoteKickHandler,
  submitChatMessageHandler,
  getResults,
  rematchHandler,
} from './controllers/gameController.ts';

const app = express();
app.use(express.json());

// Toda ação aceita avisa a mesa na hora. A consulta periódica do navegador continua como reserva.
app.use('/api/rooms/:roomId', (req, res, next) => {
  const pathRoomId = req.params.roomId;
  if (req.method === 'POST') {
    res.on('finish', () => {
      const roomId = pathRoomId === 'join' ? req.body?.roomId : pathRoomId;
      if (res.statusCode < 300 && roomId) notifyRoomChanged(roomId);
    });
  }
  next();
});

app.post('/api/rooms', createRoom);
app.get('/api/rooms', listRooms);
app.get('/api/rooms/:roomId', getRoomDetails);
app.post('/api/rooms/join', joinRoom);
app.post('/api/rooms/:roomId/leave', exigirJogador, leaveRoom);
app.post('/api/rooms/:roomId/kick', exigirJogador, kickFromLobby);
app.post('/api/rooms/:roomId/settings', exigirJogador, updateRoomSettings);
app.get('/api/rooms/:roomId/validate-start', validateStart);
app.post('/api/rooms/:roomId/start', exigirJogador, startMatch);
app.post('/api/rooms/:roomId/transaction', exigirJogador, submitTransactionHandler);
app.post('/api/rooms/:roomId/bag', exigirJogador, submitBagHandler);
app.post('/api/rooms/:roomId/declaration', exigirJogador, submitDeclaration);
app.post('/api/rooms/:roomId/bribe', exigirJogador, submitBribe);
app.post('/api/rooms/:roomId/bag-in-hand', exigirJogador, handleBagHandler);
app.post('/api/rooms/:roomId/demand', exigirJogador, demandBribeHandler);
app.post('/api/rooms/:roomId/inspection', exigirJogador, submitSheriffDecision);
app.post('/api/rooms/:roomId/fiscal-decision', exigirJogador, submitFiscalDecision);
app.post('/api/rooms/:roomId/end-round', exigirJogador, endRoundHandler);
app.post('/api/rooms/:roomId/vote-kick/start', exigirJogador, startVoteKickHandler);
app.post('/api/rooms/:roomId/vote-kick/cast', exigirJogador, castVoteKickHandler);
app.post('/api/rooms/:roomId/chat', exigirJogador, submitChatMessageHandler);
app.post('/api/rooms/:roomId/rematch', exigirJogador, rematchHandler);
app.get('/api/rooms/:roomId/results', exigirJogador, getResults);

// Serve o build estático do frontend (frontend/dist) a partir do próprio backend, para os dois
// rodarem como um único serviço/URL em produção (sem precisar de CORS nem de um host separado).
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDist = path.join(__dirname, '../../frontend/dist');
app.use(express.static(frontendDist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(frontendDist, 'index.html'));
});

const server = http.createServer(app);
setupGameSocket(server);

const PORT = Number(process.env.PORT ?? 4000);
server.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
