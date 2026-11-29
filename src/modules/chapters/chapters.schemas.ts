import { z } from 'zod';

import { registry } from '../../lib/openapi.js';
import { idParamSchema } from '../../lib/schemas.js';

export { idParamSchema as chapterIdParamSchema };

export const homeChapterBodySchema = registry.register(
  'HomeChapterBody',
  z.object({ chapterId: z.string().uuid() }),
);
export type HomeChapterBody = z.infer<typeof homeChapterBodySchema>;

export const chapterSchema = registry.register(
  'Chapter',
  z.object({
    id: z.string().uuid(),
    name: z.string(),
    city: z.string().nullable(),
    country: z.string().nullable(),
    kind: z.enum(['hq', 'active', 'diaspora', 'emerging']),
  }),
);
export type Chapter = z.infer<typeof chapterSchema>;

export const chaptersResponseSchema = registry.register(
  'ChaptersResponse',
  z.object({ chapters: z.array(chapterSchema) }),
);

export const joinChapterResponseSchema = registry.register(
  'JoinChapterResponse',
  z.object({ joined: z.boolean() }),
);

export const homeChapterResponseSchema = registry.register(
  'HomeChapterResponse',
  z.object({ homeChapterId: z.string().uuid() }),
);
