import axios from 'axios';
import { config } from '../config.js';

const client = axios.create({
  baseURL: config.chatInLoveBaseUrl,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json', 'X-Bot-Token': config.chatInLoveBotToken }
});

export async function sendMessage(chatId, text) {
  if (!chatId || !text) throw new Error('chatId and text are required');
  const { data } = await client.post('/api/bot-api/sendMessage', {
    chatId: String(chatId),
    text: String(text)
  });
  return data;
}

export async function getMe() {
  const { data } = await client.get('/api/bot-api/getMe');
  return data;
}
