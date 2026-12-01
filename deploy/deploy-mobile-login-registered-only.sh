#!/usr/bin/env bash
# Mobile OTP login only for registered (email + mobile verified) accounts. Run as root.
set -euo pipefail
DIR=/home/fabricluxure/htdocs/backend/src/modules/Auth
TS=$(date +%Y%m%d-%H%M%S)
for f in auth.controller.js auth.service.js; do
  cp "$DIR/$f" "$DIR/$f.bak-$TS"
  cp "$(dirname "$0")/$f" "$DIR/$f"
  chown fabricluxure:fabricluxure "$DIR/$f"
  node --check "$DIR/$f"
done
pm2 restart fabricluxur-server --update-env
sleep 5
echo -n "Unregistered number test: "
curl -s -X POST https://fabricluxure.com/api/auth/sms/send-otp -H 'Content-Type: application/json' -d '{"mobile":"9399999999","purpose":"login"}'; echo
echo "Done. Backups: $DIR/*.bak-$TS"
