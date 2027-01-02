#!/bin/bash
# finish.sh <slug…> — рендер біткен сайын final.sh жібереді (журнал out/<slug>/final.log)
cd "$(dirname "$0")/.."; for s in "$@"; do until grep -qa "video ok\|жетіспейді" out/$s/full.log 2>/dev/null; do sleep 4; done; bash engine/final.sh $s > out/$s/final.log 2>&1; echo "final $s $(date +%T)"; done
