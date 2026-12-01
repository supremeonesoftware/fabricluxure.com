#!/usr/bin/env bash
# Hides Blogs and Events from the header menu and footer links (same as unticking
# "Show in navbar" / "Show in footer" in Admin -> Website Pages). The pages stay enabled
# and reachable at /blogs and /events. Backs up the website_pages table first.
set -euo pipefail
ENVF=/home/fabricluxure/htdocs/backend/.env
env_get() { tr -d '\r' < "$ENVF" | grep -E "^$1=" | head -1 | cut -d= -f2-; }
H=$(env_get DB_HOST); P=$(env_get DB_PORT); U=$(env_get DB_USER); D=$(env_get DB_NAME)
export MYSQL_PWD="$(env_get DB_PASSWORD)"
BACKUP=/home/fabricluxure/backups/website_pages-$(date +%Y%m%d-%H%M%S).sql
mysqldump -h"$H" -P"$P" -u"$U" --single-transaction --no-tablespaces "$D" website_pages > "$BACKUP"
echo "Backup: $BACKUP"
echo "== Before"
mysql -h"$H" -P"$P" -u"$U" "$D" -e "SELECT page_id, page_name, page_route, is_enabled, show_in_navbar, show_in_footer FROM website_pages ORDER BY menu_order"
mysql -h"$H" -P"$P" -u"$U" "$D" -e "UPDATE website_pages SET show_in_navbar = 0, show_in_footer = 0, updated_at = NOW() WHERE LOWER(TRIM(TRAILING '/' FROM page_route)) IN ('/blogs', '/events'); SELECT ROW_COUNT() AS rows_changed;"
echo "== After"
mysql -h"$H" -P"$P" -u"$U" "$D" -e "SELECT page_id, page_name, page_route, is_enabled, show_in_navbar, show_in_footer FROM website_pages ORDER BY menu_order"
echo "Undo: mysql -h$H -P$P -u$U -p $D < $BACKUP"
