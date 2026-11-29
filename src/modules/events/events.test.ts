import { afterEach, describe, expect, it, vi } from 'vitest';

const findEvents = vi.fn();
const findEventById = vi.fn();
const createEventRepo = vi.fn();
const updateEventRepo = vi.fn();
const upsertRsvp = vi.fn();
const findAnnouncements = vi.fn();
const createAnnouncementRepo = vi.fn();

vi.mock('./events.repository.js', () => ({
  findEvents,
  findEventById,
  createEvent: createEventRepo,
  updateEvent: updateEventRepo,
  upsertRsvp,
  findAnnouncements,
  createAnnouncement: createAnnouncementRepo,
}));

const {
  createAnnouncement,
  createEvent,
  getIcs,
  listAnnouncements,
  listEvents,
  rsvp,
  updateEvent,
} = await import('./events.service.js');

const viewer = { id: 'viewer-1', roles: ['admin'] as const };

const baseEvent = {
  id: 'event-1',
  title: 'Annual Reunion',
  type: 'reunion' as const,
  startsAt: new Date('2027-01-01T10:00:00Z'),
  endsAt: new Date('2027-01-01T14:00:00Z'),
  venue: 'Ikot Ekpene HQ',
  description: 'The big one',
};

afterEach(() => {
  vi.clearAllMocks();
});

describe('listEvents', () => {
  it('shapes events and caches per tab', async () => {
    findEvents.mockResolvedValue([baseEvent]);
    await listEvents(viewer, { tab: 'upcoming' });
    await listEvents(viewer, { tab: 'upcoming' });
    expect(findEvents).toHaveBeenCalledTimes(1);
    expect(findEvents).toHaveBeenCalledWith('upcoming');
  });

  it('a different tab is a separate cache entry', async () => {
    findEvents.mockResolvedValue([]);
    await listEvents(viewer, { tab: 'upcoming' });
    await listEvents(viewer, { tab: 'past' });
    expect(findEvents).toHaveBeenCalledTimes(2);
  });
});

describe('createEvent', () => {
  it('creates an event with parsed dates', async () => {
    createEventRepo.mockResolvedValue(baseEvent);
    const result = await createEvent(viewer, {
      title: 'Annual Reunion',
      type: 'reunion',
      startsAt: '2027-01-01T10:00:00Z',
      isOnline: false,
    });
    expect(createEventRepo).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Annual Reunion', createdBy: 'viewer-1' }),
    );
    expect(result.id).toBe('event-1');
  });
});

describe('updateEvent', () => {
  it('404s an event that does not exist', async () => {
    findEventById.mockResolvedValue(null);
    await expect(updateEvent(viewer, 'ghost', {})).rejects.toMatchObject({ status: 404 });
    expect(updateEventRepo).not.toHaveBeenCalled();
  });

  it('only passes through fields present in the patch', async () => {
    findEventById.mockResolvedValue(baseEvent);
    updateEventRepo.mockResolvedValue(baseEvent);
    await updateEvent(viewer, 'event-1', { venue: 'New Venue' });
    expect(updateEventRepo).toHaveBeenCalledWith('event-1', { venue: 'New Venue' });
  });
});

describe('rsvp', () => {
  it('404s an event that does not exist', async () => {
    findEventById.mockResolvedValue(null);
    await expect(rsvp(viewer, 'ghost', { status: 'going', guests: 0 })).rejects.toMatchObject({
      status: 404,
    });
  });

  it('is idempotent: upserts rather than erroring on a repeat RSVP', async () => {
    findEventById.mockResolvedValue(baseEvent);
    await rsvp(viewer, 'event-1', { status: 'going', guests: 2 });
    await rsvp(viewer, 'event-1', { status: 'maybe', guests: 0 });
    expect(upsertRsvp).toHaveBeenCalledTimes(2);
    expect(upsertRsvp).toHaveBeenLastCalledWith('event-1', 'viewer-1', 'maybe', 0);
  });
});

describe('getIcs', () => {
  it('404s an event that does not exist', async () => {
    findEventById.mockResolvedValue(null);
    await expect(getIcs(viewer, 'ghost')).rejects.toMatchObject({ status: 404 });
  });

  it('renders a VCALENDAR with the event details', async () => {
    findEventById.mockResolvedValue(baseEvent);
    const ics = await getIcs(viewer, 'event-1');
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('SUMMARY:Annual Reunion');
    expect(ics).toContain('LOCATION:Ikot Ekpene HQ');
    expect(ics).toContain('END:VCALENDAR');
  });
});

describe('announcements', () => {
  it('lists and caches announcements', async () => {
    findAnnouncements.mockResolvedValue([
      { id: 'post-1', body: 'hi', createdAt: new Date('2026-11-29T00:00:00Z') },
    ]);
    await listAnnouncements(viewer);
    await listAnnouncements(viewer);
    expect(findAnnouncements).toHaveBeenCalledTimes(1);
  });

  it('creates an announcement post', async () => {
    createAnnouncementRepo.mockResolvedValue({
      id: 'post-2',
      body: 'big news',
      createdAt: new Date('2026-11-29T00:00:00Z'),
    });
    const result = await createAnnouncement(viewer, { body: 'big news' });
    expect(createAnnouncementRepo).toHaveBeenCalledWith('viewer-1', 'big news');
    expect(result.body).toBe('big news');
  });
});
