import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FAKE_MEMBERS, type FakeMember } from '../tests/setup.js';

vi.mock('./lib/jwt.js', () => ({
  verifySupabaseJwt: vi.fn(async (token: string) => {
    if (!(token in FAKE_MEMBERS)) {
      throw new Error('invalid token');
    }
    return { sub: token };
  }),
}));

vi.mock('./lib/prisma.js', () => ({
  prisma: {
    profile: {
      findUnique: vi.fn(({ where: { id } }: { where: { id: string } }) => {
        const member: FakeMember | undefined = FAKE_MEMBERS[id];
        return Promise.resolve(member ? { status: member.status } : null);
      }),
    },
    userRole: {
      findMany: vi.fn(({ where: { userId } }: { where: { userId: string } }) => {
        const member: FakeMember | undefined = FAKE_MEMBERS[userId];
        return Promise.resolve((member?.roles ?? []).map((role) => ({ role })));
      }),
    },
  },
}));

const { createApp } = await import('./app.js');

function bearer(userId: string): string {
  return `Bearer ${userId}`;
}

describe('health and openapi', () => {
  const app = createApp();

  it('GET /health returns ok without auth', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('GET /v1/openapi.json lists every module route', async () => {
    const res = await request(app).get('/v1/openapi.json');
    expect(res.status).toBe(200);
    const paths = Object.keys(res.body.paths);
    for (const path of [
      '/me',
      '/dashboard',
      '/members',
      '/connections',
      '/feed',
      '/events',
      '/albums',
      '/chapters',
      '/businesses',
      '/dues',
      '/activities',
      '/admin/requests/{id}',
    ]) {
      expect(paths).toContain(path);
    }
  });
});

describe('auth and permission gating', () => {
  const app = createApp();

  it('401s a /v1 route with no bearer token', async () => {
    const res = await request(app).get('/v1/members');
    expect(res.status).toBe(401);
  });

  it('403s a member calling an admin-only route', async () => {
    const res = await request(app)
      .patch('/v1/admin/requests/00000000-0000-0000-0000-000000000001')
      .set('Authorization', bearer('active-member'))
      .send({ decision: 'approved' });
    expect(res.status).toBe(403);
  });

  it('403s with MEMBER_SUSPENDED for a suspended member', async () => {
    const res = await request(app)
      .get('/v1/members')
      .set('Authorization', bearer('suspended-user'));
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('MEMBER_SUSPENDED');
  });
});

describe('pending-member gate', () => {
  const app = createApp();

  it('a pending user can call GET /v1/me', async () => {
    const res = await request(app).get('/v1/me').set('Authorization', bearer('pending-user'));
    // me.service hits the (mocked) repository for the profile row directly,
    // which this suite does not stub — the point here is only that the
    // pending-gate itself let the request through rather than 403ing it.
    expect(res.status).not.toBe(403);
  });

  it('every other /v1 route 403s a pending user with MEMBER_PENDING', async () => {
    const res = await request(app).get('/v1/members').set('Authorization', bearer('pending-user'));
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('MEMBER_PENDING');
  });
});

describe('members privacy filter end-to-end', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('GET /v1/members never returns a field whose visibility is hidden', async () => {
    vi.doMock('./modules/members/members.repository.js', () => ({
      findMembers: vi.fn().mockResolvedValue([
        {
          id: 'target-member',
          fullName: 'Jane Doe',
          arm: null,
          stream: null,
          house: null,
          profession: null,
          city: null,
          country: null,
          bio: null,
          phone: '+2340000000',
          avatarPath: null,
          emailVisibility: 'members',
          phoneVisibility: 'hidden',
          cityVisibility: 'members',
          professionVisibility: 'members',
          status: 'active',
        },
      ]),
      findMemberById: vi.fn(),
    }));
    vi.doMock('./lib/auth-users.js', () => ({
      getEmailsByIds: vi.fn().mockResolvedValue(new Map()),
      getEmailById: vi.fn().mockResolvedValue(null),
    }));

    const { createApp: createIsolatedApp } = await import('./app.js');
    const isolatedApp = createIsolatedApp();

    const res = await request(isolatedApp)
      .get('/v1/members')
      .set('Authorization', bearer('active-member'));

    expect(res.status).toBe(200);
    expect(res.body.members[0]).not.toHaveProperty('phone');
  });
});
