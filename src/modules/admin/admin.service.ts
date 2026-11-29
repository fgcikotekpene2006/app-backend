import { approvedTemplate, rejectedTemplate } from '../../lib/email/templates/index.js';
import { getEmailById } from '../../lib/auth-users.js';
import { logActivity } from '../../lib/audit.js';
import { HttpError } from '../../lib/http-error.js';
import { send } from '../../lib/queue.js';
import { invalidateMemberCache } from '../../middleware/load-member.js';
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
    throw HttpError.badRequest('Membership request has already been reviewed');
  }

  if (body.decision === 'approved') {
    const request = await adminRepository.approveMembershipRequest(
      requestId,
      reviewerId,
      body.note,
    );
    invalidateMemberCache(request.userId);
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
