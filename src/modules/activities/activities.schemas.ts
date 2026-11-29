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

export const updateExecutiveTermBodySchema = registry.register(
  'UpdateExecutiveTermBody',
  executiveTermBodySchema.partial(),
);
export type UpdateExecutiveTermBody = z.infer<typeof updateExecutiveTermBodySchema>;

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

export const updateProjectBodySchema = registry.register(
  'UpdateProjectBody',
  projectBodySchema.partial(),
);
export type UpdateProjectBody = z.infer<typeof updateProjectBodySchema>;

export const activityRecordSchema = registry.register(
  'ActivityRecord',
  z.object({
    id: z.string().uuid(),
    kind: z.enum(['achievement', 'future_plan', 'milestone']),
    title: z.string(),
    body: z.string().nullable(),
    happenedOn: z.string().datetime().nullable(),
  }),
);
export type ActivityRecordDto = z.infer<typeof activityRecordSchema>;

export const activitiesResponseSchema = registry.register(
  'ActivitiesResponse',
  z.object({ records: z.array(activityRecordSchema) }),
);

export const executiveTermSchema = registry.register(
  'ExecutiveTerm',
  z.object({
    id: z.string().uuid(),
    profileId: z.string().uuid().nullable(),
    displayName: z.string(),
    office: z.string(),
    termStart: z.string().datetime(),
    termEnd: z.string().datetime().nullable(),
  }),
);
export type ExecutiveTermDto = z.infer<typeof executiveTermSchema>;

export const executiveTermsResponseSchema = registry.register(
  'ExecutiveTermsResponse',
  z.object({ executiveTerms: z.array(executiveTermSchema) }),
);

export const projectSchema = registry.register(
  'Project',
  z.object({
    id: z.string().uuid(),
    name: z.string(),
    status: z.enum(['planned', 'ongoing', 'done']),
    description: z.string().nullable(),
    raisedKobo: z.string(),
    targetKobo: z.string().nullable(),
  }),
);
export type ProjectDto = z.infer<typeof projectSchema>;

export const projectsResponseSchema = registry.register(
  'ProjectsResponse',
  z.object({ projects: z.array(projectSchema) }),
);
