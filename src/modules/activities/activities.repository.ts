import type { Prisma, RecordKind } from '@prisma/client';

import { prisma } from '../../lib/prisma.js';

export function findActivityRecords() {
  return prisma.activityRecord.findMany({ orderBy: { happenedOn: 'desc' }, take: 100 });
}

export interface CreateActivityRecordInput {
  kind: RecordKind;
  title: string;
  body: string | null;
  happenedOn: Date | null;
  createdBy: string;
}

export function createActivityRecord(data: CreateActivityRecordInput) {
  return prisma.activityRecord.create({ data });
}

export function findExecutiveTerms() {
  return prisma.executiveTerm.findMany({ orderBy: { termStart: 'desc' }, take: 100 });
}

export function findExecutiveTermById(id: string) {
  return prisma.executiveTerm.findUnique({ where: { id } });
}

export interface ExecutiveTermInput {
  profileId: string | null;
  displayName: string;
  office: string;
  termStart: Date;
  termEnd: Date | null;
}

export function createExecutiveTerm(data: ExecutiveTermInput) {
  return prisma.executiveTerm.create({ data });
}

export function updateExecutiveTerm(id: string, data: Partial<ExecutiveTermInput>) {
  return prisma.executiveTerm.update({ where: { id }, data });
}

export function deleteExecutiveTerm(id: string) {
  return prisma.executiveTerm.delete({ where: { id } });
}

export function findProjects() {
  return prisma.project.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
}

export function findProjectById(id: string) {
  return prisma.project.findUnique({ where: { id } });
}

export interface ProjectInput {
  name: string;
  status: Prisma.ProjectCreateInput['status'];
  description: string | null;
  targetKobo: bigint | null;
}

export function createProject(data: ProjectInput) {
  return prisma.project.create({ data });
}

export function updateProject(id: string, data: Partial<ProjectInput>) {
  return prisma.project.update({ where: { id }, data });
}

export function deleteProject(id: string) {
  return prisma.project.delete({ where: { id } });
}
