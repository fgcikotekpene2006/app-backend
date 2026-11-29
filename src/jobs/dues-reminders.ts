import type PgBoss from 'pg-boss';

import { getEmailsByIds } from '../lib/auth-users.js';
import { duesReminderTemplate } from '../lib/email/templates/index.js';
import { logger } from '../lib/logger.js';
import { prisma } from '../lib/prisma.js';
import { send } from '../lib/queue.js';

const QUEUE = 'dues-reminders';
const MONTHLY_CRON = '0 7 1 * *'; // 07:00 on the 1st of every month
const SEVEN_DAYS_BEFORE_CRON = '0 7 * * *'; // checked daily; fires only when a due_date is 7 days out

async function remindMembersWithOutstandingDues(): Promise<void> {
  const items = await prisma.duesItem.findMany({
    include: { payments: { select: { memberId: true, status: true } } },
  });

  for (const item of items) {
    const paidMemberIds = new Set(
      item.payments.filter((p) => p.status === 'confirmed').map((p) => p.memberId),
    );
    const members = await prisma.profile.findMany({
      where: {
        status: 'active',
        cohortId: item.cohortId ?? undefined,
        id: { notIn: [...paidMemberIds] },
      },
      select: { id: true, fullName: true },
    });
    const emailsById = await getEmailsByIds(members.map((m) => m.id));

    for (const member of members) {
      const email = emailsById.get(member.id);
      if (!email) continue;
      const { subject, html } = duesReminderTemplate(member.fullName, item.label);
      await send('send-email', { to: email, template: 'dues-reminder', data: { subject, html } });
    }
  }
}

async function hasAnyDueWithinSevenDays(): Promise<boolean> {
  const now = new Date();
  const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const dueSoon = await prisma.duesItem.findFirst({
    where: { dueDate: { gte: now, lte: in7Days } },
  });
  return dueSoon !== null;
}

export async function register(boss: PgBoss): Promise<void> {
  await boss.createQueue(QUEUE);
  await boss.work<{ trigger: 'monthly' | 'seven-days-before' }>(QUEUE, async (jobs) => {
    for (const job of jobs) {
      logger.info({ trigger: job.data.trigger }, 'running dues-reminders job');
      if (job.data.trigger === 'monthly' || (await hasAnyDueWithinSevenDays())) {
        await remindMembersWithOutstandingDues();
      }
    }
  });

  await boss.schedule(QUEUE, MONTHLY_CRON, { trigger: 'monthly' }, { tz: 'Africa/Lagos' });
  await boss.schedule(
    QUEUE,
    SEVEN_DAYS_BEFORE_CRON,
    { trigger: 'seven-days-before' },
    { tz: 'Africa/Lagos' },
  );
}
