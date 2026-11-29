import { Prisma } from '@prisma/client';

import { HttpError } from './http-error.js';

/**
 * Translates Prisma's known request errors into the API's HttpError shape,
 * so a unique-constraint violation, missing-record update, or dangling
 * foreign key renders as a meaningful 4xx instead of leaking as a generic
 * 500. Returns null for anything it doesn't recognize, so the caller can
 * fall through to its own handling.
 */
export function mapPrismaError(error: unknown): HttpError | null {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
    return null;
  }

  switch (error.code) {
    case 'P2002': {
      const target = error.meta?.target;
      const field = Array.isArray(target) ? target.join(', ') : 'field';
      return HttpError.conflict(`A record with this ${field} already exists`);
    }
    case 'P2025':
      return HttpError.notFound('Record not found');
    case 'P2003':
      return HttpError.badRequest('Related record does not exist');
    default:
      return null;
  }
}
