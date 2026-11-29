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
