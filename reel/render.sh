#!/usr/bin/env bash
# R-TECH unit reel — turn reel.html into stills or one vertical mp4.
#
#   ./render.sh stills              # 4 frames, to judge the beats
#   ./render.sh video [secs] [fps]  # frames + ffmpeg -> unit-reel.mp4
#
# Needs: google-chrome (or chromium) and ffmpeg. Everything is local: the page
# takes its unit from the URL, and t is passed per frame, so a frame rendered
# twice at the same t is the same frame.
set -euo pipefail
cd "$(dirname "$0")"
CHROME="${CHROME:-google-chrome}"
MODE="${1:-stills}"
SECS="${2:-12}"
FPS="${3:-30}"
OUT="${OUT:-/tmp/rtech-reel}"

shot(){ # $1=t  $2=file
  "$CHROME" --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
    --disable-dev-shm-usage --force-device-scale-factor=1 \
    --window-size=1080,1920 --virtual-time-budget=900 \
    --screenshot="$2" "file://$PWD/unit-reel.html?t=$1${Q:-}" >/dev/null 2>&1
}

mkdir -p "$OUT"

case "$MODE" in
  stills)
    shot 1.2  "$OUT/still-1-mark.png"
    shot 4.2  "$OUT/still-2-type.png"
    shot 6.6  "$OUT/still-3-specs.png"
    shot 10.2 "$OUT/still-4-price.png"
    echo "stills in $OUT"
    ;;
  video)
    rm -rf "$OUT/frames"; mkdir -p "$OUT/frames"
    N=$(( SECS * FPS ))
    for (( i=0; i<N; i++ )); do
      T=$(awk -v i="$i" -v f="$FPS" 'BEGIN{printf "%.4f", i/f}')
      shot "$T" "$(printf '%s/frames/%05d.png' "$OUT" "$i")"
    done
    ffmpeg -y -loglevel error -framerate "$FPS" -i "$OUT/frames/%05d.png" \
      -c:v libx264 -pix_fmt yuv420p -crf 20 -movflags +faststart \
      "$OUT/unit-reel.mp4"
    echo "$OUT/unit-reel.mp4"
    ;;
  *) echo "usage: $0 stills | video [secs] [fps]" >&2; exit 2 ;;
esac
