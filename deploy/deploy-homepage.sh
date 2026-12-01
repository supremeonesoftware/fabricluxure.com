#!/usr/bin/env bash
# Puts the home page redesign, /faqs page and product-delete option live on fabricluxure.com.
# The frontend was already built and checked in ~/deploy-homepage/staging, so the switch-over is quick.
# Run as root on the server:
#   sudo bash /home/fabricluxure/deploy-homepage/deploy-homepage.sh
set -euo pipefail

APP=/home/fabricluxure/htdocs
DIR=/home/fabricluxure/deploy-homepage
BUNDLE=$DIR/homepage-update.tgz
STAGED_NEXT=$DIR/staging/client/.next
TS=$(date +%Y%m%d-%H%M%S)
BACKUP=/home/fabricluxure/backups/$TS

[ "$(id -u)" -eq 0 ] || { echo "Run as root (sudo)."; exit 1; }
[ -f "$BUNDLE" ] || { echo "Missing $BUNDLE"; exit 1; }
[ -f "$STAGED_NEXT/BUILD_ID" ] || { echo "Missing finished build in $STAGED_NEXT"; exit 1; }

env_get() { tr -d '\r' < "$APP/backend/.env" | grep -E "^$1=" | head -1 | cut -d= -f2-; }

pm2_ids() {
  pm2 jlist | node -e '
    let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{
      const ids=JSON.parse(s).filter(p=>(p.pm2_env.pm_cwd||"").startsWith("/home/fabricluxure/htdocs")).map(p=>p.pm_id);
      console.log(ids.join(" "));});'
}

echo "== 1/5 Backup code + database -> $BACKUP"
mkdir -p "$BACKUP"
tar czf "$BACKUP/code.tgz" -C "$APP" --exclude=node_modules --exclude=.next --exclude=.next.prev --exclude=uploads --exclude='*.zip' backend client
mysqldump -h"$(env_get DB_HOST)" -P"$(env_get DB_PORT)" -u"$(env_get DB_USER)" -p"$(env_get DB_PASSWORD)" \
  --single-transaction --no-tablespaces "$(env_get DB_NAME)" | gzip > "$BACKUP/db.sql.gz"
ls -lh "$BACKUP"

echo "== 2/5 Apply updated source files ($(tar tzf "$BUNDLE" | wc -l) files)"
tar xzf "$BUNDLE" -C "$APP"
chown -R fabricluxure:fabricluxure "$APP/backend/src" "$APP/client/app" "$APP/client/pages" "$APP/client/components"

echo "== 3/5 Swap in the new frontend build (old one kept as .next.prev)"
rm -rf "$APP/client/.next.prev"
mv "$APP/client/.next" "$APP/client/.next.prev"
cp -a "$STAGED_NEXT" "$APP/client/.next"
chown -R fabricluxure:fabricluxure "$APP/client/.next"

echo "== 4/5 Restart Fabric Luxure processes (root PM2)"
IDS=$(pm2_ids)
if [ -z "$IDS" ]; then
  echo "!! No PM2 processes found under $APP. Restart the backend and frontend manually, then check the site."
  pm2 ls
  exit 1
fi
pm2 restart $IDS --update-env
pm2 save

echo "== 5/5 Smoke test"
sleep 10
PORT=$(env_get PORT)
ok=1
for url in https://fabricluxure.com https://fabricluxure.com/faqs https://fabricluxure.com/shop; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "$url" || true)
  echo "$url -> $code"
  [ "$code" = "200" ] || ok=0
done
api=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:${PORT:-5000}/api/products" || true)
echo "API /api/products -> $api"
[ "$api" = "200" ] || ok=0

ROLLBACK="tar xzf $BACKUP/code.tgz -C $APP && rm -rf $APP/client/.next && mv $APP/client/.next.prev $APP/client/.next && pm2 restart $IDS"
if [ "$ok" != "1" ]; then
  echo "!! Smoke test failed. Rolling back to the previous version..."
  eval "$ROLLBACK"
  echo "Rolled back. Nothing else was changed. Backup kept in $BACKUP"
  exit 1
fi

echo
echo "Done. Backup: $BACKUP"
echo "Rollback if needed: $ROLLBACK"
