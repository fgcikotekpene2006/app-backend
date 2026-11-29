import { describe, expect, it, vi } from 'vitest';

vi.mock('./auth-hooks.repository.js', () => ({
  getMemberStatusAndRoles: vi
    .fn()
    .mockResolvedValue({ status: 'active', roles: ['member', 'admin'] }),
}));

const { buildClaims } = await import('./auth-hooks.service.js');

describe('auth-hooks.service', () => {
  it('builds claims with app_status and app_roles, keeping existing claims', async () => {
    const claims = await buildClaims('u1', { email: 'grad@example.org' });
    expect(claims).toEqual({
      email: 'grad@example.org',
      app_status: 'active',
      app_roles: ['member', 'admin'],
    });
  });
});
