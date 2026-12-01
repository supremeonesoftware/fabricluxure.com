#!/usr/bin/env bash
# Switches MSG91 sending to the Flow API. Run as root: bash deploy-sms-flow-fix.sh
set -euo pipefail
APP=/home/fabricluxure/htdocs/backend/src/services/sms.service.js
cp "$APP" "$APP.bak-$(date +%Y%m%d-%H%M%S)"
cp "$(dirname "$0")/sms.service.js" "$APP"
chown fabricluxure:fabricluxure "$APP"
node --check "$APP"
pm2 restart fabricluxur-server --update-env
sleep 5
curl -s https://fabricluxure.com/api/sms-settings/status; echo
echo "Done. Previous version saved next to the file as sms.service.js.bak-*"
