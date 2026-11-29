import { prisma } from '../../lib/prisma.js';

export function findAlbums() {
  return prisma.album.findMany({ orderBy: { createdAt: 'desc' } });
}
