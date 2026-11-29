import { describe, expect, it } from 'vitest';

import { HttpError } from '../../lib/http-error.js';
import {
  createExecutiveTerm,
  createProject,
  createRecord,
  deleteExecutiveTerm,
  deleteProject,
  listActivities,
  listExecutiveTerms,
  listProjects,
  updateExecutiveTerm,
  updateProject,
} from './activities.service.js';

const viewer = { id: 'u1', roles: ['admin'] as const };
const term = { displayName: 'Jane Doe', office: 'President', termStart: new Date().toISOString() };
const project = { name: 'Borehole', status: 'planned' as const };

describe('activities.service', () => {
  it('every endpoint is not implemented yet', () => {
    expect(() => listActivities(viewer)).toThrow(HttpError);
    expect(() =>
      createRecord(viewer, { kind: 'achievement', title: 'First graduate PhD' }),
    ).toThrow(HttpError);
    expect(() => listExecutiveTerms(viewer)).toThrow(HttpError);
    expect(() => createExecutiveTerm(viewer, term)).toThrow(HttpError);
    expect(() => updateExecutiveTerm(viewer, 't1', term)).toThrow(HttpError);
    expect(() => deleteExecutiveTerm(viewer, 't1')).toThrow(HttpError);
    expect(() => listProjects(viewer)).toThrow(HttpError);
    expect(() => createProject(viewer, project)).toThrow(HttpError);
    expect(() => updateProject(viewer, 'p1', project)).toThrow(HttpError);
    expect(() => deleteProject(viewer, 'p1')).toThrow(HttpError);
  });
});
