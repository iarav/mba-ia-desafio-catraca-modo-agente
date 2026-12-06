#!/usr/bin/env bash
set -euo pipefail

# Brings the product up from a clean clone: containers + migrations + seed.
# Requirement: no other step beyond running this script.

echo "==> Starting containers..."
docker compose up -d --build

echo "==> Waiting for the database to be ready..."
# TODO: wait for the 'db' service healthcheck (docker compose ps / pg_isready).

echo "==> Running migrations..."
# TODO: run the app migrations (app/).

echo "==> Loading seed..."
./scripts/seed.sh

echo "==> Ready."
echo "    Product:      http://localhost:3000"
echo "    Partner API:  http://localhost:3000/api/partner"
