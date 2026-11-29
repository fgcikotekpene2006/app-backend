import { prisma } from '../../lib/prisma.js';
import type { ListMembersQuery } from './members.schemas.js';

export function findMembers(query: ListMembersQuery) {
  return prisma.profile.findMany({
    where: {
      status: 'active',
      ...(query.q ? { fullName: { contains: query.q, mode: 'insensitive' } } : {}),
      ...(query.arm ? { arm: query.arm } : {}),
      ...(query.stream ? { stream: query.stream } : {}),
      ...(query.profession
        ? { profession: { contains: query.profession, mode: 'insensitive' } }
        : {}),
      ...(query.city ? { city: { contains: query.city, mode: 'insensitive' } } : {}),
      ...(query.chapter ? { chapters: { some: { chapterId: query.chapter } } } : {}),
      ...(query.year ? { cohort: { graduationYear: query.year } } : {}),
    },
    orderBy: { fullName: 'asc' },
    take: 100,
  });
}

export function findMemberById(id: string) {
  return prisma.profile.findUnique({ where: { id } });
}
