import {
  approvedTemplate,
  paymentConfirmedTemplate,
  rejectedTemplate,
} from '../../lib/email/templates/index.js';
import { getEmailById } from '../../lib/auth-users.js';
import { logActivity } from '../../lib/audit.js';
import { cache } from '../../lib/cache.js';
import {
  MEMBERS_LIST_CACHE_PREFIX,
  memberDetailCacheKey,
  meCacheKey,
} from '../../lib/cache-keys.js';
import { HttpError } from '../../lib/http-error.js';
import { koboToNaira, parseKobo } from '../../lib/money.js';
import { send } from '../../lib/queue.js';
import { invalidateMemberCache } from '../../middleware/load-member.js';
import * as adminRepository from './admin.repository.js';
import type {
  AdminPayment,
  AuditQuery,
  BusinessReviewResult,
  PaymentsQuery,
  RecordPaymentBody,
  ReportReviewResult,
  ReviewBusinessBody,
  ReviewPaymentBody,
  ReviewReportBody,
  ReviewRequestBody,
  UpdateRolesBody,
} from './admin.schemas.js';

export async function reviewMembershipRequest(
  reviewerId: string,
  requestId: string,
  body: ReviewRequestBody,
) {
  const existing = await adminRepository.findMembershipRequestById(requestId);
  if (!existing) {
    throw HttpError.notFound('Membership request not found');
  }
  if (existing.status !== 'pending') {
    // Idempotent replay: a client retrying the same decision (e.g. after
    // a timed-out response whose write actually succeeded) gets the
    // current record back, not an error. Only a genuinely conflicting
    // decision — someone trying to flip an already-reviewed request the
    // other way — is a real error, and a 409 rather than a 400: the
    // request itself was well-formed, it just can't apply right now.
    if (existing.status === body.decision) {
      return existing;
    }
    throw HttpError.conflict(
      `Membership request was already ${existing.status}; cannot change it to ${body.decision}`,
    );
  }

  if (body.decision === 'approved') {
    const request = await adminRepository.approveMembershipRequest(
      requestId,
      reviewerId,
      body.note,
    );
    await Promise.all([
      invalidateMemberCache(request.userId),
      cache.delete(meCacheKey(request.userId)),
      cache.delete(memberDetailCacheKey(request.userId)),
      // Approval is the only thing that can change which members a search
      // matches (status: pending -> active), so every cached search page
      // is potentially stale now.
      cache.deleteByPrefix(MEMBERS_LIST_CACHE_PREFIX),
    ]);
    await logActivity(reviewerId, 'membership.approved', 'membership_request', requestId, false);

    const email = await getEmailById(request.userId);
    if (email) {
      const { subject, html } = approvedTemplate('member');
      await send('send-email', { to: email, template: 'approved', data: { subject, html } });
    }
    return request;
  }

  const request = await adminRepository.rejectMembershipRequest(requestId, reviewerId, body.note);
  await logActivity(reviewerId, 'membership.rejected', 'membership_request', requestId, false);

  const email = await getEmailById(request.userId);
  if (email) {
    const { subject, html } = rejectedTemplate('member', body.note);
    await send('send-email', { to: email, template: 'rejected', data: { subject, html } });
  }
  return request;
}

export async function enqueuePaymentsExport(requestedBy: string): Promise<string | null> {
  return send('report-export', { requestedBy, kind: 'payments', format: 'csv' });
}

const BUSINESSES_CACHE_PREFIX = 'businesses:list:';

export async function reviewBusiness(
  reviewerId: string,
  businessId: string,
  body: ReviewBusinessBody,
): Promise<BusinessReviewResult> {
  const existing = await adminRepository.findBusinessById(businessId);
  if (!existing) {
    throw HttpError.notFound('Business not found');
  }
  if (existing.status !== 'pending') {
    if (existing.status === body.decision) {
      return { id: existing.id, status: existing.status };
    }
    throw HttpError.conflict(
      `Business was already ${existing.status}; cannot change it to ${body.decision}`,
    );
  }

  const business = await adminRepository.reviewBusiness(businessId, reviewerId, body.decision);
  await cache.deleteByPrefix(BUSINESSES_CACHE_PREFIX);
  await logActivity(reviewerId, `business.${body.decision}`, 'business', businessId, false);
  return { id: business.id, status: business.status };
}

