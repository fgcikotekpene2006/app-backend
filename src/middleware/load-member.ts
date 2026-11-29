import type { NextFunction, Request, Response } from 'express';

import { prisma } from '../lib/prisma.js';
import { HttpError } from '../lib/http-error.js';
import type { MemberContext } from '../types/express.js';

const CACHE_TTL_MS = 60_000;
const cache = new Map<string, { value: MemberContext; expiresAt: number }>();

async function fetchMember(userId: string): Promise<MemberContext> {
  const [profile, roleRows] = await Promise.all([
    prisma.profile.findUnique({ where: { id: userId }, select: { status: true } }),
    prisma.userRole.findMany({ where: { userId }, select: { role: true } }),
  ]);

  return {
    id: userId,
    status: profile?.status ?? 'pending',
    roles: roleRows.map((row) => row.role),
  };
}

async function loadMemberCached(userId: string): Promise<MemberContext> {
  const cached = cache.get(userId);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }
  const value = await fetchMember(userId);
  cache.set(userId, { value, expiresAt: Date.now() + CACHE_TTL_MS });
  return value;
}

/** Invalidates the cached member record, e.g. right after a role or status change. */
export function invalidateMemberCache(userId: string): void {
  cache.delete(userId);
}

function isGetMe(req: Request): boolean {
  return req.method === 'GET' && req.path === '/me';
}

export async function loadMember(req: Request, _res: Response, next: NextFunction): Promise<void> {
  if (!req.auth) {
    next(HttpError.unauthorized());
    return;
  }

  try {
    const member = await loadMemberCached(req.auth.userId);
    req.member = member;

    if (member.status === 'suspended') {
      next(HttpError.forbidden('MEMBER_SUSPENDED', 'Your membership has been suspended'));
      return;
    }

    if (member.status === 'pending' && !isGetMe(req)) {
      next(
        HttpError.forbidden('MEMBER_PENDING', 'Your membership request is still pending review'),
      );
      return;
    }

    next();
  } catch (error) {
    next(error);
  }
}
