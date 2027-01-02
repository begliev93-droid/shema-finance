#!/bin/bash
# queue.sh — out/queue.txt ішіндегі slug-тарды кезекпен рендерлейді (жаңасын соңына қосуға болады; STOP — тоқтату)
cd "$(dirname "$0")/.."; n=0
while :; do s=$(sed -n $((n+1))p out/queue.txt); [ "$s" = STOP ] && break; [ -z "$s" ] && { sleep 5; continue; }
n=$((n+1)); mkdir -p out/$s; echo "== $s $(date +%T)"; [ -f out/$s/scene.ok ] && { bash engine/full.sh $s 18 3 > out/$s/full.log 2>&1; tail -1 out/$s/full.log; }; done; echo "queue end"
