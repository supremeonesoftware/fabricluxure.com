#!/usr/bin/env bash
# Stops the private preview started by preview-start.sh (only its own process group).
F=~/deploy-homepage/staging/preview.pgid
[ -f "$F" ] && kill -- -"$(cat "$F")" 2>/dev/null; rm -f "$F"
sleep 1
ss -ltn | grep -q '127.0.0.1:3999 ' && echo "preview STILL RUNNING" || echo "preview stopped"