export async function reviewReport(
  reviewerId: string,
  reportId: string,
  body: ReviewReportBody,
): Promise<ReportReviewResult> {
  const existing = await adminRepository.findReportById(reportId);
  if (!existing) {
    throw HttpError.notFound('Report not found');
  }
  if (existing.status !== 'open') {
    if (existing.status === body.decision) {
      return { id: existing.id, status: existing.status };
    }
    throw HttpError.conflict(
      `Report was already ${existing.status}; cannot change it to ${body.decision}`,
    );
  }

  const report = await adminRepository.reviewReport(reportId, reviewerId, body.decision);
  await logActivity(reviewerId, `report.${body.decision}`, 'report', reportId, false);
  return { id: report.id, status: report.status };
}

function shapePayment(payment: {
  id: string;
  memberId: string;
  amountKobo: bigint;
  bankRef: string;
  source: string;
  status: string;
}): AdminPayment {
  return {
    id: payment.id,
    memberId: payment.memberId,
    amountKobo: payment.amountKobo.toString(),
    bankRef: payment.bankRef,
    source: payment.source as AdminPayment['source'],
    status: payment.status as AdminPayment['status'],
  };
}

export async function listPayments(query: PaymentsQuery): Promise<AdminPayment[]> {
  const payments = await adminRepository.findPayments(query.status);
  return payments.map(shapePayment);
}

/** bankRef is unique — a duplicate submission is a 409 via the global Prisma-error mapping. */
export async function recordPayment(
  reviewerId: string,
  body: RecordPaymentBody,
): Promise<AdminPayment> {
  const payment = await adminRepository.recordPayment({
    memberId: body.memberId,
    duesItemId: body.duesItemId ?? null,
    amountKobo: parseKobo(body.amountKobo),
    bankRef: body.bankRef,
    paidOn: body.paidOn ? new Date(body.paidOn) : null,
    recordedBy: reviewerId,
  });
  await logActivity(reviewerId, 'payment.recorded', 'payment', payment.id, false);
  return shapePayment(payment);
}

export async function reviewPayment(
  reviewerId: string,
  paymentId: string,
  body: ReviewPaymentBody,
): Promise<AdminPayment> {
  const existing = await adminRepository.findPaymentById(paymentId);
  if (!existing) {
    throw HttpError.notFound('Payment not found');
  }
  if (existing.status !== 'pending') {
    if (existing.status === body.decision) {
      return shapePayment(existing);
    }
    throw HttpError.conflict(
      `Payment was already ${existing.status}; cannot change it to ${body.decision}`,
    );
  }

  const payment = await adminRepository.updatePaymentStatus(paymentId, body.decision, reviewerId);
  await logActivity(reviewerId, `payment.${body.decision}`, 'payment', paymentId, false);

  if (body.decision === 'confirmed') {
    const email = await getEmailById(payment.memberId);
    if (email) {
      const { subject, html } = paymentConfirmedTemplate('member', koboToNaira(payment.amountKobo));
      await send('send-email', {
        to: email,
        template: 'payment-confirmed',
        data: { subject, html },
      });
    }
  }
  return shapePayment(payment);
}

export async function updateRoles(
  reviewerId: string,
  body: UpdateRolesBody,
): Promise<{ userId: string; roles: UpdateRolesBody['roles'] }> {
  await adminRepository.setRoles(body.userId, body.roles, reviewerId);
  await Promise.all([
    invalidateMemberCache(body.userId),
    cache.delete(meCacheKey(body.userId)),
    cache.delete(memberDetailCacheKey(body.userId)),
  ]);
  await logActivity(reviewerId, 'roles.updated', 'user_role', body.userId, false);
  return { userId: body.userId, roles: body.roles };
}

export async function getSettings(): Promise<Record<string, unknown>> {
  const settings = await adminRepository.findAllSettings();
  return Object.fromEntries(settings.map((row) => [row.key, row.value]));
}

export async function putSetting(
  reviewerId: string,
  key: string,
  value: unknown,
): Promise<Record<string, unknown>> {
  await adminRepository.upsertSetting(key, value as never, reviewerId);
  await logActivity(reviewerId, 'settings.updated', 'setting', key, false);
  return getSettings();
}

export async function getAudit(query: AuditQuery) {
  const entries = await adminRepository.findAuditLog(query.limit);
  return entries.map((entry) => ({
    id: entry.id,
    actorId: entry.actorId,
    action: entry.action,
    entity: entry.entity,
    entityId: entry.entityId,
    isPublic: entry.isPublic,
    at: entry.at.toISOString(),
  }));
}
