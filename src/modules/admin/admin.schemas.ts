import { z } from 'zod';

import { registry } from '../../lib/openapi.js';
import { idParamSchema } from '../../lib/schemas.js';

export { idParamSchema as adminIdParamSchema };

export const reviewRequestBodySchema = registry.register(
  'ReviewMembershipRequestBody',
  z.object({
    decision: z.enum(['approved', 'rejected']),
    note: z.string().max(1000).optional(),
  }),
);
export type ReviewRequestBody = z.infer<typeof reviewRequestBodySchema>;

export const membershipRequestSchema = registry.register(
  'MembershipRequest',
  z.object({
    id: z.string().uuid(),
    userId: z.string().uuid(),
    status: z.enum(['pending', 'approved', 'rejected']),
    reviewedBy: z.string().uuid().nullable(),
    reviewedAt: z.string().datetime().nullable(),
    note: z.string().nullable(),
  }),
);

export const exportPaymentsResponseSchema = registry.register(
  'ExportPaymentsResponse',
  z.object({ jobId: z.string().nullable() }),
);
