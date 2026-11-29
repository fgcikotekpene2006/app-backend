import type { PostKind } from '@prisma/client';

import { prisma } from '../../lib/prisma.js';

const FEED_CANDIDATE_LIMIT = 200;

export interface ViewerFeedContext {
  cohortId: string | null;
  stream: string | null;
  arm: string | null;
  profession: string | null;
  city: string | null;
  chapterIds: string[];
  connectedMemberIds: string[];
}

/** The viewer's own profile traits + connections, used to score the feed. */
export async function findViewerFeedContext(viewerId: string): Promise<ViewerFeedContext> {
  const [profile, chapterRows, sent, received] = await Promise.all([
    prisma.profile.findUnique({
      where: { id: viewerId },
      select: { cohortId: true, stream: true, arm: true, profession: true, city: true },
    }),
    prisma.memberChapter.findMany({ where: { profileId: viewerId }, select: { chapterId: true } }),
    prisma.connection.findMany({
      where: { requesterId: viewerId, status: 'connected' },
      select: { addresseeId: true },
    }),
    prisma.connection.findMany({
      where: { addresseeId: viewerId, status: 'connected' },
      select: { requesterId: true },
    }),
  ]);

  return {
    cohortId: profile?.cohortId ?? null,
    stream: profile?.stream ?? null,
    arm: profile?.arm ?? null,
    profession: profile?.profession ?? null,
    city: profile?.city ?? null,
    chapterIds: chapterRows.map((row) => row.chapterId),
    connectedMemberIds: [
      ...sent.map((row) => row.addresseeId),
      ...received.map((row) => row.requesterId),
    ],
  };
}

export function findCandidatePosts(kinds: PostKind[] | undefined) {
  return prisma.post.findMany({
    where: kinds ? { kind: { in: kinds } } : undefined,
    orderBy: { createdAt: 'desc' },
    take: FEED_CANDIDATE_LIMIT,
    include: {
      author: {
        select: {
          cohortId: true,
          stream: true,
          arm: true,
          profession: true,
          city: true,
          chapters: { select: { chapterId: true } },
        },
      },
    },
  });
}
