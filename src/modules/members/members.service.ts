import { getEmailsByIds } from '../../lib/auth-users.js';
import { cached } from '../../lib/cache.js';
import { memberDetailCacheKey, MEMBERS_LIST_CACHE_PREFIX } from '../../lib/cache-keys.js';
import { HttpError } from '../../lib/http-error.js';
import { applyVisibility, type Viewer } from '../../lib/privacy.js';
import * as membersRepository from './members.repository.js';
import type { ListMembersQuery, MemberSummary } from './members.schemas.js';

const MEMBERS_CACHE_TTL_SECONDS = 30;

function listMembersCacheKey(query: ListMembersQuery): string {
  // Cached pre-privacy-filter, so the key must depend only on the query,
  // never on the viewer — applyVisibility runs fresh on every request
  // against whatever this returns, cached or not.
  return `${MEMBERS_LIST_CACHE_PREFIX}${JSON.stringify(query)}`;
}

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
  const profiles = await cached(listMembersCacheKey(query), MEMBERS_CACHE_TTL_SECONDS, () =>
    membersRepository.findMembers(query),
  );
  const emailsById = await getEmailsByIds(profiles.map((p) => p.id));

  return profiles.map((profile) =>
    applyVisibility(toSummary(profile, emailsById.get(profile.id) ?? null), viewer),
  );
}

export async function getMember(viewer: Viewer, id: string): Promise<MemberSummary> {
  const profile = await cached(memberDetailCacheKey(id), MEMBERS_CACHE_TTL_SECONDS, () =>
    membersRepository.findMemberById(id),
  );
  if (!profile || profile.status !== 'active') {
    throw HttpError.notFound('Member not found');
  }
  const emailsById = await getEmailsByIds([id]);
  return applyVisibility(toSummary(profile, emailsById.get(id) ?? null), viewer);
}
