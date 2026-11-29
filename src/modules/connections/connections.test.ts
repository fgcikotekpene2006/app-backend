import { describe, expect, it } from 'vitest';

import { HttpError } from '../../lib/http-error.js';
import { createConnection, listConnections, updateConnection } from './connections.service.js';

const viewer = { id: 'u1', roles: ['member'] as const };

describe('connections.service', () => {
  it('every endpoint is not implemented yet', () => {
    expect(() => listConnections(viewer)).toThrow(HttpError);
    expect(() => createConnection(viewer, { addresseeId: 'u2' })).toThrow(HttpError);
    expect(() => updateConnection(viewer, 'u2', { status: 'connected' })).toThrow(HttpError);
  });
});
