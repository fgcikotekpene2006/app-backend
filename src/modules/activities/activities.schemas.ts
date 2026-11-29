import { z } from 'zod';

import { registry } from '../../lib/openapi.js';
import { idParamSchema } from '../../lib/schemas.js';

export { idParamSchema as activityIdParamSchema };

export const createRecordBodySchema = registry.register(
  'CreateActivityRecordBody',
  z.object({
    kind: z.enum(['achievement', 'future_plan', 'milestone']),
    title: z.string().min(1).max(200),
    body: z.string().max(5000).optional(),
    happenedOn: z.string().datetime().optional(),
  }),
);
export type CreateRecordBody = z.infer<typeof createRecordBodySchema>;

export const executiveTermBodySchema = registry.register(
  'ExecutiveTermBody',
  z.object({
    profileId: z.string().uuid().optional(),
    displayName: z.string().min(1).max(200),
    office: z.string().min(1).max(100),
    termStart: z.string().datetime(),
    termEnd: z.string().datetime().optional(),
  }),
);
export type ExecutiveTermBody = z.infer<typeof executiveTermBodySchema>;

export const projectBodySchema = registry.register(
  'ProjectBody',
  z.object({
    name: z.string().min(1).max(200),
    status: z.enum(['planned', 'ongoing', 'done']).default('planned'),
    description: z.string().max(5000).optional(),
    targetKobo: z.string().regex(/^\d+$/).optional(),
  }),
);
export type ProjectBody = z.infer<typeof projectBodySchema>;

export const activitiesResponseSchema = registry.register(
  'ActivitiesResponse',
  z.object({
    records: z.array(z.object({ id: z.string().uuid(), title: z.string() })),
  }),
);
