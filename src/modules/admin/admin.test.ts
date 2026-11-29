import { beforeEach, describe, expect, it, vi } from 'vitest';

const pendingRequest = { id: 'req-1', userId: 'user-1', status: 'pending' as const };
const approvedRequest = { ...pendingRequest, status: 'approved' as const };

const findMembershipRequestById = vi.fn();
const approveMembershipRequest = vi.fn();
const rejectMembershipRequest = vi.fn();
const findBusinessById = vi.fn();
const reviewBusinessRepo = vi.fn();
const findReportById = vi.fn();
const reviewReportRepo = vi.fn();
const findPayments = vi.fn();
const findPaymentById = vi.fn();
const recordPaymentRepo = vi.fn();
const updatePaymentStatus = vi.fn();
const setRolesRepo = vi.fn();
const findAllSettings = vi.fn();
const upsertSettingRepo = vi.fn();
const findAuditLog = vi.fn();

vi.mock('./admin.repository.js', () => ({
  findMembershipRequestById,
  approveMembershipRequest,
  rejectMembershipRequest,
  findBusinessById,
  reviewBusiness: reviewBusinessRepo,
  findReportById,
  reviewReport: reviewReportRepo,
  findPayments,
  findPaymentById,
  recordPayment: recordPaymentRepo,
  updatePaymentStatus,
  setRoles: setRolesRepo,
  findAllSettings,
  upsertSetting: upsertSettingRepo,
  findAuditLog,
}));

const logActivity = vi.fn();
vi.mock('../../lib/audit.js', () => ({ logActivity }));

const send = vi.fn();
vi.mock('../../lib/queue.js', () => ({ send }));

const getEmailById = vi.fn();
vi.mock('../../lib/auth-users.js', () => ({ getEmailById }));

const invalidateMemberCache = vi.fn();
vi.mock('../../middleware/load-member.js', () => ({ invalidateMemberCache }));

const {
  getAudit,
  getSettings,
  listPayments,
  putSetting,
  recordPayment,
  reviewBusiness,
  reviewMembershipRequest,
  reviewPayment,
  reviewReport,
  updateRoles,
} = await import('./admin.service.js');

const REVIEWER = 'reviewer-1';

beforeEach(() => {
  vi.clearAllMocks();
  findMembershipRequestById.mockResolvedValue(pendingRequest);
  approveMembershipRequest.mockResolvedValue(approvedRequest);
  rejectMembershipRequest.mockResolvedValue({ ...pendingRequest, status: 'rejected' });
  send.mockResolvedValue('job-1');
  getEmailById.mockResolvedValue('grad@example.org');
});

