// Runs before every test file (see vitest.config.ts). Provides a valid,
// fully-synthetic environment so src/config/env.ts validation passes
// without a real Supabase project or database.

import { afterEach } from 'vitest';

import { cache, type InMemoryCacheStore } from '../src/lib/cache.js';

process.env.NODE_ENV ??= 'test';
process.env.PORT ??= '4000';
process.env.APP_URL ??= 'http://localhost:3000';
process.env.DATABASE_URL ??= 'postgresql://user:pass@localhost:5432/test?schema=public';
process.env.DIRECT_URL ??= 'postgresql://user:pass@localhost:5432/test?schema=public';
process.env.SUPABASE_URL ??= 'https://example.supabase.co';
process.env.SUPABASE_JWKS_URL ??= 'https://example.supabase.co/auth/v1/.well-known/jwks.json';
process.env.SUPABASE_SERVICE_ROLE_KEY ??= 'test-service-role-key';
process.env.AUTH_HOOK_SECRET ??= 'test-hook-secret';
process.env.RESEND_API_KEY ??= 'test-resend-key';
process.env.EMAIL_FROM ??= "FGC '06 Network <no-reply@example.org>";
process.env.TZ ??= 'Africa/Lagos';

/** A minimal, deterministic fake profile/role fixture shared by tests that mock prisma. */
export interface FakeMember {
  id: string;
  status: 'pending' | 'active' | 'suspended';
  roles: Array<'member' | 'admin' | 'finance' | 'super'>;
}

export const FAKE_MEMBERS: Record<string, FakeMember> = {
  'pending-user': { id: 'pending-user', status: 'pending', roles: [] },
  'active-member': { id: 'active-member', status: 'active', roles: ['member'] },
  'suspended-user': { id: 'suspended-user', status: 'suspended', roles: ['member'] },
  'admin-user': { id: 'admin-user', status: 'active', roles: ['admin'] },
};

// src/lib/cache.ts's singleton is real (not mocked) in every test file, so
// a cached value from one test can otherwise leak into the next test that
// happens to compute the same cache key against different mocked data.
// Clearing it globally here means no individual test file has to
// remember to do this itself.
afterEach(() => {
  (cache as InMemoryCacheStore).clear();
});
