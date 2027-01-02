#!/bin/bash
# snd.sh <slug…> — дыбысты бірінен соң бірін жасайды, журнал out/<slug>/snd.log
cd "$(dirname "$0")/.."; for s in "$@"; do python3 shorts/$s/sound.py > out/$s/snd.log 2>&1; echo "$s $?"; done
