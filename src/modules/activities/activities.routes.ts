import { Router } from 'express';

import { BEARER_AUTH, registry } from '../../lib/openapi.js';
import { requirePermission } from '../../middleware/require-permission.js';
import { validate } from '../../middleware/validate.js';
import * as activitiesController from './activities.controller.js';
import {
  activitiesResponseSchema,
  activityIdParamSchema,
  activityRecordSchema,
  createRecordBodySchema,
  executiveTermBodySchema,
  executiveTermSchema,
  executiveTermsResponseSchema,
  projectBodySchema,
  projectSchema,
  projectsResponseSchema,
  updateExecutiveTermBodySchema,
  updateProjectBodySchema,
} from './activities.schemas.js';

export const activitiesRouter = Router();

registry.registerPath({
  method: 'get',
  path: '/activities',
  description: 'List activity records (achievements, future plans, milestones).',
  tags: ['activities'],
  security: BEARER_AUTH,
  responses: {
    200: {
      description: 'OK',
      content: { 'application/json': { schema: activitiesResponseSchema } },
    },
  },
});
activitiesRouter.get(
  '/activities',
  requirePermission('browse'),
  activitiesController.listActivities,
);

registry.registerPath({
  method: 'post',
  path: '/activities/records',
  description: 'Create an activity record (admin).',
  tags: ['activities'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: createRecordBodySchema } } } },
  responses: {
    201: {
      description: 'Created',
      content: { 'application/json': { schema: activityRecordSchema } },
    },
  },
});
activitiesRouter.post(
  '/activities/records',
  requirePermission('approve'),
  validate({ body: createRecordBodySchema }),
  activitiesController.createRecord,
);

registry.registerPath({
  method: 'get',
  path: '/activities/executive-terms',
  description: 'List executive terms.',
  tags: ['activities'],
  security: BEARER_AUTH,
  responses: {
    200: {
      description: 'OK',
      content: { 'application/json': { schema: executiveTermsResponseSchema } },
    },
  },
});
activitiesRouter.get(
  '/activities/executive-terms',
  requirePermission('browse'),
  activitiesController.listExecutiveTerms,
);

registry.registerPath({
  method: 'post',
  path: '/activities/executive-terms',
  description: 'Create an executive term (admin).',
  tags: ['activities'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: executiveTermBodySchema } } } },
  responses: {
    201: {
      description: 'Created',
      content: { 'application/json': { schema: executiveTermSchema } },
    },
  },
});
activitiesRouter.post(
  '/activities/executive-terms',
  requirePermission('approve'),
  validate({ body: executiveTermBodySchema }),
  activitiesController.createExecutiveTerm,
);

registry.registerPath({
  method: 'patch',
  path: '/activities/executive-terms/{id}',
  description: 'Update an executive term (admin).',
  tags: ['activities'],
  security: BEARER_AUTH,
  request: {
    params: activityIdParamSchema,
    body: { content: { 'application/json': { schema: updateExecutiveTermBodySchema } } },
  },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: executiveTermSchema } } },
    404: { description: 'Executive term not found' },
  },
});
activitiesRouter.patch(
  '/activities/executive-terms/:id',
  requirePermission('approve'),
  validate({ params: activityIdParamSchema, body: updateExecutiveTermBodySchema }),
  activitiesController.updateExecutiveTerm,
);

registry.registerPath({
  method: 'delete',
  path: '/activities/executive-terms/{id}',
  description: 'Delete an executive term (admin).',
  tags: ['activities'],
  security: BEARER_AUTH,
  request: { params: activityIdParamSchema },
  responses: {
    204: { description: 'Deleted' },
    404: { description: 'Executive term not found' },
  },
});
activitiesRouter.delete(
  '/activities/executive-terms/:id',
  requirePermission('approve'),
  validate({ params: activityIdParamSchema }),
  activitiesController.deleteExecutiveTerm,
);

registry.registerPath({
  method: 'get',
  path: '/activities/projects',
  description: 'List projects.',
  tags: ['activities'],
  security: BEARER_AUTH,
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: projectsResponseSchema } } },
  },
});
activitiesRouter.get(
  '/activities/projects',
  requirePermission('browse'),
  activitiesController.listProjects,
);

registry.registerPath({
  method: 'post',
  path: '/activities/projects',
  description: 'Create a project (admin).',
  tags: ['activities'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: projectBodySchema } } } },
  responses: {
    201: { description: 'Created', content: { 'application/json': { schema: projectSchema } } },
  },
});
activitiesRouter.post(
  '/activities/projects',
  requirePermission('approve'),
  validate({ body: projectBodySchema }),
  activitiesController.createProject,
);

registry.registerPath({
  method: 'patch',
  path: '/activities/projects/{id}',
  description: 'Update a project (admin).',
  tags: ['activities'],
  security: BEARER_AUTH,
  request: {
    params: activityIdParamSchema,
    body: { content: { 'application/json': { schema: updateProjectBodySchema } } },
  },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: projectSchema } } },
    404: { description: 'Project not found' },
  },
});
activitiesRouter.patch(
  '/activities/projects/:id',
  requirePermission('approve'),
  validate({ params: activityIdParamSchema, body: updateProjectBodySchema }),
  activitiesController.updateProject,
);

registry.registerPath({
  method: 'delete',
  path: '/activities/projects/{id}',
  description: 'Delete a project (admin).',
  tags: ['activities'],
  security: BEARER_AUTH,
  request: { params: activityIdParamSchema },
  responses: {
    204: { description: 'Deleted' },
    404: { description: 'Project not found' },
  },
});
activitiesRouter.delete(
  '/activities/projects/:id',
  requirePermission('approve'),
  validate({ params: activityIdParamSchema }),
  activitiesController.deleteProject,
);
