import express from 'express';
import http from 'http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setupGameSocket } from './websockets/gameSocket.ts';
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
  submitSheriffDecision,
  submitFiscalDecision,
  endRoundHandler,
  startVoteKickHandler,
  castVoteKickHandler,
  submitChatMessageHandler,
  getResults,
} from './controllers/gameController.ts';

const app = express();
app.use(express.json());

app.post('/api/rooms', createRoom);
app.get('/api/rooms', listRooms);
app.get('/api/rooms/:roomId', getRoomDetails);
app.post('/api/rooms/join', joinRoom);
app.post('/api/rooms/:roomId/leave', leaveRoom);
app.post('/api/rooms/:roomId/kick', kickFromLobby);
app.post('/api/rooms/:roomId/settings', updateRoomSettings);
app.get('/api/rooms/:roomId/validate-start', validateStart);
app.post('/api/rooms/:roomId/start', startMatch);
app.post('/api/rooms/:roomId/transaction', submitTransactionHandler);
app.post('/api/rooms/:roomId/bag', submitBagHandler);
app.post('/api/rooms/:roomId/declaration', submitDeclaration);
app.post('/api/rooms/:roomId/bribe', submitBribe);
app.post('/api/rooms/:roomId/inspection', submitSheriffDecision);
app.post('/api/rooms/:roomId/fiscal-decision', submitFiscalDecision);
app.post('/api/rooms/:roomId/end-round', endRoundHandler);
app.post('/api/rooms/:roomId/vote-kick/start', startVoteKickHandler);
app.post('/api/rooms/:roomId/vote-kick/cast', castVoteKickHandler);
app.post('/api/rooms/:roomId/chat', submitChatMessageHandler);
app.get('/api/rooms/:roomId/results', getResults);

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
