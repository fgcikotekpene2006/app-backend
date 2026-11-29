import { getEmailById } from '../../lib/auth-users.js';
import { cache, cached } from '../../lib/cache.js';
import {
  meCacheKey,
  memberDetailCacheKey,
  MEMBERS_LIST_CACHE_PREFIX,
} from '../../lib/cache-keys.js';
import { HttpError } from '../../lib/http-error.js';
import * as meRepository from './me.repository.js';
import type { MeProfile, UpdateMeBody } from './me.schemas.js';

const ME_CACHE_TTL_SECONDS = 30;

async function fetchMe(userId: string): Promise<MeProfile> {
  const [profile, email] = await Promise.all([
    meRepository.findProfileById(userId),
    getEmailById(userId),
  ]);

  if (!profile) {
    throw HttpError.notFound('Profile not found');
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

/**
 * GET /me is near-certainly the single most frequently hit route (loaded
 * on every page/app open), so it's cached for a short TTL. Any write path
 * that can change what this returns must invalidate meCacheKey(userId) —
 * see updateMe below, and the membership-approval flow in the admin
 * module.
 */
export function getMe(userId: string): Promise<MeProfile> {
  return cached(meCacheKey(userId), ME_CACHE_TTL_SECONDS, () => fetchMe(userId));
}

export async function updateMe(userId: string, patch: UpdateMeBody): Promise<MeProfile> {
  await meRepository.updateProfile(userId, patch);
  await Promise.all([
    cache.delete(meCacheKey(userId)),
    cache.delete(memberDetailCacheKey(userId)),
    // Any of the patched fields (name, visibility, ...) can change what a
    // cached members-list search page shows for this member.
    cache.deleteByPrefix(MEMBERS_LIST_CACHE_PREFIX),
  ]);
  return getMe(userId);
}
