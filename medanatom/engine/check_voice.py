#!/usr/bin/env python3
"""check_voice.py <short_dir> <out_dir>…: дайын дауысты күштірек модельмен қайта танып, мәтінмен салыстырады"""
import sys, json, re, difflib, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
m = WhisperModel('small.en', compute_type='int8', cpu_threads=2); n = lambda s: re.findall(r"[a-z0-9']+", s.lower().replace('fourteen', '14')); a = n(' '.join(l['text'] for l in json.load(open(sys.argv[1] + '/script.json'))['lines']))
def load(o): a, r = sf.read(o + '/audio/voice.wav', dtype='float32'); return np.interp(np.arange(0, len(a), r / 16000), np.arange(len(a)), a).astype(np.float32)
for o in sys.argv[2:]:
    b = n(' '.join(s.text for s in m.transcribe(load(o), language='en', beam_size=1)[0])); d = difflib.SequenceMatcher(None, a, b, autojunk=False); print(o.split('/')[-1], round(d.ratio(), 3), [(a[i:j], b[k:l]) for t, i, j, k, l in d.get_opcodes() if t != 'equal'], flush=True)
