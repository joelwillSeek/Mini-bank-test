# Build from repo root: docker build -f apps/auth-service/Dockerfile .
FROM node:24-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm prisma generate --config prisma.auth.config.ts && pnpm nest build auth-service

FROM node:24-alpine
WORKDIR /app
RUN corepack enable
ENV NODE_ENV=production
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod
COPY --from=build /app/dist/apps/auth-service ./dist
EXPOSE 3004
CMD ["node", "dist/main.js"]
