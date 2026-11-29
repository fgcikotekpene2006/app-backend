import { z } from 'zod';

import { registry } from '../../lib/openapi.js';

export const createConnectionBodySchema = registry.register(
  'CreateConnectionBody',
  z.object({ addresseeId: z.string().uuid() }),
);
export type CreateConnectionBody = z.infer<typeof createConnectionBodySchema>;

export const connectionIdParamSchema = registry.register(
  'ConnectionIdParam',
  z.object({ id: z.string().uuid() }),
);

export const updateConnectionBodySchema = registry.register(
  'UpdateConnectionBody',
  z.object({ status: z.enum(['connected', 'declined']) }),
);
export type UpdateConnectionBody = z.infer<typeof updateConnectionBodySchema>;

export const connectionSchema = registry.register(
  'Connection',
  z.object({
    requesterId: z.string().uuid(),
    addresseeId: z.string().uuid(),
    status: z.enum(['requested', 'connected', 'declined']),
  }),
);
export type Connection = z.infer<typeof connectionSchema>;

export const listConnectionsResponseSchema = registry.register(
  'ListConnectionsResponse',
  z.object({ connections: z.array(connectionSchema) }),
);
