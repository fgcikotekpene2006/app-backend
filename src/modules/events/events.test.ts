import { describe, expect, it } from 'vitest';

import { HttpError } from '../../lib/http-error.js';
import {
  createAnnouncement,
  createEvent,
  getIcs,
  listAnnouncements,
  listEvents,
  rsvp,
  updateEvent,
} from './events.service.js';

const viewer = { id: 'u1', roles: ['member'] as const };

describe('events.service', () => {
  it('every endpoint is not implemented yet', () => {
    expect(() => listEvents(viewer, { tab: 'upcoming' })).toThrow(HttpError);
    expect(() =>
      createEvent(viewer, {
        title: 'Reunion',
        type: 'reunion',
        startsAt: new Date().toISOString(),
        isOnline: false,
      }),
    ).toThrow(HttpError);
    expect(() => updateEvent(viewer, 'e1', {})).toThrow(HttpError);
    expect(() => rsvp(viewer, 'e1', { status: 'going', guests: 0 })).toThrow(HttpError);
    expect(() => getIcs(viewer, 'e1')).toThrow(HttpError);
    expect(() => listAnnouncements(viewer)).toThrow(HttpError);
    expect(() => createAnnouncement(viewer, { body: 'hi' })).toThrow(HttpError);
  });
});
