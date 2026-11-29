import { Router } from 'express';

import { BEARER_AUTH, registry } from '../../lib/openapi.js';
import { requirePermission } from '../../middleware/require-permission.js';
import { validate } from '../../middleware/validate.js';
import * as eventsController from './events.controller.js';
import {
  announcementSchema,
  announcementsResponseSchema,
  createAnnouncementBodySchema,
  createEventBodySchema,
  eventIdParamSchema,
  eventSchema,
  eventsQuerySchema,
  eventsResponseSchema,
  rsvpBodySchema,
  rsvpResponseSchema,
  updateEventBodySchema,
} from './events.schemas.js';

export const eventsRouter = Router();

registry.registerPath({
  method: 'get',
  path: '/events',
  description: 'List events, upcoming or past.',
  tags: ['events'],
  security: BEARER_AUTH,
  request: { query: eventsQuerySchema },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: eventsResponseSchema } } },
  },
});
eventsRouter.get(
  '/events',
  requirePermission('browse'),
  validate({ query: eventsQuerySchema }),
  eventsController.listEvents,
);

registry.registerPath({
  method: 'post',
  path: '/events',
  description: 'Create an event (admin).',
  tags: ['events'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: createEventBodySchema } } } },
  responses: {
    201: { description: 'Created', content: { 'application/json': { schema: eventSchema } } },
  },
});
eventsRouter.post(
  '/events',
  requirePermission('publish'),
  validate({ body: createEventBodySchema }),
  eventsController.createEvent,
);

registry.registerPath({
  method: 'patch',
  path: '/events/{id}',
  description: 'Update an event.',
  tags: ['events'],
  security: BEARER_AUTH,
  request: {
    params: eventIdParamSchema,
    body: { content: { 'application/json': { schema: updateEventBodySchema } } },
  },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: eventSchema } } },
    404: { description: 'Event not found' },
  },
});
eventsRouter.patch(
  '/events/:id',
  requirePermission('publish'),
  validate({ params: eventIdParamSchema, body: updateEventBodySchema }),
  eventsController.updateEvent,
);

registry.registerPath({
  method: 'post',
  path: '/events/{id}/rsvp',
  description: 'RSVP to an event. Idempotent — re-RSVPing updates the one row, never duplicates.',
  tags: ['events'],
  security: BEARER_AUTH,
  request: {
    params: eventIdParamSchema,
    body: { content: { 'application/json': { schema: rsvpBodySchema } } },
  },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: rsvpResponseSchema } } },
    404: { description: 'Event not found' },
  },
});
eventsRouter.post(
  '/events/:id/rsvp',
  requirePermission('participate'),
  validate({ params: eventIdParamSchema, body: rsvpBodySchema }),
  eventsController.rsvp,
);

registry.registerPath({
  method: 'get',
  path: '/events/{id}/ics',
  description: 'Download an .ics calendar file for an event.',
  tags: ['events'],
  security: BEARER_AUTH,
  request: { params: eventIdParamSchema },
  responses: {
    200: { description: 'OK', content: { 'text/calendar': { schema: { type: 'string' } } } },
    404: { description: 'Event not found' },
  },
});
eventsRouter.get(
  '/events/:id/ics',
  requirePermission('browse'),
  validate({ params: eventIdParamSchema }),
  eventsController.getIcs,
);

registry.registerPath({
  method: 'get',
  path: '/announcements',
  description: 'List announcements.',
  tags: ['events'],
  security: BEARER_AUTH,
  responses: {
    200: {
      description: 'OK',
      content: { 'application/json': { schema: announcementsResponseSchema } },
    },
  },
});
eventsRouter.get('/announcements', requirePermission('browse'), eventsController.listAnnouncements);

registry.registerPath({
  method: 'post',
  path: '/announcements',
  description: 'Publish an announcement.',
  tags: ['events'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: createAnnouncementBodySchema } } } },
  responses: {
    201: {
      description: 'Created',
      content: { 'application/json': { schema: announcementSchema } },
    },
  },
});
eventsRouter.post(
  '/announcements',
  requirePermission('publish'),
  validate({ body: createAnnouncementBodySchema }),
  eventsController.createAnnouncement,
);
