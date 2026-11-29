import { afterEach, describe, expect, it, vi } from 'vitest';

const findActivityRecords = vi.fn();
const createActivityRecordRepo = vi.fn();
const findExecutiveTerms = vi.fn();
const findExecutiveTermById = vi.fn();
const createExecutiveTermRepo = vi.fn();
const updateExecutiveTermRepo = vi.fn();
const deleteExecutiveTermRepo = vi.fn();
const findProjects = vi.fn();
const findProjectById = vi.fn();
const createProjectRepo = vi.fn();
const updateProjectRepo = vi.fn();
const deleteProjectRepo = vi.fn();

vi.mock('./activities.repository.js', () => ({
  findActivityRecords,
  createActivityRecord: createActivityRecordRepo,
  findExecutiveTerms,
  findExecutiveTermById,
  createExecutiveTerm: createExecutiveTermRepo,
  updateExecutiveTerm: updateExecutiveTermRepo,
  deleteExecutiveTerm: deleteExecutiveTermRepo,
  findProjects,
  findProjectById,
  createProject: createProjectRepo,
  updateProject: updateProjectRepo,
  deleteProject: deleteProjectRepo,
}));

const {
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
} = await import('./activities.service.js');

const viewer = { id: 'admin-1', roles: ['admin'] as const };

afterEach(() => {
  vi.clearAllMocks();
});

describe('activity records', () => {
  it('lists and caches records', async () => {
    findActivityRecords.mockResolvedValue([
      { id: 'r1', kind: 'achievement', title: 'PhD', body: null, happenedOn: null },
    ]);
    await listActivities(viewer);
    await listActivities(viewer);
    expect(findActivityRecords).toHaveBeenCalledTimes(1);
  });

  it('creates a record', async () => {
    createActivityRecordRepo.mockResolvedValue({
      id: 'r2',
      kind: 'milestone',
      title: '20th anniversary',
      body: null,
      happenedOn: null,
    });
    const result = await createRecord(viewer, { kind: 'milestone', title: '20th anniversary' });
    expect(createActivityRecordRepo).toHaveBeenCalledWith(
      expect.objectContaining({ createdBy: 'admin-1', title: '20th anniversary' }),
    );
    expect(result.id).toBe('r2');
  });
});

describe('executive terms', () => {
  const term = {
    id: 't1',
    profileId: null,
    displayName: 'Jane Doe',
    office: 'President',
    termStart: new Date('2026-01-01T00:00:00Z'),
    termEnd: null,
  };

  it('lists and caches terms', async () => {
    findExecutiveTerms.mockResolvedValue([term]);
    await listExecutiveTerms(viewer);
    await listExecutiveTerms(viewer);
    expect(findExecutiveTerms).toHaveBeenCalledTimes(1);
  });

  it('creates a term', async () => {
    createExecutiveTermRepo.mockResolvedValue(term);
    await createExecutiveTerm(viewer, {
      displayName: 'Jane Doe',
      office: 'President',
      termStart: '2026-01-01T00:00:00Z',
    });
    expect(createExecutiveTermRepo).toHaveBeenCalled();
  });

  it('404s updating a term that does not exist', async () => {
    findExecutiveTermById.mockResolvedValue(null);
    await expect(updateExecutiveTerm(viewer, 'ghost', {})).rejects.toMatchObject({ status: 404 });
    expect(updateExecutiveTermRepo).not.toHaveBeenCalled();
  });

  it('updates only the patched fields', async () => {
    findExecutiveTermById.mockResolvedValue(term);
    updateExecutiveTermRepo.mockResolvedValue({ ...term, office: 'Vice President' });
    await updateExecutiveTerm(viewer, 't1', { office: 'Vice President' });
    expect(updateExecutiveTermRepo).toHaveBeenCalledWith('t1', { office: 'Vice President' });
  });

  it('404s deleting a term that does not exist', async () => {
    findExecutiveTermById.mockResolvedValue(null);
    await expect(deleteExecutiveTerm(viewer, 'ghost')).rejects.toMatchObject({ status: 404 });
    expect(deleteExecutiveTermRepo).not.toHaveBeenCalled();
  });

  it('deletes an existing term', async () => {
    findExecutiveTermById.mockResolvedValue(term);
    await deleteExecutiveTerm(viewer, 't1');
    expect(deleteExecutiveTermRepo).toHaveBeenCalledWith('t1');
  });
});

describe('projects', () => {
  const project = {
    id: 'p1',
    name: 'Borehole',
    status: 'planned' as const,
    description: null,
    raisedKobo: 0n,
    targetKobo: 5_000_000n,
  };

  it('lists and caches projects, shaping kobo as strings', async () => {
    findProjects.mockResolvedValue([project]);
    const [result] = await listProjects(viewer);
    await listProjects(viewer);
    expect(findProjects).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({ raisedKobo: '0', targetKobo: '5000000' });
  });

  it('creates a project, parsing targetKobo', async () => {
    createProjectRepo.mockResolvedValue(project);
    await createProject(viewer, { name: 'Borehole', status: 'planned', targetKobo: '5000000' });
    expect(createProjectRepo).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Borehole', targetKobo: 5_000_000n }),
    );
  });

  it('404s updating a project that does not exist', async () => {
    findProjectById.mockResolvedValue(null);
    await expect(updateProject(viewer, 'ghost', {})).rejects.toMatchObject({ status: 404 });
  });

  it('404s deleting a project that does not exist', async () => {
    findProjectById.mockResolvedValue(null);
    await expect(deleteProject(viewer, 'ghost')).rejects.toMatchObject({ status: 404 });
  });

  it('deletes an existing project', async () => {
    findProjectById.mockResolvedValue(project);
    await deleteProject(viewer, 'p1');
    expect(deleteProjectRepo).toHaveBeenCalledWith('p1');
  });
});
