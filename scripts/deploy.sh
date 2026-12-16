#!/bin/sh
# Build and publish dist/ to camlann: served as static files by Caddy (CT 101)
# from /srv/www/albion, at https://albion.camlann.fr.
# The new version is unpacked beside the live one, then swapped in.
set -eu
cd "$(dirname "$0")/.."

npm run build

tar -C dist -cf - . | ssh root@192.168.0.8 'pct exec 101 -- sh -c "
  set -e
  rm -rf /srv/www/albion.new /srv/www/albion.old
  mkdir -p /srv/www/albion.new
  tar -C /srv/www/albion.new --no-same-owner -xf -
  [ ! -d /srv/www/albion ] || mv /srv/www/albion /srv/www/albion.old
  mv /srv/www/albion.new /srv/www/albion
  rm -rf /srv/www/albion.old
"'

echo "Deployed to https://albion.camlann.fr"
