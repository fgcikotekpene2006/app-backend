import { prisma } from '../../lib/prisma.js';

export function findChapters() {
  return prisma.chapter.findMany({ orderBy: { name: 'asc' } });
}
