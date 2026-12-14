#!/usr/bin/env python3
"""audio/takes/NN_key.wav (один дубль на персонажа) -> audio/lines/<файл>.mp3 по voice/one_take/NN_key.map.json.
DP по паузам (tools/align.py) + проверка Whisper (сходство текста)."""
import json, sys, os, re, glob, subprocess, difflib
sys.path.insert(0, '../../../tools'); sys.path.insert(0, 'voice')
from align import align
from emo_lines import SND
from pack import EM
L = {o['id']: o for o in json.load(open('voice/lines.json'))}
EMS = {e['id']: e for e in EM}
def text(i): return L[i]['text'] if not i.startswith('E') else SND[EMS[i]['slug']][1]
def norm(s): return re.sub(r'[^а-яё ]', '', s.lower().replace('ё', 'е'))
from faster_whisper import WhisperModel
M = WhisperModel('small', device='cpu', compute_type='int8')
import numpy as np
def pcm(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768
only = sys.argv[1:]
for mp in sorted(glob.glob('voice/one_take/*.map.json')):
    key = os.path.basename(mp)[:-9]
    if only and key not in only: continue
    wav = f'audio/takes/{key}.wav'
    if not os.path.exists(wav): continue
    items = json.load(open(mp))
    chars = [max(len(text(it['id'])), 10 if it['id'].startswith('E') else 3) for it in items]
    brk = [len(re.findall(r'[.!?…]+\s+\S', text(it['id']))) for it in items]
    segs = align(wav, chars, brk)
    print(f'== {key}: {len(items)} бөлік, порог {align.used}')
    for it, (a, b) in zip(items, segs):
        out = f"audio/lines/{it['file']}"
        a0, b0 = max(0, a - 0.12), b + 0.15
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-ss', f'{a0:.3f}', '-to', f'{b0:.3f}', '-af', 'afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse', '-ac', '1', '-b:a', '128k', out])
        hyp = ' '.join(s.text for s in M.transcribe(pcm(out), language='ru', beam_size=1, vad_filter=False)[0]).strip()
        sim = difflib.SequenceMatcher(None, norm(hyp), norm(text(it['id']))).ratio()
        flag = '' if it['id'].startswith('E') or sim > 0.6 else '  ⚠'
        print(f"  {it['id']:4} {a:6.2f}-{b:6.2f}  {sim:.2f}{flag}  ожид: {text(it['id'])[:45]!r}  слышу: {hyp[:45]!r}")
