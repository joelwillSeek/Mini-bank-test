#!/usr/bin/env bash
# Local dev runner. Infrastructure (Postgres x3, Redis) runs in Docker,
# the 5 apps run in the background on your machine with --watch.
#
#   scripts/dev.sh start          start infra + tables + all apps, then return
#   scripts/dev.sh logs [app]     follow logs (all apps with a prefix, or one app as raw JSON)
#   scripts/dev.sh status         show which apps are running
#   scripts/dev.sh stop           stop the apps (infra keeps running)
#   scripts/dev.sh stop --infra   stop the apps and the Docker infrastructure
set -euo pipefail
cd "$(dirname "$0")/.."

# Load local settings (e.g. BULL_BOARD_PASSWORD) from .env if it exists.
if [ -f .env ]; then set -a; . ./.env; set +a; fi

export LOG_LEVEL="${LOG_LEVEL:-debug}"
DOCKER="sudo docker"
RUN_DIR=".dev"
mkdir -p logs "$RUN_DIR"

# name:database_url (empty = no database)
APPS=(
  "account-service:postgresql://postgres:postgres@localhost:5433/account_db"
  "transaction-service:postgresql://postgres:postgres@localhost:5434/transaction_db"
  "auth-service:postgresql://postgres:postgres@localhost:5435/auth_db"
  "notification-service:"
  "api-gateway:"
)

is_running() {
  local pidfile="$RUN_DIR/$1.pid"
  [ -f "$pidfile" ] && kill -0 "$(cat "$pidfile")" 2>/dev/null
}

start() {
  # Docker needs root here. Ask for the sudo password once; later calls reuse it.
  # Only docker uses sudo, so pnpm/prisma do not create root-owned project files.
  sudo -v

  echo "==> Starting infrastructure (Postgres x3, Redis)..."
  $DOCKER compose up -d --wait account-db transaction-db auth-db redis

  echo "==> Creating database tables..."
  DATABASE_URL="postgresql://postgres:postgres@localhost:5433/account_db" \
    pnpm exec prisma db push --config prisma.config.ts
  DATABASE_URL="postgresql://postgres:postgres@localhost:5434/transaction_db" \
    pnpm exec prisma db push --config prisma.transaction.config.ts
  DATABASE_URL="postgresql://postgres:postgres@localhost:5435/auth_db" \
    pnpm exec prisma db push --config prisma.auth.config.ts

  echo "==> Starting apps in the background..."
  for entry in "${APPS[@]}"; do
    name="${entry%%:*}"
    url="${entry#*:}"
    if is_running "$name"; then
      echo "    $name already running"
      continue
    fi
    # setsid: own process group, so it survives this terminal and can be stopped as a group.
    DATABASE_URL="$url" setsid nohup pnpm exec nest start "$name" --watch \
      > "logs/$name.log" 2>&1 < /dev/null &
    echo $! > "$RUN_DIR/$name.pid"
    echo "    $name started (pid $!)"
  done

  echo
  echo "Gateway: http://localhost:3000   Swagger: http://localhost:3000/docs"
  echo "Follow logs:  pnpm dev:logs            (all apps)"
  echo "              pnpm dev:logs account-service   (one app, raw JSON)"
  echo "Stop apps:    pnpm dev:stop"
}

stop() {
  for entry in "${APPS[@]}"; do
    name="${entry%%:*}"
    if is_running "$name"; then
      kill -- "-$(cat "$RUN_DIR/$name.pid")" 2>/dev/null || true
      echo "stopped $name"
    fi
    rm -f "$RUN_DIR/$name.pid"
  done
  if [ "${1:-}" = "--infra" ]; then
    sudo -v
    $DOCKER compose stop account-db transaction-db auth-db redis
  fi
}

status() {
  for entry in "${APPS[@]}"; do
    name="${entry%%:*}"
    if is_running "$name"; then echo "running  $name (pid $(cat "$RUN_DIR/$name.pid"))"
    else echo "stopped  $name"; fi
  done
}

logs() {
  if [ -n "${1:-}" ]; then
    exec tail -n 50 -F "logs/$1.log"
  fi
  trap 'kill 0' INT TERM
  for entry in "${APPS[@]}"; do
    name="${entry%%:*}"
    touch "logs/$name.log"
    tail -n 20 -F "logs/$name.log" | sed -u "s/^/[$name] /" &
  done
  wait
}

case "${1:-start}" in
  start) start ;;
  stop) stop "${2:-}" ;;
  status) status ;;
  logs) logs "${2:-}" ;;
  *) echo "usage: $0 {start|stop [--infra]|status|logs [app]}"; exit 1 ;;
esac
