// Cache key naming shared across modules. Lives here (not inside any one
// module) because invalidating a member's cached data is a cross-cutting
// concern — e.g. approving a membership request (admin module) changes
// what GET /me and GET /members return for that member.

export function meCacheKey(userId: string): string {
  return `me:${userId}`;
}

export const MEMBERS_LIST_CACHE_PREFIX = 'members:list:';

export function memberDetailCacheKey(id: string): string {
  return `members:detail:${id}`;
}
