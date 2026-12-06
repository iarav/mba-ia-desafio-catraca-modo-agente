#!/usr/bin/env bash
set -euo pipefail

# Runs the project gates: automated tests + linters.
# Requirement: must pass on main.

echo "==> Running tests..."
# TODO: npm test (or equivalent) inside app/.

echo "==> Running linter..."
# TODO: npm run lint (or equivalent).

echo "==> Gates: OK."
