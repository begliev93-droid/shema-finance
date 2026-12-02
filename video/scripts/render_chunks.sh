#!/bin/bash
# Рендер длинного эпизода частями с продолжением: scripts/render_chunks.sh <Comp> <totalFrames> <chunk> <outDir> [startFrame]
COMP=$1; TOTAL=$2; CH=$3; OUT=$4; START=${5:-0}
cd "$(dirname "$0")/.."; mkdir -p "$OUT"
for ((a=START; a<TOTAL; a+=CH)); do
  b=$((a+CH-1)); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
  f=$(printf "%s/part_%05d.mp4" "$OUT" $a)
  if [ -s "$f" ] && ffprobe -v error "$f" >/dev/null 2>&1; then echo "skip $a-$b"; continue; fi
  for try in 1 2 3; do
    echo "render $a-$b (try $try) $(date +%T)"
    npx remotion render $COMP "$f.tmp.mp4" --frames=$a-$b --muted --crf=18 --timeout=120000 --log=error && mv "$f.tmp.mp4" "$f" && break
    pkill -f chrome-headless-shell; sleep 5
  done
done
echo "ALL DONE $(date +%T)"
