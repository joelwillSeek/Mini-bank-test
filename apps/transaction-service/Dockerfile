# Build from repo root: docker build -f apps/transaction-service/Dockerfile .
FROM node:24-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm prisma generate --config prisma.transaction.config.ts && pnpm nest build transaction-service

FROM node:24-alpine
WORKDIR /app
RUN corepack enable
ENV NODE_ENV=production
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod
COPY --from=build /app/dist/apps/transaction-service ./dist
EXPOSE 3002
CMD ["node", "dist/main.js"]
