import type PgBoss from 'pg-boss';

import { getEmailProvider } from '../lib/email/provider.js';
import { logger } from '../lib/logger.js';
import type { JobPayloads } from '../lib/queue.js';

const QUEUE = 'send-email';

export async function register(boss: PgBoss): Promise<void> {
  await boss.createQueue(QUEUE);
  await boss.work<JobPayloads['send-email']>(QUEUE, async (jobs) => {
    for (const job of jobs) {
      const { to, template, data } = job.data;
      logger.info({ to, template }, 'sending email');
      await getEmailProvider().send({
        to,
        subject: data.subject as string,
        html: data.html as string,
      });
    }
  });
}
