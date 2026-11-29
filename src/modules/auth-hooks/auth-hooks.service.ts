import { getMemberStatusAndRoles } from './auth-hooks.repository.js';

/** Builds the claim set Supabase will embed in the member's access token. */
export async function buildClaims(
  userId: string,
  existingClaims: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const { status, roles } = await getMemberStatusAndRoles(userId);
  return {
    ...existingClaims,
    app_status: status,
    app_roles: roles,
  };
}
