import { afterEach, describe, expect, it, vi } from 'vitest';

const findConnectionsForUser = vi.fn();
const findConnectionBetween = vi.fn();
const findIncomingRequest = vi.fn();
const createConnectionRequest = vi.fn();
const updateConnectionStatus = vi.fn();
const findActiveProfileById = vi.fn();

vi.mock('./connections.repository.js', () => ({
  findConnectionsForUser,
  findConnectionBetween,
  findIncomingRequest,
  createConnectionRequest,
  updateConnectionStatus,
  findActiveProfileById,
}));

const { createConnection, listConnections, updateConnection } =
  await import('./connections.service.js');

const viewer = { id: 'viewer-1', roles: ['member'] as const };

afterEach(() => {
  vi.clearAllMocks();
});

describe('listConnections', () => {
  it('shapes every row for the viewer', async () => {
    findConnectionsForUser.mockResolvedValue([
      { requesterId: 'viewer-1', addresseeId: 'other', status: 'connected' },
    ]);
    const result = await listConnections(viewer);
    expect(result).toEqual([
      { requesterId: 'viewer-1', addresseeId: 'other', status: 'connected' },
    ]);
  });
});

describe('createConnection', () => {
  it('400s a self-connection attempt', async () => {
    await expect(createConnection(viewer, { addresseeId: 'viewer-1' })).rejects.toMatchObject({
      status: 400,
    });
    expect(findActiveProfileById).not.toHaveBeenCalled();
  });

  it('404s a target that does not exist or is not active', async () => {
    findActiveProfileById.mockResolvedValue(null);
    await expect(createConnection(viewer, { addresseeId: 'ghost' })).rejects.toMatchObject({
      status: 404,
    });
  });

  it('creates a new request when none exists yet', async () => {
    findActiveProfileById.mockResolvedValue({ id: 'target-1', status: 'active' });
    findConnectionBetween.mockResolvedValue(null);
    createConnectionRequest.mockResolvedValue({
      requesterId: 'viewer-1',
      addresseeId: 'target-1',
      status: 'requested',
    });

    const result = await createConnection(viewer, { addresseeId: 'target-1' });

    expect(createConnectionRequest).toHaveBeenCalledWith('viewer-1', 'target-1');
    expect(result.status).toBe('requested');
  });

  it('is idempotent: re-requesting an existing relationship returns its current state', async () => {
    findActiveProfileById.mockResolvedValue({ id: 'target-1', status: 'active' });
    findConnectionBetween.mockResolvedValue({
      requesterId: 'target-1',
      addresseeId: 'viewer-1',
      status: 'connected',
    });

    const result = await createConnection(viewer, { addresseeId: 'target-1' });

    expect(createConnectionRequest).not.toHaveBeenCalled();
    expect(result).toEqual({
      requesterId: 'target-1',
      addresseeId: 'viewer-1',
      status: 'connected',
    });
  });
});

describe('updateConnection', () => {
  it('404s when there is no incoming request from that member', async () => {
    findIncomingRequest.mockResolvedValue(null);
    await expect(updateConnection(viewer, 'other', { status: 'connected' })).rejects.toMatchObject({
      status: 404,
    });
  });

  it('accepts a pending request', async () => {
    findIncomingRequest.mockResolvedValue({
      requesterId: 'other',
      addresseeId: 'viewer-1',
      status: 'requested',
    });
    updateConnectionStatus.mockResolvedValue({
      requesterId: 'other',
      addresseeId: 'viewer-1',
      status: 'connected',
    });

    const result = await updateConnection(viewer, 'other', { status: 'connected' });

    expect(updateConnectionStatus).toHaveBeenCalledWith('other', 'viewer-1', 'connected');
    expect(result.status).toBe('connected');
  });

  it('replaying the same decision on an already-decided request is idempotent', async () => {
    findIncomingRequest.mockResolvedValue({
      requesterId: 'other',
      addresseeId: 'viewer-1',
      status: 'connected',
    });

    const result = await updateConnection(viewer, 'other', { status: 'connected' });

    expect(updateConnectionStatus).not.toHaveBeenCalled();
    expect(result.status).toBe('connected');
  });

  it('409s a conflicting decision on an already-decided request', async () => {
    findIncomingRequest.mockResolvedValue({
      requesterId: 'other',
      addresseeId: 'viewer-1',
      status: 'connected',
    });

    await expect(updateConnection(viewer, 'other', { status: 'declined' })).rejects.toMatchObject({
      status: 409,
    });
    expect(updateConnectionStatus).not.toHaveBeenCalled();
  });
});
