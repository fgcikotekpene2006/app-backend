import { afterEach, describe, expect, it, vi } from 'vitest';

const hiddenPhoneProfile = {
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
  emailVisibility: 'members' as const,
  phoneVisibility: 'hidden' as const,
  cityVisibility: 'members' as const,
  professionVisibility: 'members' as const,
  status: 'active' as const,
};

vi.mock('../../lib/auth-users.js', () => ({
  getEmailsByIds: vi.fn().mockResolvedValue(new Map()),
}));

vi.mock('./members.repository.js', () => ({
  findMembers: vi.fn().mockResolvedValue([hiddenPhoneProfile]),
  findMemberById: vi.fn().mockResolvedValue(hiddenPhoneProfile),
}));

const { getMember, listMembers } = await import('./members.service.js');
const membersRepository = await import('./members.repository.js');

// Mock call history otherwise accumulates across tests in this file
// (the cache itself is cleared globally — see tests/setup.ts — but these
// vi.fn() call counts are not).
afterEach(() => {
  vi.clearAllMocks();
});

describe('members.service privacy filtering', () => {
  it('GET /members never returns a field whose visibility is hidden', async () => {
    const otherViewer = { id: 'someone-else', roles: ['member'] as const };
    const [member] = await listMembers(otherViewer, {});
    expect(member).not.toHaveProperty('phone');
  });

  it('GET /members/:id also redacts hidden fields for other viewers', async () => {
    const otherViewer = { id: 'someone-else', roles: ['member'] as const };
    const member = await getMember(otherViewer, 'target-member');
    expect(member).not.toHaveProperty('phone');
  });

  it('the profile owner still sees their own hidden fields', async () => {
    const self = { id: 'target-member', roles: ['member'] as const };
    const member = await getMember(self, 'target-member');
    expect(member).toHaveProperty('phone', '+2340000000');
  });

  it('staff with the approve permission see hidden fields too', async () => {
    const staff = { id: 'admin-1', roles: ['admin'] as const };
    const member = await getMember(staff, 'target-member');
    expect(member).toHaveProperty('phone', '+2340000000');
  });
});

describe('members.service caching', () => {
  const viewer = { id: 'someone-else', roles: ['member'] as const };

  it('caches listMembers: a repeated identical query does not hit the repository again', async () => {
    await listMembers(viewer, {});
    await listMembers(viewer, {});
    expect(membersRepository.findMembers).toHaveBeenCalledTimes(1);
  });

  it('a different query is a separate cache entry and does hit the repository', async () => {
    await listMembers(viewer, {});
    await listMembers(viewer, { q: 'jane' });
    expect(membersRepository.findMembers).toHaveBeenCalledTimes(2);
  });

  it('caches getMember: a repeated lookup of the same id does not hit the repository again', async () => {
    await getMember(viewer, 'target-member');
    await getMember(viewer, 'target-member');
    expect(membersRepository.findMemberById).toHaveBeenCalledTimes(1);
  });

  it('the cache is shared across viewers — privacy filtering still runs fresh per call', async () => {
    const self = { id: 'target-member', roles: ['member'] as const };

    const forStranger = await getMember(viewer, 'target-member');
    const forSelf = await getMember(self, 'target-member');

    // Same cached row, but applyVisibility ran again for each viewer.
    expect(membersRepository.findMemberById).toHaveBeenCalledTimes(1);
    expect(forStranger).not.toHaveProperty('phone');
    expect(forSelf).toHaveProperty('phone', '+2340000000');
  });
});
