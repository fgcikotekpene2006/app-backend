import type PgBoss from 'pg-boss';

import { getEmailsByIds } from '../lib/auth-users.js';
import { weeklyDigestTemplate } from '../lib/email/templates/index.js';
import { logger } from '../lib/logger.js';
import { prisma } from '../lib/prisma.js';
import { send } from '../lib/queue.js';

const QUEUE = 'weekly-digest';
const MONDAY_0700_CRON = '0 7 * * 1'; // Monday 07:00 Africa/Lagos

async function buildSummaryHtml(): Promise<string> {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [posts, events] = await Promise.all([
    prisma.post.count({ where: { createdAt: { gte: since } } }),
    prisma.event.findMany({
      where: { startsAt: { gte: new Date() } },
      orderBy: { startsAt: 'asc' },
      take: 5,
      select: { title: true, startsAt: true },
    }),
  ]);

  const eventsHtml = events
    .map((e) => `<li>${e.title} — ${e.startsAt.toDateString()}</li>`)
    .join('');
  return `<p>${posts} new posts this week.</p><ul>${eventsHtml}</ul>`;
}

export async function register(boss: PgBoss): Promise<void> {
  await boss.createQueue(QUEUE);
  await boss.work(QUEUE, async () => {
    logger.info('running weekly-digest job');
    const summaryHtml = await buildSummaryHtml();
    const members = await prisma.profile.findMany({
      where: { status: 'active' },
      select: { id: true, fullName: true },
    });
    const emailsById = await getEmailsByIds(members.map((m) => m.id));

    for (const member of members) {
      const email = emailsById.get(member.id);
      if (!email) continue;
      const { subject, html } = weeklyDigestTemplate(member.fullName, summaryHtml);
      await send('send-email', { to: email, template: 'weekly-digest', data: { subject, html } });
    }
  });

  await boss.schedule(QUEUE, MONDAY_0700_CRON, {}, { tz: 'Africa/Lagos' });
}
