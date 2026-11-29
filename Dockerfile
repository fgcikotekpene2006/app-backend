# Multi-stage build shared by the "api" and "worker" Railway services.
# Railway sets the start command per service: `pnpm start:api` or `pnpm start:worker`.

FROM node:24-slim AS base
WORKDIR /app
RUN corepack enable
# node:slim ships without libssl, which Prisma's native query engine needs
# at runtime regardless of the openssl-1.1.x/3.0.x binary target it picks.
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*

FROM base AS deps
COPY package.json pnpm-lock.yaml* .npmrc* ./
RUN pnpm install --frozen-lockfile

FROM deps AS build
COPY . .
RUN pnpm prisma generate
RUN pnpm build

# Local dev target (docker-compose.yml): source is bind-mounted over this,
# node_modules is a named volume so the container's own (Linux) install of
# Prisma's engine binaries survives the bind mount. `pnpm prisma generate`
# re-runs on every container start (see docker-compose.yml) since the
# schema can change after this image is built.
FROM deps AS dev
COPY . .
EXPOSE 4000

FROM base AS runtime
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY package.json ./

EXPOSE 4000
CMD ["node", "dist/server.js"]
