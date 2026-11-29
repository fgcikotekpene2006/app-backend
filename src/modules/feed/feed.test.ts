import { describe, expect, it, vi } from 'vitest';

import { HttpError } from '../../lib/http-error.js';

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

vi.mock('./feed.repository.js', () => ({
  findViewerFeedContext,
  findCandidatePosts,
}));

const { createComment, createPost, createReport, getFeed, likePost } =
  await import('./feed.service.js');

const viewer = { id: 'u1', roles: ['member'] as const };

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

describe('feed.service — remaining endpoints are not implemented yet', () => {
  it('every other endpoint still throws', () => {
    expect(() => createPost(viewer, { kind: 'update', body: 'hi' })).toThrow(HttpError);
    expect(() => likePost(viewer, 'p1')).toThrow(HttpError);
    expect(() => createComment(viewer, 'p1', { body: 'hi' })).toThrow(HttpError);
    expect(() =>
      createReport(viewer, { targetType: 'post', targetId: 'p1', reason: 'spam' }),
    ).toThrow(HttpError);
  });
});
