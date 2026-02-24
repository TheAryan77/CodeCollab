FROM node:20-alpine AS base

RUN npm install -g pnpm@9.0.0

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY turbo.json ./
COPY packages ./packages
COPY apps/ws-server ./apps/ws-server

RUN pnpm install --frozen-lockfile
RUN pnpm --filter ws-server build

FROM node:20-alpine AS runner

RUN npm install -g pnpm@9.0.0

WORKDIR /app

COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/packages ./packages
COPY --from=base /app/apps/ws-server/dist ./apps/ws-server/dist
COPY --from=base /app/apps/ws-server/package.json ./apps/ws-server/

EXPOSE 3002

CMD ["node", "apps/ws-server/dist/index.js"]
