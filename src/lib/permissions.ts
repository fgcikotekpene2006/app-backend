export type AppRole = 'member' | 'admin' | 'finance' | 'super';

export type Permission =
  | 'browse'
  | 'participate'
  | 'own_dues'
  | 'approve'
  | 'moderate'
  | 'publish'
  | 'finance'
  | 'roles_settings'
  | 'audit_read';

export const PERMISSIONS: Record<Permission, readonly AppRole[]> = {
  browse: ['member', 'admin', 'finance', 'super'],
  participate: ['member', 'admin', 'finance', 'super'],
  own_dues: ['member', 'admin', 'finance', 'super'],
  approve: ['admin', 'super'],
  moderate: ['admin', 'super'],
  publish: ['admin', 'super'],
  finance: ['finance', 'super'],
  roles_settings: ['super'],
  audit_read: ['admin', 'super'],
};

/** True if any of `roles` is allowed the given `permission`. */
export function can(roles: readonly AppRole[], permission: Permission): boolean {
  const allowed = PERMISSIONS[permission];
  return roles.some((role) => allowed.includes(role));
}
