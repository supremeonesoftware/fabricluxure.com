#!/usr/bin/env bash
# Full backup of the live Fabric Luxure site before UI/UX work.
# Saves: backend + client source, the live frontend build (.next), env files, and the database.
# Not included: node_modules (reinstallable) and backend/uploads (images are not touched by UI work).
# Run as the fabricluxure user:  bash backup-full.sh
set -euo pipefail

APP=/home/fabricluxure/htdocs
TS=$(date +%Y%m%d-%H%M%S)
DEST=/home/fabricluxure/backups/pre-uiux-$TS
mkdir -p "$DEST"

env_get() { tr -d '\r' < "$APP/backend/.env" | grep -E "^$1=" | head -1 | cut -d= -f2-; }
export MYSQL_PWD="$(env_get DB_PASSWORD)"

echo "== Code + live build"
tar czf "$DEST/code-with-build.tgz" -C "$APP" \
  --exclude=node_modules --exclude=uploads --exclude=.next.prev --exclude='*.zip' \
  backend client

echo "== Database"
mysqldump -h"$(env_get DB_HOST)" -P"$(env_get DB_PORT)" -u"$(env_get DB_USER)" \
  --single-transaction --no-tablespaces --routines --triggers "$(env_get DB_NAME)" | gzip > "$DEST/db.sql.gz"

echo "== Env files"
cp "$APP/backend/.env" "$DEST/backend.env"
[ -f "$APP/client/.env" ] && cp "$APP/client/.env" "$DEST/client.env"

echo "== Verify"
tar tzf "$DEST/code-with-build.tgz" >/dev/null && echo "code archive OK ($(tar tzf "$DEST/code-with-build.tgz" | wc -l) entries)"
gunzip -t "$DEST/db.sql.gz" && echo "db dump OK ($(zcat "$DEST/db.sql.gz" | grep -c '^CREATE TABLE') tables)"
( cd "$DEST" && sha256sum * > SHA256SUMS )
ls -lh "$DEST"
echo
echo "Backup folder: $DEST"
