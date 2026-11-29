import { beforeEach, describe, expect, it, vi } from 'vitest';

const pendingRequest = { id: 'req-1', userId: 'user-1', status: 'pending' as const };
const approvedRequest = { ...pendingRequest, status: 'approved' as const };

const approveMembershipRequest = vi.fn().mockResolvedValue(approvedRequest);
const rejectMembershipRequest = vi
  .fn()
  .mockResolvedValue({ ...pendingRequest, status: 'rejected' });
const findMembershipRequestById = vi.fn().mockResolvedValue(pendingRequest);

vi.mock('./admin.repository.js', () => ({
  findMembershipRequestById,
  approveMembershipRequest,
  rejectMembershipRequest,
}));

const logActivity = vi.fn().mockResolvedValue(undefined);
vi.mock('../../lib/audit.js', () => ({ logActivity }));

const send = vi.fn().mockResolvedValue('job-1');
vi.mock('../../lib/queue.js', () => ({ send }));

vi.mock('../../lib/auth-users.js', () => ({
  getEmailById: vi.fn().mockResolvedValue('grad@example.org'),
}));

const invalidateMemberCache = vi.fn();
vi.mock('../../middleware/load-member.js', () => ({ invalidateMemberCache }));

const { reviewMembershipRequest } = await import('./admin.service.js');

describe('admin.service reviewMembershipRequest', () => {
  beforeEach(() => {
    // Clear call history (not the mockResolvedValue implementations set
    // above) so "not.toHaveBeenCalled" assertions aren't polluted by
    // earlier tests in this file.
    vi.clearAllMocks();
    findMembershipRequestById.mockResolvedValue(pendingRequest);
    approveMembershipRequest.mockResolvedValue(approvedRequest);
    rejectMembershipRequest.mockResolvedValue({ ...pendingRequest, status: 'rejected' });
    send.mockResolvedValue('job-1');
  });

  it('approving sets status active, adds the member role, logs activity and emails approval', async () => {
    const result = await reviewMembershipRequest('reviewer-1', 'req-1', { decision: 'approved' });

    expect(approveMembershipRequest).toHaveBeenCalledWith('req-1', 'reviewer-1', undefined);
    expect(invalidateMemberCache).toHaveBeenCalledWith('user-1');
    expect(logActivity).toHaveBeenCalledWith(
      'reviewer-1',
      'membership.approved',
      'membership_request',
      'req-1',
      false,
    );
    expect(send).toHaveBeenCalledWith(
      'send-email',
      expect.objectContaining({ to: 'grad@example.org', template: 'approved' }),
    );
    expect(result.status).toBe('approved');
  });

  it('replaying the same decision on an already-reviewed request is idempotent, not an error', async () => {
    findMembershipRequestById.mockResolvedValueOnce(approvedRequest);

    const result = await reviewMembershipRequest('reviewer-1', 'req-1', { decision: 'approved' });

    expect(result).toBe(approvedRequest);
    // A replay must not re-run side effects — no duplicate activity_log
    // entry or a second approval email for the same decision.
    expect(approveMembershipRequest).not.toHaveBeenCalled();
    expect(logActivity).not.toHaveBeenCalled();
  });

  it('409s a conflicting decision on an already-reviewed request', async () => {
    findMembershipRequestById.mockResolvedValueOnce(approvedRequest);

    await expect(
      reviewMembershipRequest('reviewer-1', 'req-1', { decision: 'rejected' }),
    ).rejects.toMatchObject({ status: 409 });
    expect(rejectMembershipRequest).not.toHaveBeenCalled();
  });
});
