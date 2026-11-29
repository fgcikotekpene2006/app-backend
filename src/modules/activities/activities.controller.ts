import type { Request, Response } from 'express';

import { ApiResponse } from '../../lib/http-response.js';
import { viewerFromReq } from '../../lib/viewer.js';
import * as activitiesService from './activities.service.js';
import type {
  CreateRecordBody,
  ExecutiveTermBody,
  ProjectBody,
  UpdateExecutiveTermBody,
  UpdateProjectBody,
} from './activities.schemas.js';

export async function listActivities(req: Request, res: Response): Promise<void> {
  const records = await activitiesService.listActivities(viewerFromReq(req));
  ApiResponse.ok(res, { records });
}

export async function createRecord(req: Request, res: Response): Promise<void> {
  const record = await activitiesService.createRecord(
    viewerFromReq(req),
    req.body as CreateRecordBody,
  );
  ApiResponse.created(res, record);
}

export async function listExecutiveTerms(req: Request, res: Response): Promise<void> {
  const executiveTerms = await activitiesService.listExecutiveTerms(viewerFromReq(req));
  ApiResponse.ok(res, { executiveTerms });
}

export async function createExecutiveTerm(req: Request, res: Response): Promise<void> {
  const term = await activitiesService.createExecutiveTerm(
    viewerFromReq(req),
    req.body as ExecutiveTermBody,
  );
  ApiResponse.created(res, term);
}

export async function updateExecutiveTerm(req: Request, res: Response): Promise<void> {
  const term = await activitiesService.updateExecutiveTerm(
    viewerFromReq(req),
    req.params.id as string,
    req.body as UpdateExecutiveTermBody,
  );
  ApiResponse.ok(res, term);
}

export async function deleteExecutiveTerm(req: Request, res: Response): Promise<void> {
  await activitiesService.deleteExecutiveTerm(viewerFromReq(req), req.params.id as string);
  ApiResponse.noContent(res);
}

export async function listProjects(req: Request, res: Response): Promise<void> {
  const projects = await activitiesService.listProjects(viewerFromReq(req));
  ApiResponse.ok(res, { projects });
}

export async function createProject(req: Request, res: Response): Promise<void> {
  const project = await activitiesService.createProject(
    viewerFromReq(req),
    req.body as ProjectBody,
  );
  ApiResponse.created(res, project);
}

export async function updateProject(req: Request, res: Response): Promise<void> {
  const project = await activitiesService.updateProject(
    viewerFromReq(req),
    req.params.id as string,
    req.body as UpdateProjectBody,
  );
  ApiResponse.ok(res, project);
}

export async function deleteProject(req: Request, res: Response): Promise<void> {
  await activitiesService.deleteProject(viewerFromReq(req), req.params.id as string);
  ApiResponse.noContent(res);
}
