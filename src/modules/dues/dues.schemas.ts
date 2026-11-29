import { z } from 'zod';

import { registry } from '../../lib/openapi.js';

export const createPaymentBodySchema = registry.register(
  'CreatePaymentBody',
  z.object({
    duesItemId: z.string().uuid(),
    amountKobo: z.string().regex(/^\d+$/),
    bankRef: z.string().min(1).max(100),
    paidOn: z.string().datetime().optional(),
    proofPath: z.string().max(500).optional(),
  }),
);
export type CreatePaymentBody = z.infer<typeof createPaymentBodySchema>;

export const duesItemSchema = registry.register(
  'DuesItem',
  z.object({
    id: z.string().uuid(),
    label: z.string(),
    kind: z.enum(['annual', 'levy', 'project', 'welfare']),
    amountKobo: z.string(),
  }),
);
export type DuesItem = z.infer<typeof duesItemSchema>;

export const paymentSchema = registry.register(
  'Payment',
  z.object({
    id: z.string().uuid(),
    amountKobo: z.string(),
    status: z.enum(['pending', 'confirmed', 'rejected']),
  }),
);
export type Payment = z.infer<typeof paymentSchema>;

export const duesResponseSchema = registry.register(
  'DuesResponse',
  z.object({ items: z.array(duesItemSchema), history: z.array(paymentSchema) }),
);
