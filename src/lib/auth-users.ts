import { prisma } from './prisma.js';

/** auth.users is managed by Supabase Auth and has no Prisma model; read via raw SQL. */
export async function getEmailById(userId: string): Promise<string | null> {
  const [row] = await prisma.$queryRaw<Array<{ email: string | null }>>`
    select email from auth.users where id = ${userId}::uuid limit 1
  `;
  return row?.email ?? null;
}

export async function getEmailsByIds(userIds: string[]): Promise<Map<string, string>> {
  if (userIds.length === 0) {
    return new Map();
  }
  const rows = await prisma.$queryRaw<Array<{ id: string; email: string | null }>>`
    select id, email from auth.users where id = any(${userIds}::uuid[])
  `;
  const map = new Map<string, string>();
  for (const row of rows) {
    if (row.email) {
      map.set(row.id, row.email);
    }
  }
  return map;
}
