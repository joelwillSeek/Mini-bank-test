#!/usr/bin/env bash
# Starts only the infrastructure (databases + Redis) in Docker,
# creates the database tables, then runs all 5 apps locally with --watch.
# Ctrl+C stops the apps. The infrastructure keeps running (stop it with: pnpm dev:down).
set -euo pipefail
cd "$(dirname "$0")/.."

export LOG_LEVEL="${LOG_LEVEL:-debug}"
mkdir -p logs

# Docker needs root on this machine. Ask for the sudo password once up front;
# sudo then remembers it for the following docker calls. Only docker uses sudo,
# so pnpm and prisma do not create root-owned files in the project.
sudo -v
DOCKER="sudo docker"

echo "==> Starting infrastructure (Postgres x3, Redis)..."
$DOCKER compose up -d --wait account-db transaction-db auth-db redis

echo "==> Creating database tables..."
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/account_db" \
  pnpm exec prisma db push --config prisma.config.ts
DATABASE_URL="postgresql://postgres:postgres@localhost:5434/transaction_db" \
  pnpm exec prisma db push --config prisma.transaction.config.ts
DATABASE_URL="postgresql://postgres:postgres@localhost:5435/auth_db" \
  pnpm exec prisma db push --config prisma.auth.config.ts

pids=()
cleanup() {
  echo; echo "==> Stopping apps..."
  for pid in "${pids[@]}"; do kill "$pid" 2>/dev/null || true; done
  wait 2>/dev/null || true
}
trap cleanup INT TERM EXIT

# name:database_url (empty = no database)
apps=(
  "account-service:postgresql://postgres:postgres@localhost:5433/account_db"
  "transaction-service:postgresql://postgres:postgres@localhost:5434/transaction_db"
  "auth-service:postgresql://postgres:postgres@localhost:5435/auth_db"
  "notification-service:"
  "api-gateway:"
)

echo "==> Starting apps (raw pino logs are also saved in logs/<app>.log)..."
for entry in "${apps[@]}"; do
  name="${entry%%:*}"
  url="${entry#*:}"
  (
    [ -n "$url" ] && export DATABASE_URL="$url"
    pnpm exec nest start "$name" --watch 2>&1 \
      | tee "logs/$name.log" \
      | sed -u "s/^/[$name] /"
  ) &
  pids+=($!)
done

echo "==> Gateway: http://localhost:3000  Swagger: http://localhost:3000/docs"
wait
