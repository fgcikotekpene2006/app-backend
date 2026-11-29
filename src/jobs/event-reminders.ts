import type PgBoss from 'pg-boss';

import { getEmailsByIds } from '../lib/auth-users.js';
import { eventReminderTemplate } from '../lib/email/templates/index.js';
import { logger } from '../lib/logger.js';
import { prisma } from '../lib/prisma.js';
import { send } from '../lib/queue.js';

const QUEUE = 'event-reminders';
const HOURLY_CRON = '0 * * * *'; // checked hourly; reminds for events starting in the next 24h

export async function register(boss: PgBoss): Promise<void> {
  await boss.createQueue(QUEUE);
  await boss.work(QUEUE, async () => {
    logger.info('running event-reminders job');

    const now = new Date();
    const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const in25h = new Date(now.getTime() + 25 * 60 * 60 * 1000);

    // Window matches the hourly cadence so each event is reminded once.
    const events = await prisma.event.findMany({
      where: { startsAt: { gte: in24h, lt: in25h } },
      include: {
        rsvps: { where: { status: { in: ['going', 'maybe'] } }, select: { userId: true } },
      },
    });

    for (const event of events) {
      const userIds = event.rsvps.map((r) => r.userId);
      const emailsById = await getEmailsByIds(userIds);
      const members = await prisma.profile.findMany({
        where: { id: { in: userIds } },
        select: { id: true, fullName: true },
      });

      for (const member of members) {
        const email = emailsById.get(member.id);
        if (!email) continue;
        const { subject, html } = eventReminderTemplate(member.fullName, event.title);
        await send('send-email', {
          to: email,
          template: 'event-reminder',
          data: { subject, html },
        });
      }
    }
  });

  await boss.schedule(QUEUE, HOURLY_CRON, {}, { tz: 'Africa/Lagos' });
}
