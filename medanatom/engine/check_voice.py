#!/usr/bin/env python3
"""check_voice.py <short_dir> <out_dir>…: дайын дауысты күштірек модельмен қайта танып, мәтінмен салыстырады"""
import sys, json, re, difflib, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
from scipy.signal import resample_poly
m = WhisperModel('small.en', compute_type='int8', cpu_threads=2); n = lambda s: re.findall(r"[a-z0-9']+", s.lower().replace('fourteen', '14')); a = n(' '.join(l['text'] for l in json.load(open(sys.argv[1] + '/script.json'))['lines']))
def load(o): a, r = sf.read(o + '/audio/voice.wav', dtype='float32'); return resample_poly(a, 16000, r).astype(np.float32)
for o in sys.argv[2:]:
    sg = list(m.transcribe(load(o), language='en', beam_size=1, word_timestamps=True)[0]); b = n(' '.join(s.text for s in sg)); ws = [(n(w.word), w.start) for s in sg for w in s.words]; tw = [(n(w['w']), w['s']) for l in json.load(open(sys.argv[1] + '/timing.json'))['lines'] for w in l['words']]; mt = difflib.SequenceMatcher(None, [str(x[0]) for x in tw], [str(x[0]) for x in ws], autojunk=False).get_matching_blocks(); of = [ws[k + q][1] - tw[i + q][1] for i, k, c in mt for q in range(c)]; print('уақыт айырмасы: медиана', round(float(np.median(of)), 2), '95%', round(float(np.percentile(np.abs(of), 95)), 2)); d = difflib.SequenceMatcher(None, a, b, autojunk=False); print(o.split('/')[-1], round(d.ratio(), 3), [(a[i:j], b[k:l]) for t, i, j, k, l in d.get_opcodes() if t != 'equal'], flush=True)
