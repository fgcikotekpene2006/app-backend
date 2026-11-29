import { cached } from '../../lib/cache.js';
import { can } from '../../lib/permissions.js';
import type { Viewer } from '../../lib/privacy.js';
import * as dashboardRepository from './dashboard.repository.js';
import type { DashboardResponse } from './dashboard.schemas.js';

const DASHBOARD_CACHE_TTL_SECONDS = 30;
const UPCOMING_EVENTS_LIMIT = 5;
const PUBLIC_ACTIVITY_LIMIT = 10;

interface BaseDashboard {
  counts: Record<string, number>;
  announcement: string | null;
  upcomingEvents: Array<{ id: string; title: string }>;
  publicActivity: Array<{ action: string; at: string }>;
}

/** Shared across every viewer regardless of role, so it's cached as one block. */
async function computeBaseDashboard(): Promise<BaseDashboard> {
  const [
    members,
    chapters,
    businesses,
    upcomingEventsCount,
    announcement,
    upcomingEvents,
    activity,
  ] = await Promise.all([
    dashboardRepository.countActiveMembers(),
    dashboardRepository.countChapters(),
    dashboardRepository.countApprovedBusinesses(),
    dashboardRepository.countUpcomingEvents(),
    dashboardRepository.findLatestAnnouncement(),
    dashboardRepository.findUpcomingEventsBrief(UPCOMING_EVENTS_LIMIT),
    dashboardRepository.findPublicActivity(PUBLIC_ACTIVITY_LIMIT),
  ]);

  return {
    counts: { members, chapters, businesses, upcomingEvents: upcomingEventsCount },
    announcement: announcement?.body ?? null,
    upcomingEvents,
    publicActivity: activity.map((entry) => ({ action: entry.action, at: entry.at.toISOString() })),
  };
}

/**
 * Role-aware extras layered on top of the shared base: staff with the
 * `approve` permission sees how many membership requests are waiting on
 * them, staff with `finance` sees pending payments. Cached separately
 * from the base block since these counts are role-scoped, not universal.
 */
async function computeRoleCounts(viewer: Viewer): Promise<Record<string, number>> {
  const extras: Record<string, number> = {};

  if (can(viewer.roles, 'approve')) {
    extras.pendingMembershipRequests = await cached(
      'dashboard:pending-requests',
      DASHBOARD_CACHE_TTL_SECONDS,
      () => dashboardRepository.countPendingMembershipRequests(),
    );
  }

  if (can(viewer.roles, 'finance')) {
    extras.pendingPayments = await cached(
      'dashboard:pending-payments',
      DASHBOARD_CACHE_TTL_SECONDS,
      () => dashboardRepository.countPendingPayments(),
    );
  }

  return extras;
}

export async function getDashboard(viewer: Viewer): Promise<DashboardResponse> {
  const [base, roleCounts] = await Promise.all([
    cached('dashboard:base', DASHBOARD_CACHE_TTL_SECONDS, computeBaseDashboard),
    computeRoleCounts(viewer),
  ]);

  return {
    ...base,
    counts: { ...base.counts, ...roleCounts },
  };
}
