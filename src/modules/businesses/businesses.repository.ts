import { prisma } from '../../lib/prisma.js';

export function findApprovedBusinesses(category: string | undefined) {
  return prisma.business.findMany({
    where: { status: 'approved', ...(category ? { category } : {}) },
    orderBy: { createdAt: 'desc' },
  });
}

export function findBusinessById(id: string) {
  return prisma.business.findUnique({ where: { id } });
}

export interface CreateBusinessInput {
  ownerId: string;
  name: string;
  category: string;
  services: string | null;
  description: string | null;
  contact: string | null;
}

export function createBusiness(data: CreateBusinessInput) {
  return prisma.business.create({ data });
}

export function addBusinessMedia(businessId: string, storagePath: string, caption: string | null) {
  return prisma.businessMedia.create({ data: { businessId, storagePath, caption } });
}
