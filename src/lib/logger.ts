import pino from 'pino';

import { env } from '../config/env.js';

// No secrets or PII (emails, phone numbers, tokens) are ever passed to the
// logger — only ids, routes, status codes and timings.
export const logger = pino({
  level: env.NODE_ENV === 'test' ? 'silent' : env.NODE_ENV === 'production' ? 'info' : 'debug',
  redact: ['req.headers.authorization', 'req.headers.cookie'],
});
