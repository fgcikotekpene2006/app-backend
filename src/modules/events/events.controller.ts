import type { Request, Response } from 'express';

import { ApiResponse } from '../../lib/http-response.js';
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
  ApiResponse.ok(res, { events });
}

export async function createEvent(req: Request, res: Response): Promise<void> {
  const event = await eventsService.createEvent(viewerFromReq(req), req.body as CreateEventBody);
  ApiResponse.created(res, event);
}

export async function updateEvent(req: Request, res: Response): Promise<void> {
  const event = await eventsService.updateEvent(
    viewerFromReq(req),
    req.params.id as string,
    req.body as UpdateEventBody,
  );
  ApiResponse.ok(res, event);
}

export async function rsvp(req: Request, res: Response): Promise<void> {
  const result = await eventsService.rsvp(
    viewerFromReq(req),
    req.params.id as string,
    req.body as RsvpBody,
  );
  ApiResponse.ok(res, result);
}

export async function getIcs(req: Request, res: Response): Promise<void> {
  const ics = await eventsService.getIcs(viewerFromReq(req), req.params.id as string);
  ApiResponse.raw(res, 'text/calendar; charset=utf-8', ics);
}

export async function listAnnouncements(req: Request, res: Response): Promise<void> {
  const announcements = await eventsService.listAnnouncements(viewerFromReq(req));
  ApiResponse.ok(res, { announcements });
}

export async function createAnnouncement(req: Request, res: Response): Promise<void> {
  const announcement = await eventsService.createAnnouncement(
    viewerFromReq(req),
    req.body as CreateAnnouncementBody,
  );
  ApiResponse.created(res, announcement);
}
