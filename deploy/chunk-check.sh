#!/usr/bin/env bash
# Diagnoses static chunk serving for the staged preview (read-only).
cd ~/deploy-homepage/staging/client || exit 1
f=$(ls .next/static/chunks | grep -m1 '~')
g=$(ls .next/static/chunks | grep -v '~' | grep -m1 '\.js$')
echo "tilde chunk: $f"
curl -s -o /dev/null -w "preview tilde  -> %{http_code}\n" "http://127.0.0.1:3999/_next/static/chunks/$f"
curl -s -o /dev/null -w "preview encoded-> %{http_code}\n" "http://127.0.0.1:3999/_next/static/chunks/${f//\~/%7E}"
curl -s -o /dev/null -w "preview plain  -> %{http_code}  ($g)\n" "http://127.0.0.1:3999/_next/static/chunks/$g"
lf=$(ls ~/htdocs/client/.next/static/chunks | grep -m1 '~')
echo "live tilde chunk: ${lf:-none}"
[ -n "$lf" ] && curl -s -o /dev/null -w "live site tilde -> %{http_code}\n" "https://fabricluxure.com/_next/static/chunks/$lf"
tail -5 ../preview.log
