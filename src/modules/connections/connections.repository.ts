import { prisma } from '../../lib/prisma.js';

export function findConnectionsForUser(userId: string) {
  return prisma.connection.findMany({
    where: { OR: [{ requesterId: userId }, { addresseeId: userId }] },
  });
}
