#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# Derruba tudo que a subida iniciou: nenhum container do projeto continua rodando.
echo "==> Stopping containers..."
docker compose down

# Para também apagar os dados (banco vazio na próxima subida), descomente:
# docker compose down -v

echo "==> Environment torn down."
