import { z } from 'zod';

import { registry } from '../../lib/openapi.js';

const visibilitySchema = z.enum(['members', 'hidden']);

export const meProfileSchema = registry.register(
  'MeProfile',
  z.object({
    id: z.string().uuid(),
    email: z.string().email().nullable(),
    fullName: z.string(),
    arm: z.string().nullable(),
    stream: z.enum(['science', 'arts', 'commercial']).nullable(),
    house: z.string().nullable(),
    profession: z.string().nullable(),
    city: z.string().nullable(),
    country: z.string().nullable(),
    bio: z.string().nullable(),
    phone: z.string().nullable(),
    avatarPath: z.string().nullable(),
    emailVisibility: visibilitySchema,
    phoneVisibility: visibilitySchema,
    cityVisibility: visibilitySchema,
    professionVisibility: visibilitySchema,
    status: z.enum(['pending', 'active', 'suspended']),
  }),
);
export type MeProfile = z.infer<typeof meProfileSchema>;

export const updateMeBodySchema = registry.register(
  'UpdateMeBody',
  z
    .object({
      fullName: z.string().min(1).max(200),
      arm: z.string().max(50).nullable(),
      stream: z.enum(['science', 'arts', 'commercial']).nullable(),
      house: z.string().max(100).nullable(),
      profession: z.string().max(200).nullable(),
      city: z.string().max(100).nullable(),
      country: z.string().max(100).nullable(),
      bio: z.string().max(2000).nullable(),
      phone: z.string().max(30).nullable(),
      emailVisibility: visibilitySchema,
      phoneVisibility: visibilitySchema,
      cityVisibility: visibilitySchema,
      professionVisibility: visibilitySchema,
    })
    .partial(),
);
export type UpdateMeBody = z.infer<typeof updateMeBodySchema>;
