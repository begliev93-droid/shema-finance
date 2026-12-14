#!/usr/bin/env python3
"""Для липсинка: слова со временем + огибающая громкости (30 к/с) для каждого аудио реплики -> audio/lines_meta.json"""
import json, sys, os, glob, subprocess, re
import numpy as np
from faster_whisper import WhisperModel
M = WhisperModel('small', device='cpu', compute_type='int8')
sys.path.insert(0, 'voice')
L = {o['id']: o for o in json.load(open('voice/lines.json'))}
out = json.load(open('audio/lines_meta.json')) if os.path.exists('audio/lines_meta.json') else {}
for p in sorted(glob.glob('audio/lines/*.mp3')):
    k = os.path.basename(p)[:-4]
    if k in out and out[k].get('mt') == os.path.getmtime(p): continue
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768; dur = len(a) / 16000
    hop = 16000 // 30; n = len(a) // hop
    rms = np.sqrt(np.mean(a[:n * hop].reshape(n, hop) ** 2, 1)); db = 20 * np.log10(rms + 1e-9)
    words = []
    if not k.startswith('E'):
        txt = L[k[:3]]['text']
        segs, _ = M.transcribe(a, language='ru', word_timestamps=True, beam_size=5, initial_prompt=txt, condition_on_previous_text=False)
        words = [[round(w.start, 3), round(w.end, 3), w.word.strip()] for s in segs for w in s.words]
    out[k] = dict(dur=round(dur, 3), env=[round(float(x), 1) for x in db], words=words, mt=os.path.getmtime(p))
    print(k, round(dur, 2), len(words), flush=True)
json.dump(out, open('audio/lines_meta.json', 'w'), ensure_ascii=False)