describe('reviewMembershipRequest', () => {
  it('approving sets status active, adds the member role, logs activity and emails approval', async () => {
    const result = await reviewMembershipRequest(REVIEWER, 'req-1', { decision: 'approved' });

    expect(approveMembershipRequest).toHaveBeenCalledWith('req-1', REVIEWER, undefined);
    expect(invalidateMemberCache).toHaveBeenCalledWith('user-1');
    expect(logActivity).toHaveBeenCalledWith(
      REVIEWER,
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

    const result = await reviewMembershipRequest(REVIEWER, 'req-1', { decision: 'approved' });

    expect(result).toBe(approvedRequest);
    expect(approveMembershipRequest).not.toHaveBeenCalled();
    expect(logActivity).not.toHaveBeenCalled();
  });

  it('409s a conflicting decision on an already-reviewed request', async () => {
    findMembershipRequestById.mockResolvedValueOnce(approvedRequest);

    await expect(
      reviewMembershipRequest(REVIEWER, 'req-1', { decision: 'rejected' }),
    ).rejects.toMatchObject({ status: 409 });
    expect(rejectMembershipRequest).not.toHaveBeenCalled();
  });
});

describe('reviewBusiness', () => {
  it('404s a business that does not exist', async () => {
    findBusinessById.mockResolvedValue(null);
    await expect(reviewBusiness(REVIEWER, 'ghost', { decision: 'approved' })).rejects.toMatchObject(
      { status: 404 },
    );
  });

  it('approves a pending business and logs activity', async () => {
    findBusinessById.mockResolvedValue({ id: 'b1', status: 'pending' });
    reviewBusinessRepo.mockResolvedValue({ id: 'b1', status: 'approved' });

    const result = await reviewBusiness(REVIEWER, 'b1', { decision: 'approved' });

    expect(reviewBusinessRepo).toHaveBeenCalledWith('b1', REVIEWER, 'approved');
    expect(logActivity).toHaveBeenCalledWith(
      REVIEWER,
      'business.approved',
      'business',
      'b1',
      false,
    );
    expect(result).toEqual({ id: 'b1', status: 'approved' });
  });

  it('replaying the same decision is idempotent', async () => {
    findBusinessById.mockResolvedValue({ id: 'b1', status: 'approved' });
    const result = await reviewBusiness(REVIEWER, 'b1', { decision: 'approved' });
    expect(reviewBusinessRepo).not.toHaveBeenCalled();
    expect(result.status).toBe('approved');
  });

  it('409s a conflicting decision', async () => {
    findBusinessById.mockResolvedValue({ id: 'b1', status: 'approved' });
    await expect(reviewBusiness(REVIEWER, 'b1', { decision: 'rejected' })).rejects.toMatchObject({
      status: 409,
    });
  });
});

describe('reviewReport', () => {
  it('404s a report that does not exist', async () => {
    findReportById.mockResolvedValue(null);
    await expect(reviewReport(REVIEWER, 'ghost', { decision: 'actioned' })).rejects.toMatchObject({
      status: 404,
    });
  });

  it('actions an open report', async () => {
    findReportById.mockResolvedValue({ id: 'rep-1', status: 'open' });
    reviewReportRepo.mockResolvedValue({ id: 'rep-1', status: 'actioned' });

    await reviewReport(REVIEWER, 'rep-1', { decision: 'actioned' });

    expect(reviewReportRepo).toHaveBeenCalledWith('rep-1', REVIEWER, 'actioned');
    expect(logActivity).toHaveBeenCalledWith(REVIEWER, 'report.actioned', 'report', 'rep-1', false);
  });
});

describe('payments', () => {
  it('lists payments filtered by status', async () => {
    findPayments.mockResolvedValue([
      {
        id: 'p1',
        memberId: 'm1',
        amountKobo: 1000n,
        bankRef: 'r1',
        source: 'member',
        status: 'pending',
      },
    ]);
    const result = await listPayments({ status: 'pending' });
    expect(findPayments).toHaveBeenCalledWith('pending');
    expect(result[0]).toMatchObject({ amountKobo: '1000' });
  });

  it('records a finance payment as confirmed immediately', async () => {
    recordPaymentRepo.mockResolvedValue({
      id: 'p2',
      memberId: 'm1',
      amountKobo: 500000n,
      bankRef: 'r2',
      source: 'finance',
      status: 'confirmed',
    });

    const result = await recordPayment(REVIEWER, {
      memberId: 'm1',
      amountKobo: '500000',
      bankRef: 'r2',
    });

    expect(recordPaymentRepo).toHaveBeenCalledWith(
      expect.objectContaining({ memberId: 'm1', amountKobo: 500000n, recordedBy: REVIEWER }),
    );
    expect(logActivity).toHaveBeenCalledWith(REVIEWER, 'payment.recorded', 'payment', 'p2', false);
    expect(result.status).toBe('confirmed');
  });

  it('404s reviewing a payment that does not exist', async () => {
    findPaymentById.mockResolvedValue(null);
    await expect(reviewPayment(REVIEWER, 'ghost', { decision: 'confirmed' })).rejects.toMatchObject(
      { status: 404 },
    );
  });

  it('confirming a pending payment emails the member', async () => {
    findPaymentById.mockResolvedValue({
      id: 'p3',
      memberId: 'm1',
      amountKobo: 1_000_000n,
      bankRef: 'r3',
      source: 'member',
      status: 'pending',
    });
    updatePaymentStatus.mockResolvedValue({
      id: 'p3',
      memberId: 'm1',
      amountKobo: 1_000_000n,
      bankRef: 'r3',
      source: 'member',
      status: 'confirmed',
    });

    await reviewPayment(REVIEWER, 'p3', { decision: 'confirmed' });

    expect(updatePaymentStatus).toHaveBeenCalledWith('p3', 'confirmed', REVIEWER);
    expect(send).toHaveBeenCalledWith(
      'send-email',
      expect.objectContaining({ to: 'grad@example.org', template: 'payment-confirmed' }),
    );
  });

  it('replaying the same decision on a reviewed payment is idempotent', async () => {
    findPaymentById.mockResolvedValue({
      id: 'p4',
      memberId: 'm1',
      amountKobo: 1n,
      bankRef: 'r4',
      source: 'member',
      status: 'confirmed',
    });
    await reviewPayment(REVIEWER, 'p4', { decision: 'confirmed' });
    expect(updatePaymentStatus).not.toHaveBeenCalled();
  });
});

describe('updateRoles', () => {
  it('replaces roles and invalidates member/me caches', async () => {
    const result = await updateRoles(REVIEWER, { userId: 'user-2', roles: ['member', 'finance'] });

    expect(setRolesRepo).toHaveBeenCalledWith('user-2', ['member', 'finance'], REVIEWER);
    expect(invalidateMemberCache).toHaveBeenCalledWith('user-2');
    expect(logActivity).toHaveBeenCalledWith(
      REVIEWER,
      'roles.updated',
      'user_role',
      'user-2',
      false,
    );
    expect(result).toEqual({ userId: 'user-2', roles: ['member', 'finance'] });
  });
});

describe('settings', () => {
  it('shapes settings rows into a key->value map', async () => {
    findAllSettings.mockResolvedValue([{ key: 'verification_questions', value: ['q1', 'q2'] }]);
    const result = await getSettings();
    expect(result).toEqual({ verification_questions: ['q1', 'q2'] });
  });

  it('upserts a setting and logs activity', async () => {
    findAllSettings.mockResolvedValue([{ key: 'foo', value: 'bar' }]);
    await putSetting(REVIEWER, 'foo', 'bar');
    expect(upsertSettingRepo).toHaveBeenCalledWith('foo', 'bar', REVIEWER);
    expect(logActivity).toHaveBeenCalledWith(REVIEWER, 'settings.updated', 'setting', 'foo', false);
  });
});

describe('getAudit', () => {
  it('shapes activity_log rows', async () => {
    findAuditLog.mockResolvedValue([
      {
        id: 'a1',
        actorId: 'u1',
        action: 'membership.approved',
        entity: 'membership_request',
        entityId: 'req-1',
        isPublic: false,
        at: new Date('2026-11-29T00:00:00Z'),
      },
    ]);
    const result = await getAudit({ limit: 100 });
    expect(findAuditLog).toHaveBeenCalledWith(100);
    expect(result[0]).toMatchObject({ id: 'a1', action: 'membership.approved' });
  });
});
