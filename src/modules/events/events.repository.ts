import type { EventType, Prisma, RsvpStatus } from '@prisma/client';

import { prisma } from '../../lib/prisma.js';

export function findEvents(tab: 'upcoming' | 'past') {
  const now = new Date();
  return prisma.event.findMany({
    where: tab === 'upcoming' ? { startsAt: { gte: now } } : { startsAt: { lt: now } },
    orderBy: { startsAt: tab === 'upcoming' ? 'asc' : 'desc' },
    take: 100,
  });
}

export function findEventById(id: string) {
  return prisma.event.findUnique({ where: { id } });
}

export interface CreateEventInput {
  title: string;
  type: EventType;
  startsAt: Date;
  endsAt: Date | null;
  venue: string | null;
  isOnline: boolean;
  cohortId: string | null;
  chapterId: string | null;
  description: string | null;
  createdBy: string;
}

export function createEvent(data: CreateEventInput) {
  return prisma.event.create({ data });
}

export function updateEvent(id: string, data: Prisma.EventUpdateInput) {
  return prisma.event.update({ where: { id }, data });
}

/** Idempotent by construction: re-RSVPing just updates the existing row. */
export function upsertRsvp(eventId: string, userId: string, status: RsvpStatus, guests: number) {
  return prisma.eventRsvp.upsert({
    where: { eventId_userId: { eventId, userId } },
    update: { status, guests },
    create: { eventId, userId, status, guests },
  });
}

export function findAnnouncements() {
  return prisma.post.findMany({
    where: { kind: 'announcement' },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
}

export function createAnnouncement(authorId: string, body: string) {
  return prisma.post.create({
    data: { authorId, kind: 'announcement', body, isOfficial: true },
  });
}
