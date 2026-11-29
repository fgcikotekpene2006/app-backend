import { z } from 'zod';

import { registry } from '../../lib/openapi.js';
import { idParamSchema } from '../../lib/schemas.js';

export { idParamSchema as eventIdParamSchema };

export const eventsQuerySchema = registry.register(
  'EventsQuery',
  z.object({ tab: z.enum(['upcoming', 'past']).default('upcoming') }),
);
export type EventsQuery = z.infer<typeof eventsQuerySchema>;

export const createEventBodySchema = registry.register(
  'CreateEventBody',
  z.object({
    title: z.string().min(1).max(200),
    type: z.enum(['meeting', 'chapter', 'reunion']),
    startsAt: z.string().datetime(),
    endsAt: z.string().datetime().optional(),
    venue: z.string().max(200).optional(),
    isOnline: z.boolean().default(false),
    cohortId: z.string().uuid().optional(),
    chapterId: z.string().uuid().optional(),
    description: z.string().max(5000).optional(),
  }),
);
export type CreateEventBody = z.infer<typeof createEventBodySchema>;

export const updateEventBodySchema = registry.register(
  'UpdateEventBody',
  createEventBodySchema.partial(),
);
export type UpdateEventBody = z.infer<typeof updateEventBodySchema>;

export const rsvpBodySchema = registry.register(
  'RsvpBody',
  z.object({
    status: z.enum(['going', 'maybe', 'not_going']),
    guests: z.number().int().min(0).max(10).default(0),
  }),
);
export type RsvpBody = z.infer<typeof rsvpBodySchema>;

export const createAnnouncementBodySchema = registry.register(
  'CreateAnnouncementBody',
  z.object({ body: z.string().min(1).max(5000) }),
);
export type CreateAnnouncementBody = z.infer<typeof createAnnouncementBodySchema>;

export const eventSchema = registry.register(
  'Event',
  z.object({
    id: z.string().uuid(),
    title: z.string(),
    type: z.enum(['meeting', 'chapter', 'reunion']),
    startsAt: z.string().datetime(),
    endsAt: z.string().datetime().nullable(),
  }),
);
export type Event = z.infer<typeof eventSchema>;

export const eventsResponseSchema = registry.register(
  'EventsResponse',
  z.object({ events: z.array(eventSchema) }),
);

export const rsvpResponseSchema = registry.register(
  'RsvpResponse',
  z.object({
    eventId: z.string().uuid(),
    status: z.enum(['going', 'maybe', 'not_going']),
    guests: z.number().int(),
  }),
);
export type RsvpResponse = z.infer<typeof rsvpResponseSchema>;

export const announcementSchema = registry.register(
  'Announcement',
  z.object({
    id: z.string().uuid(),
    body: z.string(),
    createdAt: z.string().datetime(),
  }),
);
export type Announcement = z.infer<typeof announcementSchema>;

export const announcementsResponseSchema = registry.register(
  'AnnouncementsResponse',
  z.object({ announcements: z.array(announcementSchema) }),
);
