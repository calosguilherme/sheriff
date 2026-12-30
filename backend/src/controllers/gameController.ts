import {
  autoResolveBots,
  castVoteKick,
  demandBribe,
  endRound,
  fiscalDecision,
  getFinalResults,
  handleBag,
  offerBribe,
  reopenTable,
  sheriffDecision,
  startVoteKick,
  submitBag,
  submitChatMessage,
  submitMerchantDeclaration,
  submitTransaction,
} from '../services/gameService.ts';

// Sem "async" de propósito: no Express 4, um erro dentro de função async derruba o servidor inteiro.
export function submitTransactionHandler(req, res) {
  const { roomId } = req.params;
  const { playerId } = req;
  const { discardGoodIds } = req.body;

  if (!Array.isArray(discardGoodIds)) {
    return res.status(400).json({ error: 'Missing or invalid transaction data' });
  }

  const result = submitTransaction(roomId, playerId, discardGoodIds);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  autoResolveBots(roomId);
  return res.status(200).json({ success: true });
}

export function submitBagHandler(req, res) {
  const { roomId } = req.params;
  const { playerId } = req;
  const { goodIds } = req.body;

  if (!Array.isArray(goodIds)) {
    return res.status(400).json({ error: 'Missing or invalid bag data' });
  }

  const result = submitBag(roomId, playerId, goodIds);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  autoResolveBots(roomId);
  return res.status(200).json({ success: true });
}

export function submitDeclaration(req, res) {
  const { roomId } = req.params;
  const { playerId } = req;
  const { declaration, bribe } = req.body;

  if (!declaration || typeof declaration.quantity !== 'number' || !declaration.declaredGoodId) {
    return res.status(400).json({ error: 'Missing or invalid declaration data' });
  }

  const result = submitMerchantDeclaration(roomId, playerId, declaration, bribe);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  autoResolveBots(roomId);
  return res.status(200).json({ success: true });
}

export function submitBribe(req, res) {
  const { roomId } = req.params;
  const { playerId } = req;
  const { bribe } = req.body;

  if (!bribe) {
    return res.status(400).json({ error: 'Missing bribe data' });
  }

  const result = offerBribe(roomId, playerId, bribe);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  autoResolveBots(roomId);

  return res.status(200).json({ success: true });
}

export function handleBagHandler(req, res) {
  const sheriffId = req.playerId;
  const { targetPlayerId, openStuds } = req.body;
  const result = handleBag(req.params.roomId, sheriffId, targetPlayerId, openStuds);
  if (!result.success) return res.status(400).json({ error: result.error });
  autoResolveBots(req.params.roomId);
  return res.status(200).json({ success: true });
}

export function demandBribeHandler(req, res) {
  const sheriffId = req.playerId;
  const { targetPlayerId, gold } = req.body;
  const result = demandBribe(req.params.roomId, sheriffId, targetPlayerId, gold);
  if (!result.success) return res.status(400).json({ error: result.error });
  return res.status(200).json({ success: true });
}

export function submitSheriffDecision(req, res) {
  const { roomId } = req.params;
  const sheriffId = req.playerId;
  const { targetPlayerId, decision, acceptBribe } = req.body;

  if (!targetPlayerId || (decision !== 'inspect' && decision !== 'letPass')) {
    return res.status(400).json({ error: 'Missing or invalid inspection decision' });
  }

  const result = sheriffDecision(roomId, sheriffId, targetPlayerId, decision, Boolean(acceptBribe));
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  autoResolveBots(roomId);
  return res.status(200).json({ success: true });
}

export function submitFiscalDecision(req, res) {
  const { roomId } = req.params;
  const fiscalId = req.playerId;
  const { targetPlayerId, decision, acceptBribe } = req.body;

  if (!targetPlayerId || (decision !== 'inspect' && decision !== 'letPass')) {
    return res.status(400).json({ error: 'Missing or invalid fiscal decision' });
  }

  const result = fiscalDecision(roomId, fiscalId, targetPlayerId, decision, Boolean(acceptBribe));
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  autoResolveBots(roomId);
  return res.status(200).json({ success: true });
}

export function endRoundHandler(req, res) {
  const { roomId } = req.params;
  const result = endRound(roomId);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  autoResolveBots(roomId);
  return res.status(200).json({ success: true, finished: result.finished });
}

export function startVoteKickHandler(req, res) {
  const { roomId } = req.params;
  const initiatorId = req.playerId;
  const { targetPlayerId } = req.body;

  if (!targetPlayerId) {
    return res.status(400).json({ error: 'Missing targetPlayerId' });
  }

  const result = startVoteKick(roomId, initiatorId, targetPlayerId);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  return res.status(200).json({ success: true });
}

export function castVoteKickHandler(req, res) {
  const { roomId } = req.params;
  const { playerId } = req;
  const { vote } = req.body;

  if (vote !== 'yes' && vote !== 'no') {
    return res.status(400).json({ error: 'Invalid vote' });
  }

  const result = castVoteKick(roomId, playerId, vote);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  return res.status(200).json({ success: true });
}

export function submitChatMessageHandler(req, res) {
  const { roomId } = req.params;
  const { playerId } = req;
  const { text } = req.body;

  if (typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ error: 'Missing or invalid chat message' });
  }

  const result = submitChatMessage(roomId, playerId, text);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  return res.status(200).json({ success: true });
}

export function rematchHandler(req, res) {
  const result = reopenTable(req.params.roomId, req.playerId);
  if (!result.success) return res.status(400).json({ error: result.error });
  return res.status(200).json({ success: true });
}

export function getResults(req, res) {
  const { roomId } = req.params;
  const result = getFinalResults(roomId);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  return res.status(200).json({ scores: result.scores, winners: result.winners });
}
