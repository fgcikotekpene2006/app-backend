import { z } from 'zod';

import { registry } from '../../lib/openapi.js';
import { idParamSchema } from '../../lib/schemas.js';

export { idParamSchema as businessIdParamSchema };

export const businessesQuerySchema = registry.register(
  'BusinessesQuery',
  z.object({ category: z.string().max(100).optional() }),
);
export type BusinessesQuery = z.infer<typeof businessesQuerySchema>;

export const createBusinessBodySchema = registry.register(
  'CreateBusinessBody',
  z.object({
    name: z.string().min(1).max(200),
    category: z.string().min(1).max(100),
    services: z.string().max(2000).optional(),
    description: z.string().max(2000).optional(),
    contact: z.string().max(200).optional(),
  }),
);
export type CreateBusinessBody = z.infer<typeof createBusinessBodySchema>;

export const addBusinessMediaBodySchema = registry.register(
  'AddBusinessMediaBody',
  z.object({ storagePath: z.string().min(1).max(500), caption: z.string().max(500).optional() }),
);
export type AddBusinessMediaBody = z.infer<typeof addBusinessMediaBodySchema>;

export const businessSchema = registry.register(
  'Business',
  z.object({
    id: z.string().uuid(),
    name: z.string(),
    category: z.string(),
    status: z.enum(['pending', 'approved', 'rejected']),
  }),
);
export type Business = z.infer<typeof businessSchema>;

export const businessesResponseSchema = registry.register(
  'BusinessesResponse',
  z.object({ businesses: z.array(businessSchema) }),
);

export const businessMediaSchema = registry.register(
  'BusinessMedia',
  z.object({
    id: z.string().uuid(),
    businessId: z.string().uuid(),
    storagePath: z.string(),
    caption: z.string().nullable(),
  }),
);
export type BusinessMedia = z.infer<typeof businessMediaSchema>;
