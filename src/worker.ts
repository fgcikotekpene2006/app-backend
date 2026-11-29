import './lib/money.js';
import { register as registerDuesReminders } from './jobs/dues-reminders.js';
import { register as registerEventReminders } from './jobs/event-reminders.js';
import { register as registerReportExport } from './jobs/report-export.js';
import { register as registerSendEmail } from './jobs/send-email.js';
import { register as registerWeeklyDigest } from './jobs/weekly-digest.js';
import { logger } from './lib/logger.js';
import { getQueue, stopQueue } from './lib/queue.js';

async function main(): Promise<void> {
  const boss = await getQueue();
  logger.info('worker connected to pg-boss');

  await registerSendEmail(boss);
  await registerReportExport(boss);
  await registerDuesReminders(boss); // 2 scheduled crons (monthly + 7-days-before)
  await registerWeeklyDigest(boss); // 1 scheduled cron
  await registerEventReminders(boss); // 1 scheduled cron

  logger.info('worker registered 4 scheduled jobs');

  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.on(signal, () => {
      void stopQueue().finally(() => process.exit(0));
    });
  }
}

main().catch((error: unknown) => {
  logger.error({ err: error }, 'worker failed to start');
  process.exit(1);
});
