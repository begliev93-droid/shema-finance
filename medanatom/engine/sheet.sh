#!/bin/bash
# sheet.sh <short> t1,t2,... — кадрларды бір параққа жинау
cd "$(dirname "$0")/.."; rm -f out/$1/still_*.jpg; node engine/render.mjs $1 --stills $2 | grep -vE "GPU stall|ms$"
n=$(ls out/$1/still_*.jpg | wc -l); ffmpeg -y -v error -pattern_type glob -i "out/$1/still_*.jpg" -vf "scale=${3:-480}:-1,tile=${4:-5}x$(( (n+${4:-5}-1)/${4:-5} ))" -frames:v 1 out/$1/sheet.jpg
