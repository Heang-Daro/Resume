import express from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { config } from './config.js';
import { logger } from './logger.js';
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
app.listen(config.port, () => logger.info({ port: config.port, environment: config.nodeEnv }, 'Resume Bot server listening'));
