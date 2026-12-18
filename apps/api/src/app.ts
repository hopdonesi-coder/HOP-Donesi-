import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import Fastify, { type preHandlerHookHandler } from 'fastify';
import { registerOrderRoutes } from './orders.js';

export async function buildApp(options: { authPreHandler?: preHandlerHookHandler } = {}) {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL ?? 'info',
      redact: ['req.headers.authorization', 'req.headers.cookie'],
    },
    trustProxy: true,
  });

  app.decorateRequest('authContext', null);

  const origins = (process.env.CORS_ORIGIN ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  await app.register(helmet);
  await app.register(cors, {
    origin: origins.length > 0 ? origins : false,
    credentials: true,
  });

  app.get('/health/live', async () => ({ status: 'ok', service: 'hop-api' }));
  app.get('/health/ready', async (_request, reply) =>
    reply.code(200).send({ status: 'ready', service: 'hop-api' }),
  );

  await registerOrderRoutes(app, options.authPreHandler);

  return app;
}
