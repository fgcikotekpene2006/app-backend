import { prisma } from '../../lib/prisma.js';

export function countActiveMembers() {
  return prisma.profile.count({ where: { status: 'active' } });
}
