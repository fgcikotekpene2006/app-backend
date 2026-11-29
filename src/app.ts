import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';

import './lib/money.js';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { generateOpenApiDocument } from './lib/openapi.js';
import { errorHandler } from './middleware/error-handler.js';
import { loadMember } from './middleware/load-member.js';
import { notFound } from './middleware/not-found.js';
import { rateLimiter } from './middleware/rate-limit.js';
import { requireAuth } from './middleware/require-auth.js';
import { authHooksRouter } from './modules/auth-hooks/auth-hooks.routes.js';
import { mountModuleRoutes } from './routes.js';

export function createApp(): Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(pinoHttp({ logger }));
  app.use(helmet());
  app.use(
    cors({
      origin: env.APP_URL,
      credentials: false,
      allowedHeaders: ['Authorization', 'Content-Type'],
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(rateLimiter);

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/v1/openapi.json', (_req, res) => {
    res.json(generateOpenApiDocument());
  });

  // Supabase access-token hook — secret-verified, not a member-auth route.
  app.use('/hooks/auth', authHooksRouter);

  const v1 = express.Router();
  v1.use(requireAuth, loadMember);
  mountModuleRoutes(v1);
  app.use('/v1', v1);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
