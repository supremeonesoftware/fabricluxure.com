#!/usr/bin/env bash
# Puts the "Why Choose Us" content into the home page section that was "Why Linen"
# (same table Admin -> Home Page -> Why Linen edits). Image and on/off switch unchanged.
set -euo pipefail
ENVF=/home/fabricluxure/htdocs/backend/.env
env_get() { tr -d '\r' < "$ENVF" | grep -E "^$1=" | head -1 | cut -d= -f2-; }
H=$(env_get DB_HOST); P=$(env_get DB_PORT); U=$(env_get DB_USER); D=$(env_get DB_NAME)
export MYSQL_PWD="$(env_get DB_PASSWORD)"
BACKUP=/home/fabricluxure/backups/home_why_linen-$(date +%Y%m%d-%H%M%S).sql
mysqldump -h"$H" -P"$P" -u"$U" --single-transaction --no-tablespaces "$D" home_why_linen > "$BACKUP"
echo "Backup: $BACKUP"

mysql -h"$H" -P"$P" -u"$U" "$D" <<'SQL'
UPDATE home_why_linen SET
  section_name = 'Why Choose Us',
  feature_1_title = 'Direct Mill Pricing',
  feature_1_description = 'Skip the heavy retail markups and buy straight from the source. We bring you genuine mill-rate pricing on every single meter. Get luxury shirt, kurta, and suit fabrics without the middlemen. Unbeatable value whether you are buying a single cut or in bulk.',
  feature_2_title = 'Unmatched Fabric Quality',
  feature_2_description = 'Every roll is handpicked for superior weave, finish, and durability. Experience breathable pure linens, crisp cottons, and rich suiting blends. Colors that stay vibrant and textures that feel comfortable all day. Tailoring-grade materials crafted to hold a sharp, lasting drape.',
  feature_3_title = 'Curated for Every Occasion',
  feature_3_description = 'From everyday office shirts to festive kurtas and formal suits. Explore timeless solids, classic stripes, and fresh seasonal weaves. Conveniently cut and packed for personal wardrobes and boutiques alike. Fast, reliable doorstep delivery straight from the mill to your tailor.',
  updated_at = NOW()
WHERE why_linen_id = 1;
SELECT section_name, feature_1_title, feature_2_title, feature_3_title, is_enabled FROM home_why_linen WHERE why_linen_id = 1;
SQL
echo "Undo: mysql -h$H -P$P -u$U -p $D < $BACKUP"
