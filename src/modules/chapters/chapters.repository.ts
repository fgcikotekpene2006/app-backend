import { prisma } from '../../lib/prisma.js';

export function findChapters() {
  return prisma.chapter.findMany({ orderBy: { name: 'asc' } });
}

export function findChapterById(id: string) {
  return prisma.chapter.findUnique({ where: { id } });
}

export function findMembership(profileId: string, chapterId: string) {
  return prisma.memberChapter.findUnique({
    where: { profileId_chapterId: { profileId, chapterId } },
  });
}

/** Idempotent by construction: joining a chapter you're already in is a no-op. */
export function joinChapter(profileId: string, chapterId: string) {
  return prisma.memberChapter.upsert({
    where: { profileId_chapterId: { profileId, chapterId } },
    update: {},
    create: { profileId, chapterId },
  });
}

/** Idempotent: leaving a chapter you're not in is a no-op, not an error. */
export async function leaveChapter(profileId: string, chapterId: string): Promise<void> {
  await prisma.memberChapter.deleteMany({ where: { profileId, chapterId } });
}

export async function setHomeChapter(profileId: string, chapterId: string): Promise<void> {
  await prisma.$transaction([
    prisma.memberChapter.updateMany({ where: { profileId }, data: { isHome: false } }),
    prisma.memberChapter.update({
      where: { profileId_chapterId: { profileId, chapterId } },
      data: { isHome: true },
    }),
  ]);
}
