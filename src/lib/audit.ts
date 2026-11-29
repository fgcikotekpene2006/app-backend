import { prisma } from './prisma.js';

/**
 * Records an entry in activity_log. Every approval, payment change, role
 * change and moderation action must call this.
 */
export async function logActivity(
  actorId: string | null,
  action: string,
  entity: string,
  entityId: string,
  isPublic = false,
): Promise<void> {
  await prisma.activityLog.create({
    data: {
      actorId,
      action,
      entity,
      entityId,
      isPublic,
    },
  });
}
