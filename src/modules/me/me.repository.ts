import type { Prisma } from '@prisma/client';

import { prisma } from '../../lib/prisma.js';

export function findProfileById(id: string) {
  return prisma.profile.findUnique({ where: { id } });
}

export function updateProfile(id: string, data: Prisma.ProfileUpdateInput) {
  return prisma.profile.update({ where: { id }, data });
}
