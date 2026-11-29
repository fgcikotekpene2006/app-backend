import { Prisma } from '@prisma/client';
import { describe, expect, it } from 'vitest';

import { HttpError } from './http-error.js';
import { mapPrismaError } from './prisma-errors.js';

function prismaError(
  code: string,
  meta?: Record<string, unknown>,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('boom', {
    code,
    clientVersion: '5.22.0',
    meta,
  });
}

describe('mapPrismaError', () => {
  it('maps a unique-constraint violation (P2002) to 409 Conflict', () => {
    const result = mapPrismaError(prismaError('P2002', { target: ['bank_ref'] }));
    expect(result).toBeInstanceOf(HttpError);
    expect(result?.status).toBe(409);
    expect(result?.message).toContain('bank_ref');
  });

  it('maps a missing-record error (P2025) to 404 Not Found', () => {
    const result = mapPrismaError(prismaError('P2025'));
    expect(result?.status).toBe(404);
  });

  it('maps a foreign-key violation (P2003) to 400 Bad Request', () => {
    const result = mapPrismaError(prismaError('P2003'));
    expect(result?.status).toBe(400);
  });

  it('returns null for an unrecognized Prisma error code', () => {
    expect(mapPrismaError(prismaError('P9999'))).toBeNull();
  });

  it('returns null for a non-Prisma error', () => {
    expect(mapPrismaError(new Error('plain error'))).toBeNull();
  });
});
