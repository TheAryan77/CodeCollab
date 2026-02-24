FROM node:20-alpine AS base

RUN npm install -g pnpm@9.0.0
RUN apk add --no-cache docker-cli

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY turbo.json ./
COPY packages ./packages
COPY apps/executor ./apps/executor

RUN pnpm install --frozen-lockfile
RUN pnpm --filter executor build

FROM node:20-alpine AS runner

RUN npm install -g pnpm@9.0.0
RUN apk add --no-cache docker-cli

WORKDIR /app

COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/packages ./packages
COPY --from=base /app/apps/executor/dist ./apps/executor/dist
COPY --from=base /app/apps/executor/package.json ./apps/executor/

EXPOSE 3003

CMD ["node", "apps/executor/dist/index.js"]
