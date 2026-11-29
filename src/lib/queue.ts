import PgBoss from 'pg-boss';

import { env } from '../config/env.js';

export interface JobPayloads {
  'send-email': { to: string; template: string; data: Record<string, unknown> };
  'dues-reminders': Record<string, never>;
  'weekly-digest': Record<string, never>;
  'event-reminders': Record<string, never>;
  'report-export': { requestedBy: string; kind: 'payments'; format: 'csv' | 'pdf' };
}

export type JobName = keyof JobPayloads;

let boss: PgBoss | undefined;

/**
 * pg-boss singleton. Uses DIRECT_URL rather than the pooled DATABASE_URL —
 * pg-boss holds long-lived sessions (advisory locks, LISTEN/NOTIFY) that a
 * Supavisor transaction-mode pooler will not sustain.
 */
export async function getQueue(): Promise<PgBoss> {
  if (!boss) {
    boss = new PgBoss({ connectionString: env.DIRECT_URL, schema: 'pgboss' });
    boss.on('error', (error) => {
      console.error('pg-boss error', error);
    });
    await boss.start();
  }
  return boss;
}

export async function send<T extends JobName>(
  name: T,
  data: JobPayloads[T],
): Promise<string | null> {
  const queue = await getQueue();
  return queue.send(name, data);
}

export async function stopQueue(): Promise<void> {
  if (boss) {
    await boss.stop();
    boss = undefined;
  }
}
