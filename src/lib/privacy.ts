import { can, type AppRole } from './permissions.js';

export type FieldVisibility = 'members' | 'hidden';

export interface VisibleProfile {
  id: string;
  email?: string | null;
  phone?: string | null;
  city?: string | null;
  profession?: string | null;
  emailVisibility: FieldVisibility;
  phoneVisibility: FieldVisibility;
  cityVisibility: FieldVisibility;
  professionVisibility: FieldVisibility;
  [key: string]: unknown;
}

export interface Viewer {
  id: string;
  roles: readonly AppRole[];
}

const PRIVACY_FIELDS = [
  ['email', 'emailVisibility'],
  ['phone', 'phoneVisibility'],
  ['city', 'cityVisibility'],
  ['profession', 'professionVisibility'],
] as const satisfies ReadonlyArray<readonly [string, string]>;

/**
 * Removes fields whose `*_visibility` is `hidden` from a profile before it
 * is returned to another member. The profile owner, and staff holding the
 * `approve` permission, always see every field.
 */
export function applyVisibility<T extends VisibleProfile>(
  profile: T,
  viewer: Viewer,
): Omit<T, never> {
  const seesAll = viewer.id === profile.id || can(viewer.roles, 'approve');
  if (seesAll) {
    return profile;
  }

  const redacted: Record<string, unknown> = { ...profile };
  for (const [field, visibilityField] of PRIVACY_FIELDS) {
    if (profile[visibilityField] === 'hidden') {
      delete redacted[field];
    }
  }
  return redacted as T;
}
