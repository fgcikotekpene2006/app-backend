import { prisma } from '../../lib/prisma.js';

export interface MemberStatusAndRoles {
  status: string;
  roles: string[];
}

export async function getMemberStatusAndRoles(userId: string): Promise<MemberStatusAndRoles> {
  const [profile, roleRows] = await Promise.all([
    prisma.profile.findUnique({ where: { id: userId }, select: { status: true } }),
    prisma.userRole.findMany({ where: { userId }, select: { role: true } }),
  ]);

  return {
    status: profile?.status ?? 'pending',
    roles: roleRows.map((row) => row.role),
  };
}
