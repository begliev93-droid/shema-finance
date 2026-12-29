#!/bin/bash
# final.sh <ролик> — video.mp4 + mix.wav → <ролик>_v1.mp4, −14 LUFS
cd "$(dirname "$0")/.."; s=$1; o=out/$s; f=$o/${s}_v1.mp4
lufs(){ ffmpeg -hide_banner -i "$1" -af ebur128=peak=true -f null - 2>&1 | grep -E '^ +(I|Peak):' | tail -2 | tr -s ' '; }
G=$(python3 -c "print(round(-14-($(lufs $o/mix.wav | grep I: | grep -oE -- '-[0-9.]+')),2))")
ffmpeg -y -v error -i $o/video.mp4 -i $o/mix.wav -af "volume=${G}dB,aresample=192000,alimiter=limit=0.84:attack=3:release=80:level=false,aresample=48000" -c:v libx264 -preset veryfast -crf 19 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart $f
lufs $f; ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of csv=p=0 $f; ls -la $f | awk '{print $5/1e6" MB"}'
ffmpeg -hide_banner -i $f -vf "blackdetect=d=0.05:pix_th=0.05" -an -f null - 2>&1 | grep black_start
ffmpeg -y -v error -i $f -vf "fps=1/2.5,scale=200:-1,tile=10x4" -frames:v 1 $o/final_sheet.jpg
