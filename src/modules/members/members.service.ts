import type { Prisma } from '@prisma/client';

import { getEmailsByIds } from '../../lib/auth-users.js';
import { HttpError } from '../../lib/http-error.js';
import { applyVisibility, type Viewer } from '../../lib/privacy.js';
import * as membersRepository from './members.repository.js';
import type { ListMembersQuery, MemberSummary } from './members.schemas.js';

function toSummary(
  profile: Awaited<ReturnType<typeof membersRepository.findMemberById>>,
  email: string | null,
): MemberSummary {
  if (!profile) {
    throw HttpError.notFound('Member not found');
  }
  return {
    id: profile.id,
    email,
    fullName: profile.fullName,
    arm: profile.arm,
    stream: profile.stream,
    house: profile.house,
    profession: profile.profession,
    city: profile.city,
    country: profile.country,
    bio: profile.bio,
    phone: profile.phone,
    avatarPath: profile.avatarPath,
    emailVisibility: profile.emailVisibility,
    phoneVisibility: profile.phoneVisibility,
    cityVisibility: profile.cityVisibility,
    professionVisibility: profile.professionVisibility,
    status: profile.status,
  };
}

export async function listMembers(
  viewer: Viewer,
  query: ListMembersQuery,
): Promise<MemberSummary[]> {
  const where: Prisma.ProfileWhereInput = {
    status: 'active',
    ...(query.q ? { fullName: { contains: query.q, mode: 'insensitive' } } : {}),
    ...(query.arm ? { arm: query.arm } : {}),
    ...(query.stream ? { stream: query.stream } : {}),
    ...(query.profession ? { profession: { contains: query.profession, mode: 'insensitive' } } : {}),
    ...(query.city ? { city: { contains: query.city, mode: 'insensitive' } } : {}),
    ...(query.chapter ? { chapters: { some: { chapterId: query.chapter } } } : {}),
    ...(query.year ? { cohort: { graduationYear: query.year } } : {}),
  };

  const profiles = await membersRepository.findMembers(where);
  const emailsById = await getEmailsByIds(profiles.map((p) => p.id));

  return profiles.map((profile) =>
    applyVisibility(toSummary(profile, emailsById.get(profile.id) ?? null), viewer),
  );
}

export async function getMember(viewer: Viewer, id: string): Promise<MemberSummary> {
  const profile = await membersRepository.findMemberById(id);
  if (!profile || profile.status !== 'active') {
    throw HttpError.notFound('Member not found');
  }
  const emailsById = await getEmailsByIds([id]);
  return applyVisibility(toSummary(profile, emailsById.get(id) ?? null), viewer);
}
