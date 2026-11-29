import { prisma } from '../../lib/prisma.js';

export function findRecentPosts() {
  return prisma.post.findMany({ orderBy: { createdAt: 'desc' }, take: 50 });
}
