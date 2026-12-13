import express from 'express';
import { config } from './config.js';
import { logger } from './logger.js';
import { sendMessage } from './clients/chatinlove.js';
import { generateResumeReply } from './ai/resume-assistant.js';
import { commandReply } from './bot/commands.js';

export const webhookRouter = express.Router();
const recentUpdates = new Map();

function isDuplicate(updateId) {
  if (!updateId) return false;
  const now = Date.now();
  for (const [id, timestamp] of recentUpdates) {
    if (now - timestamp > 600000) recentUpdates.delete(id);
  }
  if (recentUpdates.has(String(updateId))) return true;
  recentUpdates.set(String(updateId), now);
  return false;
}

function logIntegrationError(error, message, operation, updateId) {
  logger.error({
    error: error?.message,
    errorCode: error?.code,
    stack: error?.stack,
    operation,
    updateId,
    status: error?.response?.status,
    responseData: error?.response?.data
  }, message);
}

async function processUpdate(update) {
  const message = update?.message ?? update;
  const chatId = message?.chatId ?? message?.conversationId;
  const senderId = String(message?.sender?.id ?? message?.senderId ?? '');
  const text = String(message?.text ?? message?.callbackData ?? '').trim();

  if (!chatId || !text) return;
  if (senderId && senderId === String(config.botUserId)) return;
  if (message?.sender?.isBot || message?.isBot) return;

  const command = text.split(/\s+/)[0].toLowerCase();
  const predefined = command.startsWith('/') ? commandReply(command) : null;
  let reply;

  try {
    reply = predefined ?? await generateResumeReply(text);
  } catch (error) {
    logIntegrationError(error, 'Failed to generate Resume Bot reply', 'generateResumeReply', update?.updateId);
    reply = 'Sorry, I could not process your request right now. Please try again shortly.';
  }

  try {
    await sendMessage(chatId, reply);
  } catch (error) {
    logIntegrationError(error, 'Failed to send message to ChatInLove', 'sendMessage', update?.updateId);
    throw error;
  }
}

webhookRouter.post('/chatinlove', (req, res) => {
  const suppliedSecret = req.get('x-bot-webhook-secret') || req.get('x-webhook-secret') || '';
  if (config.botWebhookSecret && suppliedSecret !== config.botWebhookSecret) {
    logger.warn({
      updateId: req.body?.updateId,
      hasWebhookSecret: Boolean(suppliedSecret)
    }, 'Rejected ChatInLove webhook request: invalid webhook secret');
    return res.status(401).json({ ok: false });
  }

  const update = req.body;
  if (isDuplicate(update?.updateId)) {
    return res.status(200).json({ ok: true, duplicate: true });
  }

  res.status(200).json({ ok: true });
  setImmediate(() => processUpdate(update).catch(error => {
    logIntegrationError(error, 'Failed to process bot update', 'processUpdate', update?.updateId);
  }));
});
