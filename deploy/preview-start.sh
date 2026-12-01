#!/usr/bin/env bash
# Starts the staged build on private port 3999 (localhost only) and leaves it running.
# Stop it with: bash preview-stop.sh
cd ~/deploy-homepage/staging/client || exit 1
setsid npx next start -H 127.0.0.1 -p 3999 > ../preview.log 2>&1 < /dev/null &
echo $! > ../preview.pgid
for i in $(seq 1 30); do
  sleep 1
  curl -s -o /dev/null http://127.0.0.1:3999/ && { echo "preview up (pgid $(cat ../preview.pgid))"; exit 0; }
done
echo "preview did not start"; tail -20 ../preview.log; exit 1
