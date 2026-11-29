import { afterEach, describe, expect, it, vi } from 'vitest';

const countActiveMembers = vi.fn();
const countChapters = vi.fn();
const countApprovedBusinesses = vi.fn();
const countUpcomingEvents = vi.fn();
const countPendingMembershipRequests = vi.fn();
const countPendingPayments = vi.fn();
const findLatestAnnouncement = vi.fn();
const findUpcomingEventsBrief = vi.fn();
const findPublicActivity = vi.fn();

vi.mock('./dashboard.repository.js', () => ({
  countActiveMembers,
  countChapters,
  countApprovedBusinesses,
  countUpcomingEvents,
  countPendingMembershipRequests,
  countPendingPayments,
  findLatestAnnouncement,
  findUpcomingEventsBrief,
  findPublicActivity,
}));

const { getDashboard } = await import('./dashboard.service.js');

const member = { id: 'member-1', roles: ['member'] as const };
const admin = { id: 'admin-1', roles: ['admin'] as const };
const finance = { id: 'finance-1', roles: ['finance'] as const };

function mockBaseCounts(): void {
  countActiveMembers.mockResolvedValue(120);
  countChapters.mockResolvedValue(8);
  countApprovedBusinesses.mockResolvedValue(15);
  countUpcomingEvents.mockResolvedValue(3);
  findLatestAnnouncement.mockResolvedValue({ body: 'Welcome back!' });
  findUpcomingEventsBrief.mockResolvedValue([{ id: 'e1', title: 'Reunion' }]);
  findPublicActivity.mockResolvedValue([
    { action: 'membership.approved', at: new Date('2026-11-29T00:00:00Z') },
  ]);
}

afterEach(() => {
  vi.clearAllMocks();
});

describe('getDashboard', () => {
  it('shapes the base counts and shared sections for a regular member', async () => {
    mockBaseCounts();
    const dashboard = await getDashboard(member);

    expect(dashboard.counts).toEqual({
      members: 120,
      chapters: 8,
      businesses: 15,
      upcomingEvents: 3,
    });
    expect(dashboard.announcement).toBe('Welcome back!');
    expect(dashboard.upcomingEvents).toEqual([{ id: 'e1', title: 'Reunion' }]);
    expect(dashboard.publicActivity[0]).toMatchObject({ action: 'membership.approved' });
  });

  it('does not query role-scoped counts for a regular member', async () => {
    mockBaseCounts();
    await getDashboard(member);
    expect(countPendingMembershipRequests).not.toHaveBeenCalled();
    expect(countPendingPayments).not.toHaveBeenCalled();
  });

  it('adds pendingMembershipRequests for staff with the approve permission', async () => {
    mockBaseCounts();
    countPendingMembershipRequests.mockResolvedValue(4);
    const dashboard = await getDashboard(admin);
    expect(dashboard.counts.pendingMembershipRequests).toBe(4);
    expect(dashboard.counts.pendingPayments).toBeUndefined();
  });

  it('adds pendingPayments for finance staff', async () => {
    mockBaseCounts();
    countPendingPayments.mockResolvedValue(7);
    const dashboard = await getDashboard(finance);
    expect(dashboard.counts.pendingPayments).toBe(7);
    expect(dashboard.counts.pendingMembershipRequests).toBeUndefined();
  });

  it('caches the base block across viewers', async () => {
    mockBaseCounts();
    await getDashboard(member);
    await getDashboard({ id: 'member-2', roles: ['member'] });
    expect(countActiveMembers).toHaveBeenCalledTimes(1);
  });
});
