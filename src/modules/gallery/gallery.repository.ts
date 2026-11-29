import { prisma } from '../../lib/prisma.js';

const ORDER_BY = {
  event: { createdAt: 'desc' as const },
  year: { periodLabel: 'desc' as const },
  set: { category: 'asc' as const },
};

export function findAlbums(group: keyof typeof ORDER_BY) {
  return prisma.album.findMany({ orderBy: ORDER_BY[group] });
}

export function findAlbumById(id: string) {
  return prisma.album.findUnique({ where: { id } });
}

export function findPhotosByAlbum(albumId: string) {
  return prisma.photo.findMany({ where: { albumId }, orderBy: { createdAt: 'desc' } });
}

export interface CreatePhotoInput {
  albumId: string;
  uploadedBy: string;
  storagePath: string;
  caption: string | null;
  takenYear: number | null;
  classSet: string | null;
}

export function createPhoto(data: CreatePhotoInput) {
  return prisma.photo.create({ data });
}

export function findMemories() {
  return prisma.post.findMany({
    where: { kind: 'memory' },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
}

export function createMemory(authorId: string, body: string) {
  return prisma.post.create({ data: { authorId, kind: 'memory', body } });
}
