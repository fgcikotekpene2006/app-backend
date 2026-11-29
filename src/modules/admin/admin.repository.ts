import type { AppRole, PaymentStatus, Prisma, ReviewStatus } from '@prisma/client';

import { prisma } from '../../lib/prisma.js';

export function findMembershipRequestById(id: string) {
  return prisma.membershipRequest.findUnique({ where: { id } });
}

export function approveMembershipRequest(id: string, reviewedBy: string, note: string | undefined) {
  return prisma.$transaction(async (tx) => {
    const request = await tx.membershipRequest.update({
      where: { id },
      data: { status: 'approved', reviewedBy, reviewedAt: new Date(), note },
    });
    await tx.profile.update({ where: { id: request.userId }, data: { status: 'active' } });
    await tx.userRole.upsert({
      where: { userId_role: { userId: request.userId, role: 'member' } },
      update: {},
      create: { userId: request.userId, role: 'member', grantedBy: reviewedBy },
    });
    return request;
  });
}

export function rejectMembershipRequest(id: string, reviewedBy: string, note: string | undefined) {
  return prisma.membershipRequest.update({
    where: { id },
    data: { status: 'rejected', reviewedBy, reviewedAt: new Date(), note },
  });
}

export function findBusinessById(id: string) {
  return prisma.business.findUnique({ where: { id } });
}

export function reviewBusiness(id: string, reviewedBy: string, status: ReviewStatus) {
  return prisma.business.update({ where: { id }, data: { status, reviewedBy } });
}

export function findReportById(id: string) {
  return prisma.report.findUnique({ where: { id } });
}

export function reviewReport(id: string, resolvedBy: string, status: 'actioned' | 'dismissed') {
  return prisma.report.update({ where: { id }, data: { status, resolvedBy } });
}

export function findPayments(status: PaymentStatus | undefined) {
  return prisma.payment.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: 'desc' },
    take: 200,
  });
}

export function findPaymentById(id: string) {
  return prisma.payment.findUnique({ where: { id } });
}

export interface RecordPaymentInput {
  memberId: string;
  duesItemId: string | null;
  amountKobo: bigint;
  bankRef: string;
  paidOn: Date | null;
  recordedBy: string;
}

export function recordPayment(data: RecordPaymentInput) {
  const now = new Date();
  return prisma.payment.create({
    data: {
      memberId: data.memberId,
      duesItemId: data.duesItemId,
      amountKobo: data.amountKobo,
      bankRef: data.bankRef,
      paidOn: data.paidOn,
      source: 'finance',
      status: 'confirmed',
      recordedBy: data.recordedBy,
      confirmedBy: data.recordedBy,
      confirmedAt: now,
    },
  });
}

export function updatePaymentStatus(
  id: string,
  status: 'confirmed' | 'rejected',
  reviewerId: string,
) {
  return prisma.payment.update({
    where: { id },
    data:
      status === 'confirmed'
        ? { status, confirmedBy: reviewerId, confirmedAt: new Date() }
        : { status },
  });
}

export function findRolesForUser(userId: string) {
  return prisma.userRole.findMany({ where: { userId } });
}

export async function setRoles(userId: string, roles: AppRole[], grantedBy: string): Promise<void> {
  await prisma.$transaction([
    prisma.userRole.deleteMany({ where: { userId, role: { notIn: roles } } }),
    ...roles.map((role) =>
      prisma.userRole.upsert({
        where: { userId_role: { userId, role } },
        update: {},
        create: { userId, role, grantedBy },
      }),
    ),
  ]);
}

export function findAllSettings() {
  return prisma.setting.findMany();
}

export function upsertSetting(key: string, value: Prisma.InputJsonValue, updatedBy: string) {
  return prisma.setting.upsert({
    where: { key },
    update: { value, updatedBy },
    create: { key, value, updatedBy },
  });
}

export function findAuditLog(limit: number) {
  return prisma.activityLog.findMany({ orderBy: { at: 'desc' }, take: limit });
}
