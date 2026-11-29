import { describe, expect, it, vi } from 'vitest';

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
