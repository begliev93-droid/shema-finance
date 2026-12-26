#!/bin/bash
# engine/final.sh <slug> — video.mp4 + mix.wav → <slug>_v1.mp4 (−13,6 LUFS), телефон сүзгісінен өткен сөзді тану, кадр парағы
cd "$(dirname "$0")/.."; s=$1; o=out/$s; f=$o/${s}_v1.mp4
lufs(){ ffmpeg -hide_banner -i "$1" -af ebur128=peak=true -f null - 2>&1 | grep -E '^ +(I|Peak):' | tail -2 | tr -s ' '; }
L=$(lufs $o/mix.wav | grep I: | grep -oE -- '-[0-9.]+'); G=$(python3 -c "print(round(-13.6-($L),2))")
ffmpeg -y -v error -i $o/video.mp4 -i $o/mix.wav -af "volume=${G}dB,aresample=192000,alimiter=limit=0.87:attack=3:release=80:level=false,aresample=48000" -c:v libx264 -preset veryfast -crf 19 -pix_fmt yuv420p -c:a aac -b:a 320k -shortest -movflags +faststart $f
mkdir -p $o/phone/audio; ffmpeg -y -v error -i $f -af "highpass=f=300,highpass=f=300" -ac 1 $o/phone/audio/voice.wav
lufs $f; ffprobe -v error -count_packets -show_entries stream=codec_name,width,height,nb_read_packets,duration -of csv=p=0 $f; ls -la $f | awk '{print $5/1e6" MB"}'
ffmpeg -v info -i $f -vf "blackdetect=d=0.05:pix_th=0.05" -an -f null - 2>&1 | grep -c black_start
python3 engine/check_voice.py shorts/$s $o/phone & ffmpeg -y -v error -i $f -vf "fps=1/2.25,scale=200:-1,tile=10x4" -frames:v 1 $o/sheet.jpg; wait
