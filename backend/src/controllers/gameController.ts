import {
  autoResolveBots,
  castVoteKick,
  endRound,
  fiscalDecision,
  getFinalResults,
  offerBribe,
  sheriffDecision,
  startVoteKick,
  submitBag,
  submitChatMessage,
  submitMerchantDeclaration,
  submitTransaction,
} from '../services/gameService.ts';

export async function submitTransactionHandler(req, res) {
  const { roomId } = req.params;
  const { playerId, discardGoodIds } = req.body;

  if (!playerId || !Array.isArray(discardGoodIds)) {
    return res.status(400).json({ error: 'Missing or invalid transaction data' });
  }

  const result = submitTransaction(roomId, playerId, discardGoodIds);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  autoResolveBots(roomId);
  return res.status(200).json({ success: true, room: result.room });
}

export async function submitBagHandler(req, res) {
  const { roomId } = req.params;
  const { playerId, goodIds } = req.body;

  if (!playerId || !Array.isArray(goodIds)) {
    return res.status(400).json({ error: 'Missing or invalid bag data' });
  }

  const result = submitBag(roomId, playerId, goodIds);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  autoResolveBots(roomId);
  return res.status(200).json({ success: true, room: result.room });
}

export async function submitDeclaration(req, res) {
  const { roomId } = req.params;
  const { playerId, declaration, bribe } = req.body;

  if (!playerId || !declaration || typeof declaration.quantity !== 'number' || !declaration.declaredGoodId) {
    return res.status(400).json({ error: 'Missing or invalid declaration data' });
  }

  const result = submitMerchantDeclaration(roomId, playerId, declaration, bribe);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  autoResolveBots(roomId);
  return res.status(200).json({ success: true, room: result.room });
}

export async function submitBribe(req, res) {
  const { roomId } = req.params;
  const { playerId, bribe } = req.body;

  if (!playerId || !bribe) {
    return res.status(400).json({ error: 'Missing bribe data' });
  }

  const result = offerBribe(roomId, playerId, bribe);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }

  return res.status(200).json({ success: true, room: result.room });
}

export async function submitSheriffDecision(req, res) {
  const { roomId } = req.params;
  const { sheriffId, targetPlayerId, decision, acceptBribe } = req.body;

  if (!sheriffId || !targetPlayerId || (decision !== 'inspect' && decision !== 'letPass')) {
    return res.status(400).json({ error: 'Missing or invalid inspection decision' });
  }

  const result = sheriffDecision(roomId, sheriffId, targetPlayerId, decision, Boolean(acceptBribe));
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  autoResolveBots(roomId);
  return res.status(200).json({ success: true, room: result.room });
}

export async function submitFiscalDecision(req, res) {
  const { roomId } = req.params;
  const { fiscalId, targetPlayerId, decision, acceptBribe } = req.body;

  if (!fiscalId || !targetPlayerId || (decision !== 'inspect' && decision !== 'letPass')) {
    return res.status(400).json({ error: 'Missing or invalid fiscal decision' });
  }

  const result = fiscalDecision(roomId, fiscalId, targetPlayerId, decision, Boolean(acceptBribe));
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  autoResolveBots(roomId);
  return res.status(200).json({ success: true, room: result.room });
}

export async function endRoundHandler(req, res) {
  const { roomId } = req.params;
  const result = endRound(roomId);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  autoResolveBots(roomId);
  return res.status(200).json({ success: true, room: result.room, finished: result.finished });
}

export async function startVoteKickHandler(req, res) {
  const { roomId } = req.params;
  const { initiatorId, targetPlayerId } = req.body;

  if (!initiatorId || !targetPlayerId) {
    return res.status(400).json({ error: 'Missing initiatorId or targetPlayerId' });
  }

  const result = startVoteKick(roomId, initiatorId, targetPlayerId);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  return res.status(200).json({ success: true, room: result.room });
}

export async function castVoteKickHandler(req, res) {
  const { roomId } = req.params;
  const { playerId, vote } = req.body;

  if (!playerId || (vote !== 'yes' && vote !== 'no')) {
    return res.status(400).json({ error: 'Missing playerId or invalid vote' });
  }

  const result = castVoteKick(roomId, playerId, vote);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  return res.status(200).json({ success: true, room: result.room });
}

export async function submitChatMessageHandler(req, res) {
  const { roomId } = req.params;
  const { playerId, text } = req.body;

  if (!playerId || typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ error: 'Missing or invalid chat message' });
  }

  const result = submitChatMessage(roomId, playerId, text);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  return res.status(200).json({ success: true, room: result.room });
}

export async function getResults(req, res) {
  const { roomId } = req.params;
  const result = getFinalResults(roomId);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  return res.status(200).json({ scores: result.scores, winners: result.winners });
}
