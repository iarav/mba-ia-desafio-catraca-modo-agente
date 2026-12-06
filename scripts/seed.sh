#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# (Re)carrega a seed — idempotente: rodar de novo não duplica nem quebra.
#   Organizador A:  org.a@catraca.test / organizer-a-pass
#   Organizador B:  org.b@catraca.test / organizer-b-pass
#   Participante:   participante@catraca.test / participante-pass
#   Chave de parceiro: catraca-partner-key
echo "==> Loading seed..."
docker compose exec -T app node dist/seed.js

echo "==> Seed loaded."
