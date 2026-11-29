import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const CHAPTERS: Array<{
  name: string;
  city: string;
  country: string;
  kind: 'hq' | 'active' | 'diaspora' | 'emerging';
}> = [
  { name: 'Ikot Ekpene HQ', city: 'Ikot Ekpene', country: 'Nigeria', kind: 'hq' },
  { name: 'Uyo', city: 'Uyo', country: 'Nigeria', kind: 'active' },
  { name: 'Lagos', city: 'Lagos', country: 'Nigeria', kind: 'active' },
  { name: 'Abuja', city: 'Abuja', country: 'Nigeria', kind: 'active' },
  { name: 'Port Harcourt', city: 'Port Harcourt', country: 'Nigeria', kind: 'active' },
  { name: 'UK', city: 'London', country: 'United Kingdom', kind: 'diaspora' },
  { name: 'USA', city: 'Houston', country: 'United States', kind: 'diaspora' },
  { name: 'Canada', city: 'Toronto', country: 'Canada', kind: 'emerging' },
];

async function main(): Promise<void> {
  const cohort = await prisma.cohort.upsert({
    where: { id: '00000000-0000-0000-0000-000000000006' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000006',
      graduationYear: 2006,
      entryYear: 2000,
      classSetName: 'Class of 2006',
    },
  });

  for (const chapter of CHAPTERS) {
    const existing = await prisma.chapter.findFirst({ where: { name: chapter.name } });
    if (!existing) {
      await prisma.chapter.create({ data: chapter });
    }
  }

  await prisma.duesItem.upsert({
    where: { id: '00000000-0000-0000-0000-000000000101' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000101',
      label: '2026 Annual Dues',
      kind: 'annual',
      amountKobo: 1_000_000n,
      cohortId: cohort.id,
      dueDate: new Date('2026-12-31T23:59:59Z'),
    },
  });

  await prisma.setting.upsert({
    where: { key: 'verification_questions' },
    update: {},
    create: {
      key: 'verification_questions',
      value: [
        'What was your house in FGC Ikot Ekpene?',
        'Name one of your class teachers from your graduating year.',
        'Who can vouch for your attendance (name a classmate)?',
      ],
    },
  });

  const superEmail = process.env.SEED_SUPER_EMAIL;
  if (!superEmail) {
    console.warn('SEED_SUPER_EMAIL not set — skipping super admin seed.');
    return;
  }

  const [authUser] = await prisma.$queryRaw<Array<{ id: string }>>`
    select id from auth.users where email = ${superEmail} limit 1
  `;

  if (!authUser) {
    console.warn(`No auth.users row found for SEED_SUPER_EMAIL=${superEmail} — skipping.`);
    return;
  }

  await prisma.profile.upsert({
    where: { id: authUser.id },
    update: { status: 'active', cohortId: cohort.id },
    create: {
      id: authUser.id,
      cohortId: cohort.id,
      fullName: 'Super Admin',
      status: 'active',
    },
  });

  await prisma.userRole.upsert({
    where: { userId_role: { userId: authUser.id, role: 'super' } },
    update: {},
    create: { userId: authUser.id, role: 'super' },
  });
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    void prisma.$disconnect();
  });
