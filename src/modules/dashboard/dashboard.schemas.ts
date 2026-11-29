import { z } from 'zod';

import { registry } from '../../lib/openapi.js';

export const dashboardResponseSchema = registry.register(
  'DashboardResponse',
  z.object({
    counts: z.record(z.number()),
    announcement: z.string().nullable(),
    upcomingEvents: z.array(z.object({ id: z.string().uuid(), title: z.string() })),
    publicActivity: z.array(z.object({ action: z.string(), at: z.string().datetime() })),
  }),
);
export type DashboardResponse = z.infer<typeof dashboardResponseSchema>;
