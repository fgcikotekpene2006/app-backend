import { prisma } from '../../lib/prisma.js';

export function countActiveMembers() {
  return prisma.profile.count({ where: { status: 'active' } });
}

export function countChapters() {
  return prisma.chapter.count();
}

export function countApprovedBusinesses() {
  return prisma.business.count({ where: { status: 'approved' } });
}

export function countUpcomingEvents() {
  return prisma.event.count({ where: { startsAt: { gte: new Date() } } });
}

export function countPendingMembershipRequests() {
  return prisma.membershipRequest.count({ where: { status: 'pending' } });
}

export function countPendingPayments() {
  return prisma.payment.count({ where: { status: 'pending' } });
}

export function findLatestAnnouncement() {
  return prisma.post.findFirst({
    where: { kind: 'announcement' },
    orderBy: { createdAt: 'desc' },
  });
}

export function findUpcomingEventsBrief(limit: number) {
  return prisma.event.findMany({
    where: { startsAt: { gte: new Date() } },
    orderBy: { startsAt: 'asc' },
    take: limit,
    select: { id: true, title: true },
  });
}

export function findPublicActivity(limit: number) {
  return prisma.activityLog.findMany({
    where: { isPublic: true },
    orderBy: { at: 'desc' },
    take: limit,
  });
}
