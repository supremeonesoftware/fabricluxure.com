#!/usr/bin/env bash
# Prints the current banner text of each page (read-only).
P=$(tr -d '\r' < ~/htdocs/backend/.env | grep -E '^PORT=' | cut -d= -f2)
for u in home-page/hero shop-page/shop-hero about-page/about-hero events-page/events-hero blogs-page/blogs-hero contact-page/hero; do
  echo "== $u"
  curl -s "http://127.0.0.1:${P:-5000}/api/$u" | head -c 1200
  echo
done
