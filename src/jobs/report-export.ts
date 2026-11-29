import type PgBoss from 'pg-boss';

import { getEmailById } from '../lib/auth-users.js';
import { logger } from '../lib/logger.js';
import { prisma } from '../lib/prisma.js';
import { send } from '../lib/queue.js';
import { createSignedUrl, supabaseAdmin } from '../lib/supabase-admin.js';
import type { JobPayloads } from '../lib/queue.js';

const QUEUE = 'report-export';

function toCsv(rows: Array<Record<string, unknown>>): string {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0] as Record<string, unknown>);
  const lines = rows.map((row) => headers.map((h) => String(row[h] ?? '')).join(','));
  return [headers.join(','), ...lines].join('\n');
}

export async function register(boss: PgBoss): Promise<void> {
  await boss.createQueue(QUEUE);
  await boss.work<JobPayloads['report-export']>(QUEUE, async (jobs) => {
    for (const job of jobs) {
      const { requestedBy, kind, format } = job.data;
      logger.info({ requestedBy, kind, format }, 'running report-export job');

      if (kind !== 'payments' || format !== 'csv') {
        throw new Error(`report-export: unsupported kind/format ${kind}/${format}`);
      }

      const payments = await prisma.payment.findMany({
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          memberId: true,
          amountKobo: true,
          status: true,
          bankRef: true,
          paidOn: true,
          createdAt: true,
        },
      });

      const csv = toCsv(payments as unknown as Array<Record<string, unknown>>);
      const path = `exports/payments-${Date.now()}.csv`;

      const { error } = await supabaseAdmin.storage
        .from('receipts')
        .upload(path, Buffer.from(csv, 'utf-8'), { contentType: 'text/csv' });
      if (error) {
        throw error;
      }

      const signedUrl = await createSignedUrl('receipts', path);
      const email = await getEmailById(requestedBy);
      if (email) {
        await send('send-email', {
          to: email,
          template: 'report-export',
          data: {
            subject: 'Your payments export is ready',
            html: `<p>Your export is ready: <a href="${signedUrl}">${signedUrl}</a></p>`,
          },
        });
      }
    }
  });
}
