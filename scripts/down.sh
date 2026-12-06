#!/usr/bin/env bash
set -euo pipefail

# Tears down everything the startup started: no project container keeps running.
echo "==> Stopping containers..."
docker compose down

# To also reset the data (empty database on next startup), uncomment:
# docker compose down -v

echo "==> Environment torn down."
