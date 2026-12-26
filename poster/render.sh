#!/usr/bin/env bash
# R-TECH numbered poster — regenerate the PNGs from poster.html.
# Needs: google-chrome (or chromium) + ImageMagick 7 (magick).
set -euo pipefail
cd "$(dirname "$0")"
CHROME="${CHROME:-google-chrome}"
render() { # $1=html $2=width $3=height $4=out2x
  "$CHROME" --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
    --disable-dev-shm-usage --force-device-scale-factor=2 \
    --window-size="$2,$3" --virtual-time-budget=8000 \
    --screenshot="$4" "file://$PWD/$1"
}
render poster.html 1080 1350 /tmp/rtech-poster-2x.png
magick /tmp/rtech-poster-2x.png -resize 50% -filter Lanczos poster-1080x1350.png
render preview-phone.html 750 1334 /tmp/rtech-preview-2x.png
magick /tmp/rtech-preview-2x.png -resize 50% -filter Lanczos preview-phone-750x1334.png
magick identify poster-1080x1350.png preview-phone-750x1334.png
