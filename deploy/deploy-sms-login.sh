#!/usr/bin/env bash
# Deploys the SMS / OTP login update to fabricluxure.com.
# Run as root on the server, from the folder containing sms-login-update.tgz:
#   sudo bash deploy-sms-login.sh
set -euo pipefail

APP=/home/fabricluxure/htdocs
BUNDLE="$(cd "$(dirname "$0")" && pwd)/sms-login-update.tgz"
TS=$(date +%Y%m%d-%H%M%S)
BACKUP=/home/fabricluxure/backups/$TS

[ -f "$BUNDLE" ] || { echo "Missing $BUNDLE"; exit 1; }
[ "$(id -u)" -eq 0 ] || { echo "Run as root (sudo)."; exit 1; }

env_get() { tr -d '\r' < "$APP/backend/.env" | grep -E "^$1=" | head -1 | cut -d= -f2-; }

echo "== 1/6 Backup code + database -> $BACKUP"
mkdir -p "$BACKUP"
tar czf "$BACKUP/code.tgz" -C "$APP" --exclude=node_modules --exclude=.next --exclude=uploads --exclude='*.zip' backend client
mysqldump -h"$(env_get DB_HOST)" -P"$(env_get DB_PORT)" -u"$(env_get DB_USER)" -p"$(env_get DB_PASSWORD)" \
  --single-transaction --no-tablespaces "$(env_get DB_NAME)" | gzip > "$BACKUP/db.sql.gz"
cp "$APP/backend/.env" "$BACKUP/backend.env"
ls -lh "$BACKUP"

echo "== 2/6 Apply updated files"
tar xzf "$BUNDLE" -C "$APP"
chown -R fabricluxure:fabricluxure "$APP/backend/src" "$APP/client/app" "$APP/client/pages"

echo "== 3/6 MSG91 settings in backend/.env"
if ! grep -q '^MSG91_AUTH_KEY=' "$APP/backend/.env"; then
  printf '\n# MSG91 SMS OTP (fallback when not set in Admin -> Settings -> SMS)\nMSG91_AUTH_KEY=514395A1zg1SQiBK6a1d6089P1\nMSG91_SENDER_ID=VLGROP\nMSG91_OTP_TEMPLATE_ID=6a649dc438a51fe8ba0dd883\n' >> "$APP/backend/.env"
  echo "added"
else
  echo "already present, left unchanged"
fi

echo "== 4/6 Database migrations"
cd "$APP/backend"
for s in create_sms_otp_table create_sms_settings_table add_otp_login_purposes fix_unregistered_signups; do
  node "src/scripts/$s.js"
done

echo "== 5/6 Build frontend"
cd "$APP/client"
sudo -u fabricluxure npm run build

echo "== 6/6 Restart Fabric Luxure processes (root PM2)"
IDS=$(pm2 jlist | node -e '
  let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{
    const ids=JSON.parse(s).filter(p=>(p.pm2_env.pm_cwd||"").startsWith("/home/fabricluxure/htdocs")).map(p=>p.pm_id);
    console.log(ids.join(" "));});')
if [ -z "$IDS" ]; then
  echo "!! No PM2 processes found under $APP. Restart the backend and frontend manually."
  pm2 ls
else
  pm2 restart $IDS --update-env
  pm2 save
fi

echo "== Smoke test"
sleep 8
PORT=$(env_get PORT)
curl -s "http://127.0.0.1:${PORT:-5000}/api/sms-settings/status"; echo
curl -s -o /dev/null -w "https://fabricluxure.com -> %{http_code}\n" https://fabricluxure.com
curl -s -o /dev/null -w "https://fabricluxure.com/signin -> %{http_code}\n" https://fabricluxure.com/signin

echo
echo "Done. Backup: $BACKUP"
echo "Rollback: tar xzf $BACKUP/code.tgz -C $APP && cp $BACKUP/backend.env $APP/backend/.env && (cd $APP/client && sudo -u fabricluxure npm run build) && pm2 restart $IDS"
