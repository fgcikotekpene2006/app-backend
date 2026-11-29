import { prisma } from '../../lib/prisma.js';

export function findActivityRecords() {
  return prisma.activityRecord.findMany({ orderBy: { happenedOn: 'desc' } });
}

export function findExecutiveTerms() {
  return prisma.executiveTerm.findMany({ orderBy: { termStart: 'desc' } });
}

export function findProjects() {
  return prisma.project.findMany({ orderBy: { createdAt: 'desc' } });
}
