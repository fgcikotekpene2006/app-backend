import { prisma } from '../../lib/prisma.js';

export function findProfileCohortId(memberId: string) {
  return prisma.profile.findUnique({ where: { id: memberId }, select: { cohortId: true } });
}

export function findApplicableDuesItems(cohortId: string | null) {
  return prisma.duesItem.findMany({
    where: cohortId ? { OR: [{ cohortId: null }, { cohortId }] } : { cohortId: null },
    orderBy: { dueDate: 'asc' },
  });
}

export function findDuesItemById(id: string) {
  return prisma.duesItem.findUnique({ where: { id } });
}

export function findPaymentHistory(memberId: string) {
  return prisma.payment.findMany({ where: { memberId }, orderBy: { createdAt: 'desc' } });
}

export interface CreatePaymentInput {
  memberId: string;
  duesItemId: string;
  amountKobo: bigint;
  bankRef: string;
  paidOn: Date | null;
  proofPath: string | null;
}

export function createPayment(data: CreatePaymentInput) {
  return prisma.payment.create({ data: { ...data, source: 'member', status: 'pending' } });
}
