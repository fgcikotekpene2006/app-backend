import { HttpError } from '../../lib/http-error.js';
import type { Viewer } from '../../lib/privacy.js';
import type {
  CreateAnnouncementBody,
  CreateEventBody,
  EventsQuery,
  RsvpBody,
  UpdateEventBody,
} from './events.schemas.js';

export function listEvents(_viewer: Viewer, _query: EventsQuery): never {
  throw HttpError.notImplemented('GET /events is not implemented yet');
}

export function createEvent(_viewer: Viewer, _body: CreateEventBody): never {
  throw HttpError.notImplemented('POST /events is not implemented yet');
}

export function updateEvent(_viewer: Viewer, _eventId: string, _body: UpdateEventBody): never {
  throw HttpError.notImplemented('PATCH /events/:id is not implemented yet');
}

export function rsvp(_viewer: Viewer, _eventId: string, _body: RsvpBody): never {
  throw HttpError.notImplemented('POST /events/:id/rsvp is not implemented yet');
}

export function getIcs(_viewer: Viewer, _eventId: string): never {
  throw HttpError.notImplemented('GET /events/:id/ics is not implemented yet');
}

export function listAnnouncements(_viewer: Viewer): never {
  throw HttpError.notImplemented('GET /announcements is not implemented yet');
}

export function createAnnouncement(_viewer: Viewer, _body: CreateAnnouncementBody): never {
  throw HttpError.notImplemented('POST /announcements is not implemented yet');
}
