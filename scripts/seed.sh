#!/usr/bin/env bash
set -euo pipefail

# Loads the seed: two organizers + one participant + partner key.
# Requirement: idempotent — running again neither duplicates nor breaks.
#
# Credentials (provisional; fix here and mirror in the README):
#   Organizer A:  <to define>
#   Organizer B:  <to define>
#   Participant:  <to define>
#   Partner key:  <to define>

echo "==> Loading seed..."
# TODO: run the app seed script (app/).

echo "==> Seed loaded."
