import { cache, cached } from '../../lib/cache.js';
import { HttpError } from '../../lib/http-error.js';
import { can } from '../../lib/permissions.js';
import type { Viewer } from '../../lib/privacy.js';
import * as feedRepository from './feed.repository.js';
import type { ViewerFeedContext } from './feed.repository.js';
import type {
  CreateCommentBody,
  CreatePostBody,
  CreateReportBody,
  FeedQuery,
  Post,
  ReportResult,
} from './feed.schemas.js';

type CandidatePost = Awaited<ReturnType<typeof feedRepository.findCandidatePosts>>[number];
type PostKindFilter = Parameters<typeof feedRepository.findCandidatePosts>[0];

const TAB_KINDS: Record<FeedQuery['tab'], PostKindFilter> = {
  all: undefined,
  events: ['event'],
  news: ['announcement', 'update'],
};

// The feed is one of the most-hit routes and the most expensive to
// compute (two extra queries for the viewer's own context, plus scoring
// up to 200 candidate posts), so the ranked result is cached per
// viewer+tab. createPost below invalidates it wholesale on new content.
const FEED_CACHE_TTL_SECONDS = 30;

function feedCacheKey(viewerId: string, tab: FeedQuery['tab']): string {
  return `feed:${viewerId}:${tab}`;
}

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

async function computeFeed(viewer: Viewer, query: FeedQuery) {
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

export function getFeed(viewer: Viewer, query: FeedQuery) {
  return cached(feedCacheKey(viewer.id, query.tab), FEED_CACHE_TTL_SECONDS, () =>
    computeFeed(viewer, query),
  );
}

/**
 * Posting an `announcement` requires the `publish` permission — anyone
 * can post a memory/update/opportunity, but only staff can make something
 * look like an official announcement (isOfficial is never client-set).
 */
export async function createPost(viewer: Viewer, body: CreatePostBody): Promise<Post> {
  if (body.kind === 'announcement' && !can(viewer.roles, 'publish')) {
    throw HttpError.forbidden('FORBIDDEN', 'Only staff can post an announcement');
  }

  if (body.eventId) {
    const exists = await feedRepository.eventExists(body.eventId);
    if (!exists) {
      throw HttpError.badRequest('eventId does not reference an existing event');
    }
  }

  const post = await feedRepository.createPost({
    authorId: viewer.id,
    kind: body.kind,
    body: body.body,
    eventId: body.eventId ?? null,
    isOfficial: body.kind === 'announcement',
  });

  // New content can change anyone's "for you" feed; nothing targets which
  // viewers' cached feeds specifically, so drop them all rather than let
  // every feed sit stale until its own 30s TTL happens to expire.
  await cache.deleteByPrefix('feed:');

  return {
    id: post.id,
    authorId: post.authorId,
    kind: post.kind,
    body: post.body,
    isOfficial: post.isOfficial,
    isPinned: post.isPinned,
  };
}

/**
 * Idempotent: liking a post you've already liked just returns the current
 * state instead of erroring — a client retrying a timed-out request (or a
 * double-tap) must not see a failure, and must not double-count the like.
 */
export async function likePost(
  viewer: Viewer,
  postId: string,
): Promise<{ postId: string; liked: true; likesCount: number }> {
  const post = await feedRepository.findPostById(postId);
  if (!post) {
    throw HttpError.notFound('Post not found');
  }

  await feedRepository.likePost(postId, viewer.id);
  const likesCount = await feedRepository.countLikes(postId);

  return { postId, liked: true, likesCount };
}

/**
 * Each call creates a new comment (or reply, via parentId) — unlike
 * likePost, this is not naturally idempotent, so a retried request will
 * create a second comment. What we *do* guard against is bad input
 * producing a confusing 500: a missing post, or a parentId that doesn't
 * belong to this post, both render as a clear 4xx.
 */
export async function createComment(
  viewer: Viewer,
  postId: string,
  body: CreateCommentBody,
): Promise<{
  id: string;
  postId: string;
  authorId: string;
  parentId: string | null;
  body: string;
}> {
  const post = await feedRepository.findPostById(postId);
  if (!post) {
    throw HttpError.notFound('Post not found');
  }

  if (body.parentId) {
    const parent = await feedRepository.findCommentById(body.parentId);
    if (!parent || parent.postId !== postId) {
      throw HttpError.badRequest('parentId must reference an existing comment on this post');
    }
  }

  const comment = await feedRepository.createComment({
    postId,
    authorId: viewer.id,
    parentId: body.parentId ?? null,
    body: body.body,
  });

  return {
    id: comment.id,
    postId: comment.postId,
    authorId: comment.authorId,
    parentId: comment.parentId,
    body: comment.body,
  };
}

export async function createReport(viewer: Viewer, body: CreateReportBody): Promise<ReportResult> {
  const report = await feedRepository.createReport({
    targetType: body.targetType,
    targetId: body.targetId,
    reporterId: viewer.id,
    reason: body.reason,
    details: body.details ?? null,
  });

  return {
    id: report.id,
    targetType: report.targetType,
    targetId: report.targetId,
    status: report.status,
  };
}
