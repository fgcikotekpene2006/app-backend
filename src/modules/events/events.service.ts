import { cache, cached } from '../../lib/cache.js';
import { HttpError } from '../../lib/http-error.js';
import type { Viewer } from '../../lib/privacy.js';
import * as eventsRepository from './events.repository.js';
import type {
  Announcement,
  CreateAnnouncementBody,
  CreateEventBody,
  Event,
  EventsQuery,
  RsvpBody,
  RsvpResponse,
  UpdateEventBody,
} from './events.schemas.js';

const EVENTS_CACHE_TTL_SECONDS = 30;
const ANNOUNCEMENTS_CACHE_KEY = 'events:announcements';
const EVENTS_CACHE_PREFIX = 'events:';

function eventsCacheKey(tab: EventsQuery['tab']): string {
  return `${EVENTS_CACHE_PREFIX}${tab}`;
}

type EventRow = Awaited<ReturnType<typeof eventsRepository.findEventById>>;

function shapeEvent(event: NonNullable<EventRow>): Event {
  return {
    id: event.id,
    title: event.title,
    type: event.type,
    startsAt: event.startsAt.toISOString(),
    endsAt: event.endsAt ? event.endsAt.toISOString() : null,
  };
}

export async function listEvents(_viewer: Viewer, query: EventsQuery): Promise<Event[]> {
  const events = await cached(eventsCacheKey(query.tab), EVENTS_CACHE_TTL_SECONDS, () =>
    eventsRepository.findEvents(query.tab),
  );
  return events.map(shapeEvent);
}

export async function createEvent(viewer: Viewer, body: CreateEventBody): Promise<Event> {
  const event = await eventsRepository.createEvent({
    title: body.title,
    type: body.type,
    startsAt: new Date(body.startsAt),
    endsAt: body.endsAt ? new Date(body.endsAt) : null,
    venue: body.venue ?? null,
    isOnline: body.isOnline,
    cohortId: body.cohortId ?? null,
    chapterId: body.chapterId ?? null,
    description: body.description ?? null,
    createdBy: viewer.id,
  });
  await cache.deleteByPrefix(EVENTS_CACHE_PREFIX);
  return shapeEvent(event);
}

export async function updateEvent(
  _viewer: Viewer,
  eventId: string,
  body: UpdateEventBody,
): Promise<Event> {
  const existing = await eventsRepository.findEventById(eventId);
  if (!existing) {
    throw HttpError.notFound('Event not found');
  }

  const updated = await eventsRepository.updateEvent(eventId, {
    ...(body.title !== undefined && { title: body.title }),
    ...(body.type !== undefined && { type: body.type }),
    ...(body.startsAt !== undefined && { startsAt: new Date(body.startsAt) }),
    ...(body.endsAt !== undefined && { endsAt: body.endsAt ? new Date(body.endsAt) : null }),
    ...(body.venue !== undefined && { venue: body.venue ?? null }),
    ...(body.isOnline !== undefined && { isOnline: body.isOnline }),
    ...(body.description !== undefined && { description: body.description ?? null }),
  });
  await cache.deleteByPrefix(EVENTS_CACHE_PREFIX);
  return shapeEvent(updated);
}

/** Idempotent: re-RSVPing (even with a different status/guest count) just updates the one row. */
export async function rsvp(viewer: Viewer, eventId: string, body: RsvpBody): Promise<RsvpResponse> {
  const event = await eventsRepository.findEventById(eventId);
  if (!event) {
    throw HttpError.notFound('Event not found');
  }
  await eventsRepository.upsertRsvp(eventId, viewer.id, body.status, body.guests);
  return { eventId, status: body.status, guests: body.guests };
}

function toIcsDate(date: Date): string {
  return `${date.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`;
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export async function getIcs(_viewer: Viewer, eventId: string): Promise<string> {
  const event = await eventsRepository.findEventById(eventId);
  if (!event) {
    throw HttpError.notFound('Event not found');
  }

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    "PRODID:-//FGC Ikot Ekpene '06 Network//EN",
    'BEGIN:VEVENT',
    `UID:${event.id}@fgcikotekpene06.network`,
    `DTSTAMP:${toIcsDate(new Date())}`,
    `DTSTART:${toIcsDate(event.startsAt)}`,
    ...(event.endsAt ? [`DTEND:${toIcsDate(event.endsAt)}`] : []),
    `SUMMARY:${escapeIcsText(event.title)}`,
    ...(event.venue ? [`LOCATION:${escapeIcsText(event.venue)}`] : []),
    ...(event.description ? [`DESCRIPTION:${escapeIcsText(event.description)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n');
}

type AnnouncementRow = Awaited<ReturnType<typeof eventsRepository.findAnnouncements>>[number];

function shapeAnnouncement(post: AnnouncementRow): Announcement {
  return { id: post.id, body: post.body, createdAt: post.createdAt.toISOString() };
}

export async function listAnnouncements(_viewer: Viewer): Promise<Announcement[]> {
  const posts = await cached(ANNOUNCEMENTS_CACHE_KEY, EVENTS_CACHE_TTL_SECONDS, () =>
    eventsRepository.findAnnouncements(),
  );
  return posts.map(shapeAnnouncement);
}

export async function createAnnouncement(
  viewer: Viewer,
  body: CreateAnnouncementBody,
): Promise<Announcement> {
  const post = await eventsRepository.createAnnouncement(viewer.id, body.body);
  await Promise.all([
    cache.delete(ANNOUNCEMENTS_CACHE_KEY),
    // An announcement is also a Post, so it can show up in the feed.
    cache.deleteByPrefix('feed:'),
  ]);
  return shapeAnnouncement(post);
}
