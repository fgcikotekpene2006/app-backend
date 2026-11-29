import { afterEach, describe, expect, it, vi } from 'vitest';

const now = new Date('2026-11-29T12:00:00Z');

const baseViewerContext = {
  cohortId: 'cohort-1',
  stream: 'science' as const,
  arm: 'A',
  profession: 'Engineer',
  city: 'Lagos',
  chapterIds: ['chapter-1'],
  connectedMemberIds: ['connected-author'],
};

function post(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    id: 'post-id',
    authorId: 'random-author',
    kind: 'update' as const,
    body: 'hello',
    isOfficial: false,
    isPinned: false,
    createdAt: now,
    author: {
      cohortId: null,
      stream: null,
      arm: null,
      profession: null,
      city: null,
      chapters: [],
    },
    ...overrides,
  };
}

const findViewerFeedContext = vi.fn();
const findCandidatePosts = vi.fn();
const findPostById = vi.fn();
const findCommentById = vi.fn();
const likePostRepo = vi.fn();
const countLikes = vi.fn();
const createCommentRepo = vi.fn();
const eventExists = vi.fn();
const createPostRepo = vi.fn();
const createReportRepo = vi.fn();

vi.mock('./feed.repository.js', () => ({
  findViewerFeedContext,
  findCandidatePosts,
  findPostById,
  findCommentById,
  likePost: likePostRepo,
  countLikes,
  createComment: createCommentRepo,
  eventExists,
  createPost: createPostRepo,
  createReport: createReportRepo,
}));

const { createComment, createPost, createReport, getFeed, likePost } =
  await import('./feed.service.js');

const viewer = { id: 'u1', roles: ['member'] as const };

// Mock call history otherwise accumulates across tests in this file —
// clear it (not the mockResolvedValue implementations) after each one.
afterEach(() => {
  vi.clearAllMocks();
});

describe('getFeed ranking', () => {
  it('ranks a pinned post above a similar-profile author, above an unrelated one', async () => {
    findViewerFeedContext.mockResolvedValue(baseViewerContext);
    findCandidatePosts.mockResolvedValue([
      post({ id: 'unrelated', authorId: 'nobody', createdAt: now }),
      post({
        id: 'same-chapter',
        authorId: 'chapter-mate',
        createdAt: now,
        author: { ...post().author, chapters: [{ chapterId: 'chapter-1' }] },
      }),
      post({ id: 'pinned', authorId: 'nobody', isPinned: true, createdAt: now }),
    ]);

    const result = await getFeed(viewer, { tab: 'all' });

    expect(result.map((p) => p.id)).toEqual(['pinned', 'same-chapter', 'unrelated']);
  });

  it('ranks a connected author above a stranger with the same recency', async () => {
    findViewerFeedContext.mockResolvedValue(baseViewerContext);
    findCandidatePosts.mockResolvedValue([
      post({ id: 'stranger', authorId: 'nobody', createdAt: now }),
      post({ id: 'connection', authorId: 'connected-author', createdAt: now }),
    ]);

    const result = await getFeed(viewer, { tab: 'all' });

    expect(result.map((p) => p.id)).toEqual(['connection', 'stranger']);
  });

  it('still favors an older connection over a very recent stranger — connection/similarity outrank pure recency by design', async () => {
    findViewerFeedContext.mockResolvedValue(baseViewerContext);
    findCandidatePosts.mockResolvedValue([
      post({
        id: 'old-connection',
        authorId: 'connected-author',
        createdAt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
      }),
      post({ id: 'fresh-stranger', authorId: 'nobody', createdAt: now }),
    ]);

    const result = await getFeed(viewer, { tab: 'all' });

    expect(result.map((p) => p.id)).toEqual(['old-connection', 'fresh-stranger']);
  });

  it('falls back to recency as the tiebreaker among two otherwise-unrelated strangers', async () => {
    findViewerFeedContext.mockResolvedValue(baseViewerContext);
    findCandidatePosts.mockResolvedValue([
      post({
        id: 'older-stranger',
        authorId: 'nobody-1',
        createdAt: new Date(now.getTime() - 60 * 60 * 1000),
      }),
      post({ id: 'newer-stranger', authorId: 'nobody-2', createdAt: now }),
    ]);

    const result = await getFeed(viewer, { tab: 'all' });

    expect(result.map((p) => p.id)).toEqual(['newer-stranger', 'older-stranger']);
  });

  it('passes the tab filter through to the repository as a kind filter', async () => {
    findViewerFeedContext.mockResolvedValue(baseViewerContext);
    findCandidatePosts.mockResolvedValue([]);

    await getFeed(viewer, { tab: 'events' });
    expect(findCandidatePosts).toHaveBeenCalledWith(['event']);

    await getFeed(viewer, { tab: 'news' });
    expect(findCandidatePosts).toHaveBeenCalledWith(['announcement', 'update']);

    await getFeed(viewer, { tab: 'all' });
    expect(findCandidatePosts).toHaveBeenCalledWith(undefined);
  });

  it('keeps the response shape stable — no new fields beyond the existing contract', async () => {
    findViewerFeedContext.mockResolvedValue(baseViewerContext);
    findCandidatePosts.mockResolvedValue([post()]);

    const results = await getFeed(viewer, { tab: 'all' });
    const result = results[0];
    expect(result).toBeDefined();

    expect(Object.keys(result!).sort()).toEqual(
      ['authorId', 'body', 'id', 'isOfficial', 'isPinned', 'kind'].sort(),
    );
  });
});

