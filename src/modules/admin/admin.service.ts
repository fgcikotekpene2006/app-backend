import { approvedTemplate, rejectedTemplate } from '../../lib/email/templates/index.js';
import { getEmailById } from '../../lib/auth-users.js';
import { logActivity } from '../../lib/audit.js';
import { cache } from '../../lib/cache.js';
import { HttpError } from '../../lib/http-error.js';
import { send } from '../../lib/queue.js';
import { invalidateMemberCache } from '../../middleware/load-member.js';
import {
  MEMBERS_LIST_CACHE_PREFIX,
  memberDetailCacheKey,
  meCacheKey,
} from '../../lib/cache-keys.js';
import * as adminRepository from './admin.repository.js';
import type { ReviewRequestBody } from './admin.schemas.js';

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
