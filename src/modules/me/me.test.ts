import { afterEach, describe, expect, it, vi } from 'vitest';

import { HttpError } from '../../lib/http-error.js';

vi.mock('../../lib/auth-users.js', () => ({
  getEmailById: vi.fn().mockResolvedValue('grad@example.org'),
}));

const baseProfile = {
  id: 'u1',
  fullName: 'Jane Doe',
  arm: null,
  stream: null,
  house: null,
  profession: null,
  city: null,
  country: null,
  bio: null,
  phone: null,
  avatarPath: null,
  emailVisibility: 'members' as const,
  phoneVisibility: 'members' as const,
  cityVisibility: 'members' as const,
  professionVisibility: 'members' as const,
  status: 'active' as const,
};

vi.mock('./me.repository.js', () => ({
  findProfileById: vi.fn().mockResolvedValue(baseProfile),
  updateProfile: vi.fn().mockResolvedValue(baseProfile),
}));

const { getMe, updateMe } = await import('./me.service.js');
const meRepository = await import('./me.repository.js');

// Mock call history otherwise accumulates across tests in this file
// (the cache itself is cleared globally — see tests/setup.ts — but these
// vi.fn() call counts are not).
afterEach(() => {
  vi.clearAllMocks();
});

describe('me.service', () => {
  it('getMe joins email and shapes the profile', async () => {
    const profile = await getMe('u1');
    expect(profile).toMatchObject({ id: 'u1', email: 'grad@example.org', fullName: 'Jane Doe' });
  });

  it('getMe 404s when the profile row is missing', async () => {
    vi.mocked(meRepository.findProfileById).mockResolvedValueOnce(null);
    await expect(getMe('missing')).rejects.toThrow(HttpError);
  });

  it('updateMe writes through the repository then re-reads', async () => {
    await updateMe('u1', { fullName: 'Jane D.' });
    expect(meRepository.updateProfile).toHaveBeenCalledWith('u1', { fullName: 'Jane D.' });
  });

  it('caches getMe: a second call within the TTL does not hit the repository again', async () => {
    await getMe('u1');
    await getMe('u1');
    expect(meRepository.findProfileById).toHaveBeenCalledTimes(1);
  });

  it('updateMe invalidates the cache instead of serving stale data afterwards', async () => {
    await getMe('u1'); // populates the cache
    await updateMe('u1', { fullName: 'Jane D.' }); // must invalidate, then refill with fresh data
    await getMe('u1'); // should be served from updateMe's refill, not re-fetch

    // 1 (first getMe) + 1 (updateMe's internal re-read) = 2, never 1 (which
    // would mean updateMe served the pre-update cached value) or 3 (which
    // would mean the final getMe missed the cache updateMe just filled).
    expect(meRepository.findProfileById).toHaveBeenCalledTimes(2);
  });
});
