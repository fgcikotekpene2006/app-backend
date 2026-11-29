import { prisma } from '../../lib/prisma.js';
import type { ConnectionStatus } from '@prisma/client';

export function findConnectionsForUser(userId: string) {
  return prisma.connection.findMany({
    where: { OR: [{ requesterId: userId }, { addresseeId: userId }] },
  });
}

export function findConnectionBetween(userA: string, userB: string) {
  return prisma.connection.findFirst({
    where: {
      OR: [
        { requesterId: userA, addresseeId: userB },
        { requesterId: userB, addresseeId: userA },
      ],
    },
  });
}

export function findIncomingRequest(requesterId: string, addresseeId: string) {
  return prisma.connection.findUnique({
    where: { requesterId_addresseeId: { requesterId, addresseeId } },
  });
}

export function createConnectionRequest(requesterId: string, addresseeId: string) {
  return prisma.connection.create({
    data: { requesterId, addresseeId, status: 'requested' },
  });
}

export function updateConnectionStatus(
  requesterId: string,
  addresseeId: string,
  status: ConnectionStatus,
) {
  return prisma.connection.update({
    where: { requesterId_addresseeId: { requesterId, addresseeId } },
    data: { status },
  });
}

export function findActiveProfileById(id: string) {
  return prisma.profile.findUnique({ where: { id }, select: { id: true, status: true } });
}
