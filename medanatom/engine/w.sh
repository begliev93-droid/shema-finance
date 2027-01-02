#!/bin/bash
# s.sh cols width out times...  (3 топ қатар)
SL=${SL:-swallow}; cd /home/user/shema-finance/medanatom; c=$1; w=$2; o=$3; shift 3; IFS=, read -ra Q <<< "$1"; n=$(( (${#Q[@]}+2)/3 ))
for i in 0 1 2; do s=$(IFS=,; echo "${Q[*]:$((i*n)):$n}"); [ -n "$s" ] && (timeout 118 node engine/render.mjs $SL --stills $s 2>&1 | grep -iE "error|undefined|not def" | head -5) & done; wait
python3 engine/st.py $SL $1 $w $c $o
