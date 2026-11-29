import { cache, cached } from '../../lib/cache.js';
import { HttpError } from '../../lib/http-error.js';
import { parseKobo } from '../../lib/money.js';
import type { Viewer } from '../../lib/privacy.js';
import * as activitiesRepository from './activities.repository.js';
import type {
  ActivityRecordDto,
  CreateRecordBody,
  ExecutiveTermBody,
  ExecutiveTermDto,
  ProjectBody,
  ProjectDto,
  UpdateExecutiveTermBody,
  UpdateProjectBody,
} from './activities.schemas.js';

const ACTIVITIES_CACHE_TTL_SECONDS = 60;
const RECORDS_CACHE_KEY = 'activities:records';
const EXECUTIVE_TERMS_CACHE_KEY = 'activities:executive-terms';
const PROJECTS_CACHE_KEY = 'activities:projects';

type RecordRow = Awaited<ReturnType<typeof activitiesRepository.findActivityRecords>>[number];

function shapeRecord(record: RecordRow): ActivityRecordDto {
  return {
    id: record.id,
    kind: record.kind,
    title: record.title,
    body: record.body,
    happenedOn: record.happenedOn ? record.happenedOn.toISOString() : null,
  };
}

export async function listActivities(_viewer: Viewer): Promise<ActivityRecordDto[]> {
  const records = await cached(RECORDS_CACHE_KEY, ACTIVITIES_CACHE_TTL_SECONDS, () =>
    activitiesRepository.findActivityRecords(),
  );
  return records.map(shapeRecord);
}

export async function createRecord(
  viewer: Viewer,
  body: CreateRecordBody,
): Promise<ActivityRecordDto> {
  const record = await activitiesRepository.createActivityRecord({
    kind: body.kind,
    title: body.title,
    body: body.body ?? null,
    happenedOn: body.happenedOn ? new Date(body.happenedOn) : null,
    createdBy: viewer.id,
  });
  await cache.delete(RECORDS_CACHE_KEY);
  return shapeRecord(record);
}

type TermRow = Awaited<ReturnType<typeof activitiesRepository.findExecutiveTerms>>[number];

function shapeTerm(term: TermRow): ExecutiveTermDto {
  return {
    id: term.id,
    profileId: term.profileId,
    displayName: term.displayName,
    office: term.office,
    termStart: term.termStart.toISOString(),
    termEnd: term.termEnd ? term.termEnd.toISOString() : null,
  };
}

export async function listExecutiveTerms(_viewer: Viewer): Promise<ExecutiveTermDto[]> {
  const terms = await cached(EXECUTIVE_TERMS_CACHE_KEY, ACTIVITIES_CACHE_TTL_SECONDS, () =>
    activitiesRepository.findExecutiveTerms(),
  );
  return terms.map(shapeTerm);
}

export async function createExecutiveTerm(
  _viewer: Viewer,
  body: ExecutiveTermBody,
): Promise<ExecutiveTermDto> {
  const term = await activitiesRepository.createExecutiveTerm({
    profileId: body.profileId ?? null,
    displayName: body.displayName,
    office: body.office,
    termStart: new Date(body.termStart),
    termEnd: body.termEnd ? new Date(body.termEnd) : null,
  });
  await cache.delete(EXECUTIVE_TERMS_CACHE_KEY);
  return shapeTerm(term);
}

export async function updateExecutiveTerm(
  _viewer: Viewer,
  id: string,
  body: UpdateExecutiveTermBody,
): Promise<ExecutiveTermDto> {
  const existing = await activitiesRepository.findExecutiveTermById(id);
  if (!existing) {
    throw HttpError.notFound('Executive term not found');
  }

  const term = await activitiesRepository.updateExecutiveTerm(id, {
    ...(body.profileId !== undefined && { profileId: body.profileId ?? null }),
    ...(body.displayName !== undefined && { displayName: body.displayName }),
    ...(body.office !== undefined && { office: body.office }),
    ...(body.termStart !== undefined && { termStart: new Date(body.termStart) }),
    ...(body.termEnd !== undefined && { termEnd: body.termEnd ? new Date(body.termEnd) : null }),
  });
  await cache.delete(EXECUTIVE_TERMS_CACHE_KEY);
  return shapeTerm(term);
}

export async function deleteExecutiveTerm(_viewer: Viewer, id: string): Promise<void> {
  const existing = await activitiesRepository.findExecutiveTermById(id);
  if (!existing) {
    throw HttpError.notFound('Executive term not found');
  }
  await activitiesRepository.deleteExecutiveTerm(id);
  await cache.delete(EXECUTIVE_TERMS_CACHE_KEY);
}

type ProjectRow = Awaited<ReturnType<typeof activitiesRepository.findProjects>>[number];

function shapeProject(project: ProjectRow): ProjectDto {
  return {
    id: project.id,
    name: project.name,
    status: project.status,
    description: project.description,
    raisedKobo: project.raisedKobo.toString(),
    targetKobo: project.targetKobo ? project.targetKobo.toString() : null,
  };
}

export async function listProjects(_viewer: Viewer): Promise<ProjectDto[]> {
  const projects = await cached(PROJECTS_CACHE_KEY, ACTIVITIES_CACHE_TTL_SECONDS, () =>
    activitiesRepository.findProjects(),
  );
  return projects.map(shapeProject);
}

export async function createProject(_viewer: Viewer, body: ProjectBody): Promise<ProjectDto> {
  const project = await activitiesRepository.createProject({
    name: body.name,
    status: body.status,
    description: body.description ?? null,
    targetKobo: body.targetKobo ? parseKobo(body.targetKobo) : null,
  });
  await cache.delete(PROJECTS_CACHE_KEY);
  return shapeProject(project);
}

export async function updateProject(
  _viewer: Viewer,
  id: string,
  body: UpdateProjectBody,
): Promise<ProjectDto> {
  const existing = await activitiesRepository.findProjectById(id);
  if (!existing) {
    throw HttpError.notFound('Project not found');
  }

  const project = await activitiesRepository.updateProject(id, {
    ...(body.name !== undefined && { name: body.name }),
    ...(body.status !== undefined && { status: body.status }),
    ...(body.description !== undefined && { description: body.description ?? null }),
    ...(body.targetKobo !== undefined && { targetKobo: parseKobo(body.targetKobo) }),
  });
  await cache.delete(PROJECTS_CACHE_KEY);
  return shapeProject(project);
}

export async function deleteProject(_viewer: Viewer, id: string): Promise<void> {
  const existing = await activitiesRepository.findProjectById(id);
  if (!existing) {
    throw HttpError.notFound('Project not found');
  }
  await activitiesRepository.deleteProject(id);
  await cache.delete(PROJECTS_CACHE_KEY);
}
