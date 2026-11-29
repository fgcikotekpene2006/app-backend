-- Deny-by-default Row Level Security backstop.
--
-- The API talks to Postgres through the pooled, service-role connection
-- (DATABASE_URL), which bypasses RLS as a superuser-equivalent role in
-- Supabase. These policies exist only as a backstop against any future
-- client-side (anon/authenticated role) access to the database — every
-- table is RLS-enabled with no policies, so direct PostgREST / client
-- access is denied unless a policy is explicitly added later.
--
-- Run after `pnpm db:migrate` / `pnpm db:deploy` (not managed by Prisma
-- migrations, since Prisma has no first-class RLS support):
--   psql "$DIRECT_URL" -f prisma/sql/rls.sql

alter table profiles enable row level security;
alter table cohorts enable row level security;
alter table user_roles enable row level security;
alter table connections enable row level security;
alter table membership_requests enable row level security;
alter table activity_log enable row level security;
alter table settings enable row level security;
alter table chapters enable row level security;
alter table member_chapters enable row level security;
alter table posts enable row level security;
alter table post_comments enable row level security;
alter table post_likes enable row level security;
alter table reports enable row level security;
alter table events enable row level security;
alter table event_rsvps enable row level security;
alter table albums enable row level security;
alter table photos enable row level security;
alter table businesses enable row level security;
alter table business_media enable row level security;
alter table testimonials enable row level security;
alter table dues_items enable row level security;
alter table payments enable row level security;
alter table executive_terms enable row level security;
alter table projects enable row level security;
alter table activity_records enable row level security;

-- One home chapter per profile: Prisma cannot express a partial unique
-- index declaratively, so it is added here as a backstop alongside RLS.
create unique index if not exists member_chapters_one_home_per_profile
  on member_chapters (profile_id)
  where is_home;
