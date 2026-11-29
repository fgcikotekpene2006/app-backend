import type { Router } from 'express';

import { activitiesRouter } from './modules/activities/activities.routes.js';
import { adminRouter } from './modules/admin/admin.routes.js';
import { businessesRouter } from './modules/businesses/businesses.routes.js';
import { chaptersRouter } from './modules/chapters/chapters.routes.js';
import { connectionsRouter } from './modules/connections/connections.routes.js';
import { dashboardRouter } from './modules/dashboard/dashboard.routes.js';
import { duesRouter } from './modules/dues/dues.routes.js';
import { eventsRouter } from './modules/events/events.routes.js';
import { feedRouter } from './modules/feed/feed.routes.js';
import { galleryRouter } from './modules/gallery/gallery.routes.js';
import { meRouter } from './modules/me/me.routes.js';
import { membersRouter } from './modules/members/members.routes.js';

/** Mounts every domain module's router under /v1. */
export function mountModuleRoutes(router: Router): void {
  router.use(meRouter);
  router.use(dashboardRouter);
  router.use(membersRouter);
  router.use(connectionsRouter);
  router.use(feedRouter);
  router.use(eventsRouter);
  router.use(galleryRouter);
  router.use(chaptersRouter);
  router.use(businessesRouter);
  router.use(duesRouter);
  router.use(activitiesRouter);
  router.use(adminRouter);
}
