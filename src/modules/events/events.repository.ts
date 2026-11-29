import { prisma } from '../../lib/prisma.js';

export function findUpcomingEvents() {
  return prisma.event.findMany({
    where: { startsAt: { gte: new Date() } },
    orderBy: { startsAt: 'asc' },
  });
}
