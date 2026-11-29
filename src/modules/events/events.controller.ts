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

export function listEvents(req: Request, _res: Response): void {
  eventsService.listEvents(viewerFromReq(req), req.query as EventsQuery);
}

export function createEvent(req: Request, _res: Response): void {
  eventsService.createEvent(viewerFromReq(req), req.body as CreateEventBody);
}

export function updateEvent(req: Request, _res: Response): void {
  eventsService.updateEvent(
    viewerFromReq(req),
    req.params.id as string,
    req.body as UpdateEventBody,
  );
}

export function rsvp(req: Request, _res: Response): void {
  eventsService.rsvp(viewerFromReq(req), req.params.id as string, req.body as RsvpBody);
}

export function getIcs(req: Request, _res: Response): void {
  eventsService.getIcs(viewerFromReq(req), req.params.id as string);
}

export function listAnnouncements(req: Request, _res: Response): void {
  eventsService.listAnnouncements(viewerFromReq(req));
}

export function createAnnouncement(req: Request, _res: Response): void {
  eventsService.createAnnouncement(viewerFromReq(req), req.body as CreateAnnouncementBody);
}
