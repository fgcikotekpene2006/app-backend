import { afterEach, describe, expect, it, vi } from 'vitest';

const findChapters = vi.fn();
const findChapterById = vi.fn();
const findMembership = vi.fn();
const joinChapterRepo = vi.fn();
const leaveChapterRepo = vi.fn();
const setHomeChapterRepo = vi.fn();

vi.mock('./chapters.repository.js', () => ({
  findChapters,
  findChapterById,
  findMembership,
  joinChapter: joinChapterRepo,
  leaveChapter: leaveChapterRepo,
  setHomeChapter: setHomeChapterRepo,
}));

const { joinChapter, leaveChapter, listChapters, setHomeChapter } =
  await import('./chapters.service.js');

const viewer = { id: 'viewer-1', roles: ['member'] as const };

afterEach(() => {
  vi.clearAllMocks();
});

describe('listChapters', () => {
  it('shapes the chapter list and caches it', async () => {
    findChapters.mockResolvedValue([
      { id: 'c1', name: 'HQ', city: 'Ikot Ekpene', country: 'Nigeria', kind: 'hq' },
    ]);

    await listChapters(viewer);
    await listChapters(viewer);

    expect(findChapters).toHaveBeenCalledTimes(1);
  });
});

describe('joinChapter', () => {
  it('404s a chapter that does not exist', async () => {
    findChapterById.mockResolvedValue(null);
    await expect(joinChapter(viewer, 'ghost')).rejects.toMatchObject({ status: 404 });
    expect(joinChapterRepo).not.toHaveBeenCalled();
  });

  it('joins (idempotent upsert under the hood)', async () => {
    findChapterById.mockResolvedValue({ id: 'c1' });
    await joinChapter(viewer, 'c1');
    expect(joinChapterRepo).toHaveBeenCalledWith('viewer-1', 'c1');
  });
});

describe('leaveChapter', () => {
  it('never throws, even if not a member', async () => {
    await expect(leaveChapter(viewer, 'c1')).resolves.toBeUndefined();
    expect(leaveChapterRepo).toHaveBeenCalledWith('viewer-1', 'c1');
  });
});

describe('setHomeChapter', () => {
  it('400s if not already a member of that chapter', async () => {
    findMembership.mockResolvedValue(null);
    await expect(setHomeChapter(viewer, { chapterId: 'c1' })).rejects.toMatchObject({
      status: 400,
    });
    expect(setHomeChapterRepo).not.toHaveBeenCalled();
  });

  it('sets the home chapter when already a member', async () => {
    findMembership.mockResolvedValue({ profileId: 'viewer-1', chapterId: 'c1' });
    await setHomeChapter(viewer, { chapterId: 'c1' });
    expect(setHomeChapterRepo).toHaveBeenCalledWith('viewer-1', 'c1');
  });
});
