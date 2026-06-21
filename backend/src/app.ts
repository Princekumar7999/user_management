import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { createUserRouter } from './routes/user.routes.js';
import { errorHandler } from './middleware/error-handler.js';
import { notFound } from './middleware/not-found.js';
import type { UserService } from './services/user.service.js';

export const createApp = (service?: UserService) => {
  const app = express();

  app.use(cors({ origin: env.corsOrigin }));
  app.use(express.json({ limit: '1mb' }));
  app.get('/healthz', (_request, response) => {
    response.status(200).json({ status: 'ok' });
  });
  app.use('/api/users', createUserRouter(service));
  app.use(notFound);
  app.use(errorHandler);

  return app;
};