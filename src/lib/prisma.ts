import { PrismaClient } from '@prisma/client';

import { env } from '../config/env.js';

// Singleton PrismaClient — only this file and *.repository.ts files may
// import @prisma/client (enforced by eslint.config.js).
export const prisma = new PrismaClient({
  log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});
