import express from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { config } from './config.js';
import { logger } from './logger.js';
import { getMe } from './clients/chatinlove.js';
import { webhookRouter } from './webhook.js';

const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '256kb' }));
app.use(pinoHttp({ logger }));
app.get('/', (_req, res) => res.json({ name: 'ChatInLove Resume Bot', status: 'running' }));
app.get('/health', (_req, res) => res.status(200).json({ status: 'ok' }));
app.use('/webhook', webhookRouter);
app.use((err, _req, res, _next) => {
  logger.error({ err }, 'Unhandled request error');
  res.status(500).json({ error: 'Internal server error' });
});

const server = app.listen(config.port, () => {
  logger.info({
    port: config.port,
    environment: config.nodeEnv,
    chatInLoveApiBaseUrl: config.chatInLoveBaseUrl,
    botTokenConfigured: Boolean(config.chatInLoveBotToken)
  }, 'Resume Bot server listening');

  // Verify credentials/API connectivity in the background. A sleeping or
  // temporarily unavailable ChatInLove backend must not prevent startup.
  getMe()
    .then(data => {
      const bot = data?.bot ?? data?.user ?? data?.data ?? data;
      logger.info({
        chatInLoveApiConnected: true,
        botId: bot?.id ?? bot?.botId ?? null,
        username: bot?.username ?? bot?.userName ?? null
      }, 'ChatInLove bot token and API connection verified');
    })
    .catch(error => {
      logger.error({
        error: error?.message,
        errorCode: error?.code,
        status: error?.response?.status,
        responseData: error?.response?.data,
        chatInLoveApiBaseUrl: config.chatInLoveBaseUrl
      }, 'ChatInLove startup verification failed; server will continue running');
    });
});

export { app, server };
