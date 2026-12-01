#!/usr/bin/env bash
# Sets the new fabric banner text on the Shop, About, Events, Blogs and Contact pages.
# Backs up the five banner tables first. Images and on/off switches are not changed.
# Run as the fabricluxure user (or root):  bash update-banners.sh
set -euo pipefail

ENVF=/home/fabricluxure/htdocs/backend/.env
env_get() { tr -d '\r' < "$ENVF" | grep -E "^$1=" | head -1 | cut -d= -f2-; }
DB_HOST=$(env_get DB_HOST); DB_PORT=$(env_get DB_PORT); DB_USER=$(env_get DB_USER); DB_NAME=$(env_get DB_NAME)
export MYSQL_PWD="$(env_get DB_PASSWORD)"
MYSQL=(mysql -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" "$DB_NAME")

TS=$(date +%Y%m%d-%H%M%S)
BACKUP=/home/fabricluxure/backups/banners-$TS.sql
mkdir -p /home/fabricluxure/backups
mysqldump -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" --single-transaction --no-tablespaces \
  "$DB_NAME" shop_hero about_hero events_hero blogs_hero contact_page_hero > "$BACKUP"
echo "Backup of banner tables: $BACKUP ($(wc -c < "$BACKUP") bytes)"

"${MYSQL[@]}" <<'SQL'
UPDATE shop_hero SET
  content = CONCAT('Pure 100% Cotton. All-Day Breathability.', CHAR(10),
                   'Soft on the skin, durable through every wash, and ready for shirts, dresses, loungewear, and custom tailoring.'),
  updated_at = NOW()
WHERE page_key = 'shop' AND section_key = 'shop_hero';

UPDATE about_hero SET
  title_line_1 = 'Silky Lustre.',
  title_line_2 = 'Extra-Long Staple Giza Cotton.',
  section_description = 'Smooth, strong, and effortlessly refined, ideal for crisp shirts, festive kurtas, and elevated daily wear.',
  updated_at = NOW()
WHERE section_key = 'about_hero';

UPDATE events_hero SET
  hero_title = 'Timeless Kurta Fabrics for Every Occasion.',
  hero_description = 'From festive weaves and subtle textures to everyday comfort, find unstitched fabrics for classic and modern kurtas.',
  updated_at = NOW()
WHERE section_key = 'events_hero';

UPDATE blogs_hero SET
  hero_title = 'Smart Blended Fabrics. Built for Everyday Ease.',
  hero_description = 'The best of both worlds, combining softness, wrinkle resistance, and lasting structure for workwear and daily staples.',
  updated_at = NOW()
WHERE section_key = 'blogs_hero';

UPDATE contact_page_hero SET
  hero_content = CONCAT('Crafted to Be Stitched. Made to Be Felt.', CHAR(10),
                        'Explore breathable 100% cotton, fluid viscose, rich kurta fabrics, and everyday blends sold by the meter for designers, tailors, and creators.'),
  updated_at = NOW()
WHERE id = 1;

SELECT 'shop' AS page, REPLACE(content, '\n', ' | ') AS banner FROM shop_hero WHERE page_key = 'shop'
UNION ALL SELECT 'about', CONCAT(title_line_1, ' ', title_line_2) FROM about_hero WHERE section_key = 'about_hero'
UNION ALL SELECT 'events', hero_title FROM events_hero WHERE section_key = 'events_hero'
UNION ALL SELECT 'blogs', hero_title FROM blogs_hero WHERE section_key = 'blogs_hero'
UNION ALL SELECT 'contact', REPLACE(hero_content, '\n', ' | ') FROM contact_page_hero WHERE id = 1;
SQL

echo
echo "Undo (restores the previous banner text):"
echo "  mysql -h$DB_HOST -P$DB_PORT -u$DB_USER -p $DB_NAME < $BACKUP"
