import type { Prisma } from '@prisma/client';

import { prisma } from '../../lib/prisma.js';

export function findMembers(where: Prisma.ProfileWhereInput) {
  return prisma.profile.findMany({ where, orderBy: { fullName: 'asc' }, take: 100 });
}

export function findMemberById(id: string) {
  return prisma.profile.findUnique({ where: { id } });
}
