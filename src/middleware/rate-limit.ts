import rateLimit from 'express-rate-limit';
import type { Request } from 'express';

export const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request): string => req.auth?.userId ?? req.ip ?? 'unknown',
});
