import { prisma } from '../../lib/prisma.js';

export function findApprovedBusinesses(category: string | undefined) {
  return prisma.business.findMany({
    where: { status: 'approved', ...(category ? { category } : {}) },
    orderBy: { createdAt: 'desc' },
  });
}
