# fgc06-api

Backend for the FGC Ikot Ekpene '06 Network — one codebase, two Railway
services:

- **api** — Express 5 REST API (`pnpm start:api`)
- **worker** — pg-boss background jobs and crons (`pnpm start:worker`)

Both talk to the same Supabase project: PostgreSQL via Prisma, Supabase Auth
for identity, Supabase Storage for photos/receipts/avatars.

## Stack

Node 24 (see `.nvmrc`), TypeScript (strict, ESM), pnpm. Express 5, Prisma,
zod + `@asteasolutions/zod-to-openapi`, jose (JWT verification), pg-boss,
pino, Resend. Tests: vitest + supertest.

## Getting started

```bash
nvm use
corepack enable
pnpm install
cp .env.example .env   # fill in your Supabase project's values
pnpm prisma generate
pnpm db:migrate         # creates all tables/enums; run prisma/sql/rls.sql afterwards
pnpm db:seed            # cohort, 8 chapters, 2026 dues item, verification questions, super admin
pnpm dev:api            # http://localhost:4000
pnpm dev:worker         # separate terminal
```

`psql "$DIRECT_URL" -f prisma/sql/rls.sql` enables the RLS backstop and the
one-home-chapter-per-profile partial unique index after each migration.

### Or with Docker Compose

```bash
cp .env.example .env   # docker-compose.yml needs this file to exist
docker compose up --build
```

Starts a disposable local Postgres plus the `api` and `worker` services
with hot-reload (`tsx watch` — this project's nodemon equivalent; there's
no nodemon dependency). Source is bind-mounted, so edits on the host
restart the container's process. `node_modules` is a separate named volume
per service, not bind-mounted — the host's `node_modules` (macOS/ARM
binaries) would otherwise shadow the container's own (Linux) install,
breaking Prisma's query engine.

The local Postgres container has **no Supabase `auth` schema or Storage**,
so JWT verification, `auth.users` joins, and signed upload/download URLs
won't work against it — it's for Prisma-backed CRUD, migrations and
pg-boss only. Point `DATABASE_URL`/`DIRECT_URL` in `.env` at your real
Supabase project instead (and drop the `postgres` service override) if you
need those to work locally too.

Run migrations/seed inside the running `api` container:

```bash
docker compose exec api pnpm db:migrate
docker compose exec api pnpm db:seed
```

## Scripts

| Script                                                    | Purpose                                                     |
| --------------------------------------------------------- | ----------------------------------------------------------- |
| `pnpm typecheck` / `lint` / `test` / `build`              | CI checks (see `.github/workflows/ci.yml`)                  |
| `pnpm db:migrate` / `db:deploy` / `db:seed` / `db:studio` | Prisma workflows                                            |
| `pnpm openapi`                                            | Writes `openapi.json` from the live zod-to-openapi registry |

## Architecture

Modular monolith, layered inside each domain module under `src/modules/<name>/`:

```
<module>.routes.ts       Express Router — path, requirePermission, zod schemas, OpenAPI registration
<module>.controller.ts   Parses validated input, calls the service, shapes the HTTP response
<module>.service.ts      Business rules — no Express or Prisma types
<module>.repository.ts   Prisma queries only
<module>.schemas.ts      zod request/response schemas, registered with the OpenAPI registry
<module>.test.ts         Unit/integration tests
```

Rules (enforced by `eslint.config.js` where possible):

- A module never imports another module's `*.repository.ts`; go through that
  module's service instead.
- Only `*.repository.ts` files, `src/lib/prisma.ts`, and `src/lib/prisma-errors.ts`
  (which maps Prisma error codes to `HttpError`s) import `@prisma/client`.
- Every `/v1` route declares `requireAuth` + `requirePermission(...)`, except
  `/health`, `/v1/openapi.json`, `/hooks/auth`, and `GET /v1/me` /
  `PATCH /v1/me` (identity-based, not role-gated — a pending member must
  always be able to reach their own profile).
- Every profile shown to another member passes through `src/lib/privacy.ts`.
- Amounts are integer kobo (`bigint` in the DB, string over the wire).
- Approvals, payment changes, role changes and moderation write
  `activity_log` via `src/lib/audit.ts`.
- Errors are `HttpError(status, code, message)`, rendered by
  `error-handler.ts` as `{ error: { code, message, details } }`.
