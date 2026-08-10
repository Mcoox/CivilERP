#!/usr/bin/env bash
#
# Idempotently provision the local PostgreSQL used for development inside the
# Cursor Cloud Agent VM (and any Debian/Ubuntu machine). Safe to run repeatedly.
#
# It will:
#   1. Install PostgreSQL if it is not already present.
#   2. Start the database cluster if it is not already running.
#   3. Create the `civilerp` role and database if they do not exist.
#   4. Write a local `.env` pointing at that database (only if `.env` is absent),
#      so a developer-provided cloud DATABASE_URL is never overwritten.
#
set -euo pipefail

PG_USER="civilerp"
PG_PASSWORD="civilerp"
PG_DB="civilerp"
PG_PORT="5432"
LOCAL_DATABASE_URL="postgresql://${PG_USER}:${PG_PASSWORD}@127.0.0.1:${PG_PORT}/${PG_DB}?schema=public"

log() { echo "[setup-db] $*"; }

# 1. Install PostgreSQL if missing.
if ! command -v pg_ctlcluster >/dev/null 2>&1; then
  log "Installing PostgreSQL..."
  sudo apt-get update -qq
  sudo apt-get install -y -qq postgresql postgresql-contrib
fi

# 2. Start the newest installed cluster if it is not accepting connections.
if ! pg_isready -h 127.0.0.1 -p "${PG_PORT}" >/dev/null 2>&1; then
  PG_MAJOR="$(ls /usr/lib/postgresql | sort -n | tail -1)"
  log "Starting PostgreSQL ${PG_MAJOR} cluster..."
  sudo pg_ctlcluster "${PG_MAJOR}" main start || true
  # Wait for readiness (up to ~30s).
  for _ in $(seq 1 30); do
    pg_isready -h 127.0.0.1 -p "${PG_PORT}" >/dev/null 2>&1 && break
    sleep 1
  done
fi

# 3. Create role and database if missing.
if ! sudo -u postgres psql -tAc "SELECT 1 FROM pg_roles WHERE rolname='${PG_USER}'" | grep -q 1; then
  log "Creating role ${PG_USER}..."
  # CREATEDB lets `prisma migrate dev` create its shadow database locally.
  sudo -u postgres psql -c "CREATE ROLE ${PG_USER} LOGIN CREATEDB PASSWORD '${PG_PASSWORD}';"
fi
if ! sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='${PG_DB}'" | grep -q 1; then
  log "Creating database ${PG_DB}..."
  sudo -u postgres createdb -O "${PG_USER}" "${PG_DB}"
fi

# 4. Write a local .env only when one does not already exist.
if [ ! -f .env ]; then
  log "Writing local .env"
  echo "DATABASE_URL=\"${LOCAL_DATABASE_URL}\"" > .env
fi

log "PostgreSQL is ready at ${LOCAL_DATABASE_URL}"
