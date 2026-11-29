import { z } from 'zod';

import { registry } from '../../lib/openapi.js';
import { idParamSchema } from '../../lib/schemas.js';
import { meProfileSchema } from '../me/me.schemas.js';

export { idParamSchema as memberIdParamSchema };

export const listMembersQuerySchema = registry.register(
  'ListMembersQuery',
  z.object({
    q: z.string().max(200).optional(),
    chapter: z.string().uuid().optional(),
    arm: z.string().max(50).optional(),
    stream: z.enum(['science', 'arts', 'commercial']).optional(),
    profession: z.string().max(200).optional(),
    city: z.string().max(100).optional(),
    year: z.coerce.number().int().optional(),
  }),
);
export type ListMembersQuery = z.infer<typeof listMembersQuerySchema>;

/** A member profile as seen by another member — privacy-filtered, so hidden fields may be absent. */
export const memberSummarySchema = registry.register(
  'MemberSummary',
  meProfileSchema.partial({
    email: true,
    phone: true,
    city: true,
    profession: true,
  }),
);
export type MemberSummary = z.infer<typeof memberSummarySchema>;

export const listMembersResponseSchema = registry.register(
  'ListMembersResponse',
  z.object({ members: z.array(memberSummarySchema) }),
);