- HTTP status codes are never a bare number: `src/lib/http-status.ts`'s
  `HttpStatus` enum is the one place they're defined. Controllers send
  successful responses through `src/lib/http-response.ts`'s `ApiResponse`
  (`.ok`/`.created`/`.accepted`/`.noContent`/`.raw`) rather than calling
  `res.status(n).json(...)` directly; `HttpError` and `error-handler.ts`
  build on the same enum for the error path.

### Caching

`src/lib/cache.ts` exports a small `CacheStore` interface (`get`/`set`/
`delete`/`deleteByPrefix`) plus a `cached(key, ttlSeconds, compute)` helper,
backed today by `InMemoryCacheStore` — a plain `Map` with TTL expiry. It's
applied to the routes that are both hit hardest and most expensive to
compute:

| What                       | Key                         | TTL | Invalidated by                                                 |
| -------------------------- | --------------------------- | --- | -------------------------------------------------------------- |
| `req.member` (role/status) | `member:<userId>`           | 60s | `invalidateMemberCache` (membership approval)                  |
| `GET /me`                  | `me:<userId>`               | 30s | `PATCH /me`, membership approval                               |
| `GET /members`             | `members:list:<json query>` | 30s | any `PATCH /me`, membership approval                           |
| `GET /members/:id`         | `members:detail:<id>`       | 30s | same                                                           |
| `GET /feed`                | `feed:<viewerId>:<tab>`     | 30s | none yet — nothing can create a post until `POST /posts` ships |

Cache keys shared across modules (member/me/members) live in the
module-free `src/lib/cache-keys.ts`, not inside any one module, since
invalidating them is a cross-cutting concern. Member-list and member-detail
caching happens on the _pre-privacy-filter_ repository result — the key
never depends on the viewer, and `applyVisibility` always re-runs fresh
against whatever the cache returns.

This is intentionally a single-process, in-memory cache for now — there's
only one instance of this API running and nothing needs coherence across
processes. Once that changes (horizontal scaling, or a cache that should
survive a restart), swap the `cache` singleton in `src/lib/cache.ts` for a
`RedisCacheStore` backed by `@upstash/redis` implementing the same
`CacheStore` interface; no call site has to change.

### Adding a module

1. Add the module to `architecture.modules` conceptually (there's no code
   generator — copy an existing module's five files as a starting point).
2. Create `src/modules/<name>/` with the six files above.
3. Add the module's slug to the `MODULES` list in `eslint.config.js` so the
   repository-boundary rule covers it.
4. Export its router and wire it up in `src/routes.ts`.

### What's implemented

Every endpoint across every module is implemented (56 endpoints, 43 paths —
`pnpm openapi` + inspect `openapi.json` to confirm none still returns 501).
Patterns applied consistently across all of them:

- **Idempotency** where the action is naturally idempotent (likes, chapter
  join/leave, event RSVP — all upserts) or where a replay shouldn't fail
  (membership/business/report/payment review: replaying the same decision
  returns the current state; a genuinely _conflicting_ decision is a 409).
  Actions that aren't naturally idempotent (creating a post, comment, or
  report) are documented as such in their OpenAPI description instead.
- **Caching** on read-heavy endpoints (`members`, `feed`, `chapters`,
  `events`, `albums`, `memories`, `businesses`, `activities`,
  `dashboard`, ...) via `src/lib/cache.ts`, invalidated from whichever
  write path can make them stale.
- **Audit logging** via `src/lib/audit.ts` on every approval, payment
  change, role change and moderation action, per the architecture rule.
- Amounts stay integer kobo end-to-end (bigint in Prisma, string over the
  wire, parsed back via `src/lib/money.ts`).
- **Error handling**: every 404/400/403/409 is deliberate; a duplicate
  `bankRef` or similar unique-constraint hit is a 409 via the global
  Prisma-error mapping (`src/lib/prisma-errors.ts`), never a generic 500.

Not yet built (genuinely out of scope, not stubbed): real-time chat, push
notifications, card/online payments (see `fgc06-api.setup.json`'s
`out_of_scope`) — and the actual Supabase project hookup (see
`doc/TODO.md`), since none of this has run against a live database yet.

## Deploy

Railway: one repo, two services (`api`, `worker`), same Dockerfile, same
region as the Supabase project. `railway.json` points the `api` service's
health check at `/health`.
