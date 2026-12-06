#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# Roda os gates do projeto: testes automatizados + lint. Precisa passar na main.
echo "==> Ensuring database is up..."
docker compose up -d db
until docker compose exec -T db pg_isready -U catraca >/dev/null 2>&1; do sleep 1; done

echo "==> Building app image..."
docker compose build app

echo "==> Creating test database (catraca_test)..."
if ! docker compose exec -T db psql -U catraca -tAc "SELECT 1 FROM pg_database WHERE datname='catraca_test'" | grep -q 1; then
  docker compose exec -T db psql -U catraca -c "CREATE DATABASE catraca_test"
fi

echo "==> Running tests and lint inside the app container..."
docker compose run --rm -T --no-deps app sh -c \
  "DATABASE_URL=postgres://catraca:catraca@db:5432/catraca_test npx prisma db push --skip-generate && DATABASE_URL=postgres://catraca:catraca@db:5432/catraca_test npx vitest run && npx tsc --noEmit"

echo "==> Gates: OK."
