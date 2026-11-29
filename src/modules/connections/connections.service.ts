import { HttpError } from '../../lib/http-error.js';
import type { Viewer } from '../../lib/privacy.js';
import * as connectionsRepository from './connections.repository.js';
import type {
  Connection,
  CreateConnectionBody,
  UpdateConnectionBody,
} from './connections.schemas.js';

type ConnectionRow = { requesterId: string; addresseeId: string; status: string };

function shape(row: ConnectionRow): Connection {
  return {
    requesterId: row.requesterId,
    addresseeId: row.addresseeId,
    status: row.status as Connection['status'],
  };
}

export async function listConnections(viewer: Viewer): Promise<Connection[]> {
  const rows = await connectionsRepository.findConnectionsForUser(viewer.id);
  return rows.map(shape);
}

/**
 * Idempotent: requesting a connection that already exists in either
 * direction — requested, connected, or declined — just returns its
 * current state instead of erroring on the composite-key conflict.
 */
export async function createConnection(
  viewer: Viewer,
  body: CreateConnectionBody,
): Promise<Connection> {
  if (body.addresseeId === viewer.id) {
    throw HttpError.badRequest('Cannot connect with yourself');
  }

  const target = await connectionsRepository.findActiveProfileById(body.addresseeId);
  if (!target || target.status !== 'active') {
    throw HttpError.notFound('Member not found');
  }

  const existing = await connectionsRepository.findConnectionBetween(viewer.id, body.addresseeId);
  if (existing) {
    return shape(existing);
  }

  const created = await connectionsRepository.createConnectionRequest(viewer.id, body.addresseeId);
  return shape(created);
}

/**
 * Only the addressee of a pending request can accept/decline it. Replaying
 * the same decision on an already-decided request is idempotent (returns
 * the current state); a genuinely conflicting decision is a 409, same
 * pattern as the admin membership-approval flow.
 */
export async function updateConnection(
  viewer: Viewer,
  otherUserId: string,
  body: UpdateConnectionBody,
): Promise<Connection> {
  const incoming = await connectionsRepository.findIncomingRequest(otherUserId, viewer.id);
  if (!incoming) {
    throw HttpError.notFound('No pending connection request from that member');
  }

  if (incoming.status !== 'requested') {
    if (incoming.status === body.status) {
      return shape(incoming);
    }
    throw HttpError.conflict(
      `Connection was already ${incoming.status}; cannot change it to ${body.status}`,
    );
  }

  const updated = await connectionsRepository.updateConnectionStatus(
    otherUserId,
    viewer.id,
    body.status,
  );
  return shape(updated);
}
