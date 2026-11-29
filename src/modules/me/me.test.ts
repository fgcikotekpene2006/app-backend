import { describe, expect, it, vi } from 'vitest';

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
});
