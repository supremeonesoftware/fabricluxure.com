#!/usr/bin/env bash
# Starts the staged build on a private port, checks key pages, then stops it.
cd ~/deploy-homepage/staging/client || exit 1
echo "faqs route in build: $(grep -c '/faqs' .next/app-path-routes-manifest.json)"
setsid npx next start -H 127.0.0.1 -p 3999 > ../preview.log 2>&1 &
PGID=$!
sleep 15
for p in / /faqs /shop; do
  curl -s -o /dev/null -w "$p -> %{http_code}\n" "http://127.0.0.1:3999$p"
done
echo "home page markers:"
curl -s http://127.0.0.1:3999/ | grep -o 'Our Collections\|Find Your Fit\|Best Sellers\|Testimonials\|Need Help' | sort -u
echo "footer FAQs link on /faqs page: $(curl -s http://127.0.0.1:3999/faqs | grep -c 'href="/faqs"')"
# stop only the preview's own process group
kill -- -"$PGID" 2>/dev/null || true
sleep 2
ss -ltn | grep -q ':3999 ' && echo "preview STILL RUNNING" || echo "preview stopped"
tail -3 ../preview.log
