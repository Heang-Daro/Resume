import 'dotenv/config';

const required = ['CHATINLOVE_BOT_TOKEN', 'GEMINI_API_KEY'];
for (const key of required) {
  if (!process.env[key]) throw new Error(\`Missing required environment variable: \${key}\`);
}

const configuredBaseUrl = process.env.CHATINLOVE_API_BASE_URL
  || 'https://chartinlovebackend.onrender.com';

export const config = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || 'development',
  logLevel: process.env.LOG_LEVEL || 'info',
  // Keep the configured Render hostname, but allow an environment override and
  // remove any number of trailing slashes to make Axios URL joining predictable.
  chatInLoveBaseUrl: configuredBaseUrl.trim().replace(/\/+$/, ''),
  chatInLoveBotToken: process.env.CHATINLOVE_BOT_TOKEN,
  botWebhookSecret: process.env.BOT_WEBHOOK_SECRET || '',
  botUserId: process.env.BOT_USER_ID || 'f4a6044c-ac44-4885-bb82-b083854ecef7',
  geminiApiKey: process.env.GEMINI_API_KEY,
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'
};
