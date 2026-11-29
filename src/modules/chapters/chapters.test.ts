import { describe, expect, it } from 'vitest';

import { HttpError } from '../../lib/http-error.js';
import { joinChapter, leaveChapter, listChapters, setHomeChapter } from './chapters.service.js';

const viewer = { id: 'u1', roles: ['member'] as const };

describe('chapters.service', () => {
  it('every endpoint is not implemented yet', () => {
    expect(() => listChapters(viewer)).toThrow(HttpError);
    expect(() => joinChapter(viewer, 'c1')).toThrow(HttpError);
    expect(() => leaveChapter(viewer, 'c1')).toThrow(HttpError);
    expect(() => setHomeChapter(viewer, { chapterId: 'c1' })).toThrow(HttpError);
  });
});
