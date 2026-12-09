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
  for (const [id, timestamp] of recentUpdates) if (now - timestamp > 600000) recentUpdates.delete(id);
  if (recentUpdates.has(String(updateId))) return true;
  recentUpdates.set(String(updateId), now);
  return false;
}

async function processUpdate(update) {
  const message = update?.message ?? update;
  const chatId = message?.chatId ?? message?.conversationId;
  const senderId = String(message?.sender?.id ?? message?.senderId ?? '');
  const text = String(message?.text ?? '').trim();
  if (!chatId || !text) return;
  if (senderId && senderId === String(config.botUserId)) return;
  if (message?.sender?.isBot || message?.isBot) return;

  const command = text.split(/\s+/)[0].toLowerCase();
  const predefined = command.startsWith('/') ? commandReply(command) : null;
  const reply = predefined ?? await generateResumeReply(text);
  await sendMessage(chatId, reply);
}

webhookRouter.post('/chatinlove', (req, res) => {
  if (config.botWebhookSecret && (req.get('x-webhook-secret') || '') !== config.botWebhookSecret) {
    return res.status(401).json({ ok: false });
  }
  const update = req.body;
  if (isDuplicate(update?.updateId)) return res.status(200).json({ ok: true, duplicate: true });
  res.status(200).json({ ok: true });
  setImmediate(() => processUpdate(update).catch(error => {
    logger.error({ err: error, updateId: update?.updateId }, 'Failed to process bot update');
  }));
});
