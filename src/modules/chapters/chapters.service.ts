import { cached } from '../../lib/cache.js';
import { HttpError } from '../../lib/http-error.js';
import type { Viewer } from '../../lib/privacy.js';
import * as chaptersRepository from './chapters.repository.js';
import type { Chapter, HomeChapterBody } from './chapters.schemas.js';

const CHAPTERS_CACHE_KEY = 'chapters:all';
const CHAPTERS_CACHE_TTL_SECONDS = 60;

function shape(chapter: {
  id: string;
  name: string;
  city: string | null;
  country: string | null;
  kind: string;
}): Chapter {
  return {
    id: chapter.id,
    name: chapter.name,
    city: chapter.city,
    country: chapter.country,
    kind: chapter.kind as Chapter['kind'],
  };
}

export async function listChapters(_viewer: Viewer): Promise<Chapter[]> {
  const chapters = await cached(CHAPTERS_CACHE_KEY, CHAPTERS_CACHE_TTL_SECONDS, () =>
    chaptersRepository.findChapters(),
  );
  return chapters.map(shape);
}

export async function joinChapter(viewer: Viewer, chapterId: string): Promise<void> {
  const chapter = await chaptersRepository.findChapterById(chapterId);
  if (!chapter) {
    throw HttpError.notFound('Chapter not found');
  }
  await chaptersRepository.joinChapter(viewer.id, chapterId);
}

export async function leaveChapter(viewer: Viewer, chapterId: string): Promise<void> {
  await chaptersRepository.leaveChapter(viewer.id, chapterId);
}

export async function setHomeChapter(viewer: Viewer, body: HomeChapterBody): Promise<void> {
  const membership = await chaptersRepository.findMembership(viewer.id, body.chapterId);
  if (!membership) {
    throw HttpError.badRequest('Join this chapter before setting it as your home chapter');
  }
  await chaptersRepository.setHomeChapter(viewer.id, body.chapterId);
}
