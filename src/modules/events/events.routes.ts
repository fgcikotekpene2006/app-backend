import { Router } from 'express';

import { BEARER_AUTH, registry } from '../../lib/openapi.js';
import { requirePermission } from '../../middleware/require-permission.js';
import { validate } from '../../middleware/validate.js';
import * as eventsController from './events.controller.js';
import {
  createAnnouncementBodySchema,
  createEventBodySchema,
  eventIdParamSchema,
  eventsQuerySchema,
  eventsResponseSchema,
  rsvpBodySchema,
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
    501: { description: 'Not implemented' },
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
  responses: { 501: { description: 'Not implemented' } },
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
  responses: { 501: { description: 'Not implemented' } },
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
  description: 'RSVP to an event.',
  tags: ['events'],
  security: BEARER_AUTH,
  request: {
    params: eventIdParamSchema,
    body: { content: { 'application/json': { schema: rsvpBodySchema } } },
  },
  responses: { 501: { description: 'Not implemented' } },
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
  responses: { 501: { description: 'Not implemented' } },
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
  responses: { 501: { description: 'Not implemented' } },
});
eventsRouter.get('/announcements', requirePermission('browse'), eventsController.listAnnouncements);

registry.registerPath({
  method: 'post',
  path: '/announcements',
  description: 'Publish an announcement.',
  tags: ['events'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: createAnnouncementBodySchema } } } },
  responses: { 501: { description: 'Not implemented' } },
});
eventsRouter.post(
  '/announcements',
  requirePermission('publish'),
  validate({ body: createAnnouncementBodySchema }),
  eventsController.createAnnouncement,
);
