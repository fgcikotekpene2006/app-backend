import type { Request, Response } from 'express';

import { viewerFromReq } from '../../lib/viewer.js';
import * as eventsService from './events.service.js';
import type {
  CreateAnnouncementBody,
  CreateEventBody,
  EventsQuery,
  RsvpBody,
  UpdateEventBody,
} from './events.schemas.js';

export async function listEvents(req: Request, res: Response): Promise<void> {
  const events = await eventsService.listEvents(viewerFromReq(req), req.query as EventsQuery);
  res.json({ events });
}

export async function createEvent(req: Request, res: Response): Promise<void> {
  const event = await eventsService.createEvent(viewerFromReq(req), req.body as CreateEventBody);
  res.status(201).json(event);
}

export async function updateEvent(req: Request, res: Response): Promise<void> {
  const event = await eventsService.updateEvent(
    viewerFromReq(req),
    req.params.id as string,
    req.body as UpdateEventBody,
  );
  res.json(event);
}

export async function rsvp(req: Request, res: Response): Promise<void> {
  const result = await eventsService.rsvp(
    viewerFromReq(req),
    req.params.id as string,
    req.body as RsvpBody,
  );
  res.json(result);
}

export async function getIcs(req: Request, res: Response): Promise<void> {
  const ics = await eventsService.getIcs(viewerFromReq(req), req.params.id as string);
  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.send(ics);
}

export async function listAnnouncements(req: Request, res: Response): Promise<void> {
  const announcements = await eventsService.listAnnouncements(viewerFromReq(req));
  res.json({ announcements });
}

export async function createAnnouncement(req: Request, res: Response): Promise<void> {
  const announcement = await eventsService.createAnnouncement(
    viewerFromReq(req),
    req.body as CreateAnnouncementBody,
  );
  res.status(201).json(announcement);
}