describe('likePost', () => {
  it('404s on a post that does not exist', async () => {
    findPostById.mockResolvedValue(null);
    await expect(likePost(viewer, 'missing-post')).rejects.toMatchObject({ status: 404 });
    expect(likePostRepo).not.toHaveBeenCalled();
  });

  it('is idempotent: liking twice returns the same success shape both times', async () => {
    findPostById.mockResolvedValue(post());
    likePostRepo.mockResolvedValue({ postId: 'post-id', userId: viewer.id });
    countLikes.mockResolvedValue(1);

    const first = await likePost(viewer, 'post-id');
    const second = await likePost(viewer, 'post-id');

    expect(first).toEqual({ postId: 'post-id', liked: true, likesCount: 1 });
    expect(second).toEqual(first);
    // The repository's upsert is what makes this idempotent at the DB
    // level; the service just has to call it, not special-case retries.
    expect(likePostRepo).toHaveBeenCalledTimes(2);
    expect(likePostRepo).toHaveBeenCalledWith('post-id', viewer.id);
  });
});

describe('createComment', () => {
  it('404s on a post that does not exist', async () => {
    findPostById.mockResolvedValue(null);
    await expect(createComment(viewer, 'missing-post', { body: 'hi' })).rejects.toMatchObject({
      status: 404,
    });
    expect(createCommentRepo).not.toHaveBeenCalled();
  });

  it('creates a top-level comment', async () => {
    findPostById.mockResolvedValue(post());
    createCommentRepo.mockResolvedValue({
      id: 'comment-1',
      postId: 'post-id',
      authorId: viewer.id,
      parentId: null,
      body: 'nice post',
    });

    const result = await createComment(viewer, 'post-id', { body: 'nice post' });

    expect(result).toEqual({
      id: 'comment-1',
      postId: 'post-id',
      authorId: viewer.id,
      parentId: null,
      body: 'nice post',
    });
    expect(createCommentRepo).toHaveBeenCalledWith({
      postId: 'post-id',
      authorId: viewer.id,
      parentId: null,
      body: 'nice post',
    });
  });

  it('allows a reply whose parentId is an existing comment on the same post', async () => {
    findPostById.mockResolvedValue(post());
    findCommentById.mockResolvedValue({ id: 'comment-1', postId: 'post-id' });
    createCommentRepo.mockResolvedValue({
      id: 'comment-2',
      postId: 'post-id',
      authorId: viewer.id,
      parentId: 'comment-1',
      body: 'a reply',
    });

    const result = await createComment(viewer, 'post-id', {
      body: 'a reply',
      parentId: 'comment-1',
    });

    expect(result.parentId).toBe('comment-1');
  });

  it('400s a reply whose parentId does not exist', async () => {
    findPostById.mockResolvedValue(post());
    findCommentById.mockResolvedValue(null);

    await expect(
      createComment(viewer, 'post-id', { body: 'a reply', parentId: 'ghost-comment' }),
    ).rejects.toMatchObject({ status: 400 });
    expect(createCommentRepo).not.toHaveBeenCalled();
  });

  it('400s a reply whose parentId belongs to a different post', async () => {
    findPostById.mockResolvedValue(post());
    findCommentById.mockResolvedValue({ id: 'comment-1', postId: 'a-different-post' });

    await expect(
      createComment(viewer, 'post-id', { body: 'a reply', parentId: 'comment-1' }),
    ).rejects.toMatchObject({ status: 400 });
    expect(createCommentRepo).not.toHaveBeenCalled();
  });
});

describe('createPost', () => {
  const staff = { id: 'staff-1', roles: ['admin'] as const };

  it('403s a non-staff member posting an announcement', async () => {
    await expect(createPost(viewer, { kind: 'announcement', body: 'hi' })).rejects.toMatchObject({
      status: 403,
    });
    expect(createPostRepo).not.toHaveBeenCalled();
  });

  it('allows staff to post an announcement, setting isOfficial', async () => {
    createPostRepo.mockResolvedValue({
      id: 'post-2',
      authorId: 'staff-1',
      kind: 'announcement',
      body: 'big news',
      isOfficial: true,
      isPinned: false,
    });

    await createPost(staff, { kind: 'announcement', body: 'big news' });

    expect(createPostRepo).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'announcement', isOfficial: true }),
    );
  });

  it('400s an eventId that does not reference an existing event', async () => {
    eventExists.mockResolvedValue(false);
    await expect(
      createPost(viewer, { kind: 'update', body: 'hi', eventId: 'ghost-event' }),
    ).rejects.toMatchObject({ status: 400 });
    expect(createPostRepo).not.toHaveBeenCalled();
  });

  it('allows a regular member to post a non-announcement kind', async () => {
    createPostRepo.mockResolvedValue({
      id: 'post-3',
      authorId: 'u1',
      kind: 'update',
      body: 'hi',
      isOfficial: false,
      isPinned: false,
    });

    await createPost(viewer, { kind: 'update', body: 'hi' });

    expect(createPostRepo).toHaveBeenCalledWith(
      expect.objectContaining({ authorId: 'u1', isOfficial: false }),
    );
  });
});

describe('createReport', () => {
  it('creates a report scoped to the reporter', async () => {
    createReportRepo.mockResolvedValue({
      id: 'report-1',
      targetType: 'post',
      targetId: 'p1',
      status: 'open',
    });

    const result = await createReport(viewer, {
      targetType: 'post',
      targetId: 'p1',
      reason: 'spam',
    });

    expect(createReportRepo).toHaveBeenCalledWith(
      expect.objectContaining({ reporterId: 'u1', targetType: 'post', targetId: 'p1' }),
    );
    expect(result.status).toBe('open');
  });
});
