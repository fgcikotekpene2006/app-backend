import { getEmailById } from '../../lib/auth-users.js';
import { HttpError } from '../../lib/http-error.js';
import * as meRepository from './me.repository.js';
import type { MeProfile, UpdateMeBody } from './me.schemas.js';

export async function getMe(userId: string): Promise<MeProfile> {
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

export async function updateMe(userId: string, patch: UpdateMeBody): Promise<MeProfile> {
  await meRepository.updateProfile(userId, patch);
  return getMe(userId);
}
