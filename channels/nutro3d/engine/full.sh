#!/bin/bash
# engine/full.sh <slug> [parts] [parallel] — толық рендер, үзілсе қайта қосқанда жалғастырады
cd "$(dirname "$0")/.."; s=$1; n=${2:-21}; j=${3:-3}; o=out/$s
seq 0 $((n-1)) | xargs -P $j -I{} node engine/render.mjs $s --chunk {}/$n
[ $(ls $o/parts/??.mp4 | wc -l) = $n ] || { echo "бөлік жетіспейді"; exit 1; }
for i in $(seq -f %02g 0 $((n-1))); do echo "file parts/$i.mp4"; done > $o/list.txt
ffmpeg -y -v error -f concat -i $o/list.txt -c copy $o/video.mp4 && echo "video ok"
