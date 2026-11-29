import { z } from 'zod';

export const authHookBodySchema = z.object({
  user_id: z.string().uuid(),
  claims: z.record(z.unknown()).default({}),
});
export type AuthHookBody = z.infer<typeof authHookBodySchema>;

export const authHookResponseSchema = z.object({
  claims: z.record(z.unknown()),
});
