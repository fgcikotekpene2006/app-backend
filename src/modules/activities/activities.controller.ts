import type { Request, Response } from 'express';

import { viewerFromReq } from '../../lib/viewer.js';
import * as activitiesService from './activities.service.js';
import type { CreateRecordBody, ExecutiveTermBody, ProjectBody } from './activities.schemas.js';

export function listActivities(req: Request, _res: Response): void {
  activitiesService.listActivities(viewerFromReq(req));
}

export function createRecord(req: Request, _res: Response): void {
  activitiesService.createRecord(viewerFromReq(req), req.body as CreateRecordBody);
}

export function listExecutiveTerms(req: Request, _res: Response): void {
  activitiesService.listExecutiveTerms(viewerFromReq(req));
}

export function createExecutiveTerm(req: Request, _res: Response): void {
  activitiesService.createExecutiveTerm(viewerFromReq(req), req.body as ExecutiveTermBody);
}

export function updateExecutiveTerm(req: Request, _res: Response): void {
  activitiesService.updateExecutiveTerm(
    viewerFromReq(req),
    req.params.id as string,
    req.body as ExecutiveTermBody,
  );
}

export function deleteExecutiveTerm(req: Request, _res: Response): void {
  activitiesService.deleteExecutiveTerm(viewerFromReq(req), req.params.id as string);
}

export function listProjects(req: Request, _res: Response): void {
  activitiesService.listProjects(viewerFromReq(req));
}

export function createProject(req: Request, _res: Response): void {
  activitiesService.createProject(viewerFromReq(req), req.body as ProjectBody);
}

export function updateProject(req: Request, _res: Response): void {
  activitiesService.updateProject(
    viewerFromReq(req),
    req.params.id as string,
    req.body as ProjectBody,
  );
}

export function deleteProject(req: Request, _res: Response): void {
  activitiesService.deleteProject(viewerFromReq(req), req.params.id as string);
}
