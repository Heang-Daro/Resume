import 'dotenv/config';

const required = ['CHATINLOVE_BOT_TOKEN', 'OPENAI_API_KEY'];
for (const key of required) {
  if (!process.env[key]) throw new Error(`Missing required environment variable: ${key}`);
}

export const config = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || 'development',
  logLevel: process.env.LOG_LEVEL || 'info',
  chatInLoveBaseUrl: (process.env.CHATINLOVE_API_BASE_URL || 'https://chartinlovebackend.onrender.com').replace(/\/$/, ''),
  chatInLoveBotToken: process.env.CHATINLOVE_BOT_TOKEN,
  botWebhookSecret: process.env.BOT_WEBHOOK_SECRET || '',
  botUserId: process.env.BOT_USER_ID || 'f4a6044c-ac44-4885-bb82-b083854ecef7',
  openaiApiKey: process.env.OPENAI_API_KEY,
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4.1-mini'
};
