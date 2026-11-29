import { prisma } from '../../lib/prisma.js';

export function findDuesItems() {
  return prisma.duesItem.findMany({ orderBy: { dueDate: 'asc' } });
}

export function findPaymentHistory(memberId: string) {
  return prisma.payment.findMany({ where: { memberId }, orderBy: { createdAt: 'desc' } });
}
