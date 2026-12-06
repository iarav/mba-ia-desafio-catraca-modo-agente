#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# Sobe o produto a partir de um clone limpo: containers + migrations + seed.
# Requisito: nenhum outro passo além de rodar este script.
echo "==> Starting containers (build + migrations + seed)..."
docker compose up -d --build

echo "==> Waiting for the app to be healthy..."
until curl -fsS http://localhost:3000/health >/dev/null 2>&1; do
  sleep 1
done

echo "==> Ready."
echo "    Product:      http://localhost:3000"
echo "    Partner API:  http://localhost:3000/api/partner"
