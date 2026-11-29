import { HttpError } from '../../lib/http-error.js';
import type { Viewer } from '../../lib/privacy.js';
import type { CreateRecordBody, ExecutiveTermBody, ProjectBody } from './activities.schemas.js';

export function listActivities(_viewer: Viewer): never {
  throw HttpError.notImplemented('GET /activities is not implemented yet');
}

export function createRecord(_viewer: Viewer, _body: CreateRecordBody): never {
  throw HttpError.notImplemented('POST /activities/records is not implemented yet');
}

export function listExecutiveTerms(_viewer: Viewer): never {
  throw HttpError.notImplemented('GET /activities/executive-terms is not implemented yet');
}

export function createExecutiveTerm(_viewer: Viewer, _body: ExecutiveTermBody): never {
  throw HttpError.notImplemented('POST /activities/executive-terms is not implemented yet');
}

export function updateExecutiveTerm(_viewer: Viewer, _id: string, _body: ExecutiveTermBody): never {
  throw HttpError.notImplemented('PATCH /activities/executive-terms/:id is not implemented yet');
}

export function deleteExecutiveTerm(_viewer: Viewer, _id: string): never {
  throw HttpError.notImplemented('DELETE /activities/executive-terms/:id is not implemented yet');
}

export function listProjects(_viewer: Viewer): never {
  throw HttpError.notImplemented('GET /activities/projects is not implemented yet');
}

export function createProject(_viewer: Viewer, _body: ProjectBody): never {
  throw HttpError.notImplemented('POST /activities/projects is not implemented yet');
}

export function updateProject(_viewer: Viewer, _id: string, _body: ProjectBody): never {
  throw HttpError.notImplemented('PATCH /activities/projects/:id is not implemented yet');
}

export function deleteProject(_viewer: Viewer, _id: string): never {
  throw HttpError.notImplemented('DELETE /activities/projects/:id is not implemented yet');
}
