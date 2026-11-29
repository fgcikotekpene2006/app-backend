import { HttpError } from '../../lib/http-error.js';
import type { Viewer } from '../../lib/privacy.js';
import * as feedRepository from './feed.repository.js';
import type { ViewerFeedContext } from './feed.repository.js';
import type {
  CreateCommentBody,
  CreatePostBody,
  CreateReportBody,
  FeedQuery,
} from './feed.schemas.js';

type CandidatePost = Awaited<ReturnType<typeof feedRepository.findCandidatePosts>>[number];
type PostKindFilter = Parameters<typeof feedRepository.findCandidatePosts>[0];

const TAB_KINDS: Record<FeedQuery['tab'], PostKindFilter> = {
  all: undefined,
  events: ['event'],
  news: ['announcement', 'update'],
};

/**
 * "For you" ranking weights: official/pinned content always surfaces,
 * then people the viewer is connected to, then people who look like the
 * viewer on paper (chapter, cohort, stream, arm, profession, city), with
 * recency underneath all of that as a tiebreaker. Tunable constants, not
 * a learned model — there's no engagement signal to train on yet.
 */
const WEIGHTS = {
  pinned: 1000,
  official: 500,
  connection: 200,
  sharedChapter: 60,
  sameCohort: 40,
  sameStream: 30,
  sameArm: 20,
  sameProfession: 25,
  sameCity: 15,
};

const MAX_RECENCY_SCORE = 50;
const RECENCY_HALF_LIFE_HOURS = 48;

function recencyScore(createdAt: Date): number {
  const ageHours = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60);
  return MAX_RECENCY_SCORE * Math.pow(0.5, ageHours / RECENCY_HALF_LIFE_HOURS);
}

function sameText(a: string | null, b: string | null): boolean {
  return a !== null && b !== null && a.toLowerCase() === b.toLowerCase();
}

function scorePost(post: CandidatePost, viewer: ViewerFeedContext): number {
  let score = recencyScore(post.createdAt);

  if (post.isPinned) score += WEIGHTS.pinned;
  if (post.isOfficial) score += WEIGHTS.official;
  if (viewer.connectedMemberIds.includes(post.authorId)) score += WEIGHTS.connection;

  const author = post.author;
  if (author.chapters.some((c) => viewer.chapterIds.includes(c.chapterId))) {
    score += WEIGHTS.sharedChapter;
  }
  if (viewer.cohortId && author.cohortId === viewer.cohortId) score += WEIGHTS.sameCohort;
  if (viewer.stream && author.stream === viewer.stream) score += WEIGHTS.sameStream;
  if (viewer.arm && author.arm === viewer.arm) score += WEIGHTS.sameArm;
  if (sameText(viewer.profession, author.profession)) score += WEIGHTS.sameProfession;
  if (sameText(viewer.city, author.city)) score += WEIGHTS.sameCity;

  return score;
}

export async function getFeed(viewer: Viewer, query: FeedQuery) {
  const [context, posts] = await Promise.all([
    feedRepository.findViewerFeedContext(viewer.id),
    feedRepository.findCandidatePosts(TAB_KINDS[query.tab]),
  ]);

  return posts
    .map((post) => ({ post, score: scorePost(post, context) }))
    .sort((a, b) => b.score - a.score || b.post.createdAt.getTime() - a.post.createdAt.getTime())
    .map(({ post }) => ({
      id: post.id,
      authorId: post.authorId,
      kind: post.kind,
      body: post.body,
      isOfficial: post.isOfficial,
      isPinned: post.isPinned,
    }));
}

export function createPost(_viewer: Viewer, _body: CreatePostBody): never {
  throw HttpError.notImplemented('POST /posts is not implemented yet');
}

export function likePost(_viewer: Viewer, _postId: string): never {
  throw HttpError.notImplemented('POST /posts/:id/like is not implemented yet');
}

export function createComment(_viewer: Viewer, _postId: string, _body: CreateCommentBody): never {
  throw HttpError.notImplemented('POST /posts/:id/comments is not implemented yet');
}

export function createReport(_viewer: Viewer, _body: CreateReportBody): never {
  throw HttpError.notImplemented('POST /reports is not implemented yet');
}
