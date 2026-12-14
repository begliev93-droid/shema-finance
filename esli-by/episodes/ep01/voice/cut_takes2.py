#!/usr/bin/env python3
"""Нарезка дублей по словам Whisper: каждое слово попадает в свою реплику, разрез — в самой тихой точке между репликами."""
import json, sys, os, re, glob, subprocess, difflib
import numpy as np
sys.path.insert(0, 'voice')
from emo_lines import SND
from pack import EM
from faster_whisper import WhisperModel
L = {o['id']: o for o in json.load(open('voice/lines.json'))}
EMS = {e['id']: e for e in EM}
def text(i): return L[i]['text'] if not i.startswith('E') else SND[EMS[i]['slug']][1]
def norm(s): return re.sub(r'[^а-я]', '', s.lower().replace('ё', 'е'))
def pcm(path, sr=16000):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 's16le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768
M = WhisperModel('small', device='cpu', compute_type='int8')
NOPROMPT = '--noprompt' in sys.argv
only = [a for a in sys.argv[1:] if not a.startswith('--')]
report = {}
for mp in sorted(glob.glob('voice/one_take/*.map.json')):
    key = os.path.basename(mp)[:-9]
    if only and key not in only: continue
    src = f'audio/takes/{key}.mp3'
    if not os.path.exists(src): continue
    items = json.load(open(mp)); a = pcm(src); T = len(a) / 16000
    prompt = ' '.join(text(it['id']) for it in items)
    segs, _ = M.transcribe(a, language='ru', word_timestamps=True, beam_size=5, initial_prompt=None if NOPROMPT else prompt[:800], vad_filter=False, condition_on_previous_text=False)
    words = [w for s in segs for w in s.words]
    # строка гипотезы с картой символ→слово
    hyp = ''; hmap = []
    for wi, w in enumerate(words):
        n = norm(w.word); hyp += n; hmap += [wi] * len(n)
    exp = ''; emap = []
    for k, it in enumerate(items):
        n = norm(text(it['id'])); exp += n; emap += [k] * len(n)
    sm = difflib.SequenceMatcher(None, exp, hyp, autojunk=False)
    st = [None] * len(items); en = [None] * len(items); cnt = [0] * len(items)
    for blk in sm.get_matching_blocks():
        for d in range(blk.size):
            k = emap[blk.a + d]; w = words[hmap[blk.b + d]]; cnt[k] += 1
            st[k] = w.start if st[k] is None else min(st[k], w.start)
            en[k] = w.end if en[k] is None else max(en[k], w.end)
    # энергия 10 мс
    hop = 160; n = len(a) // hop; db = 20 * np.log10(np.sqrt(np.mean(a[:n * hop].reshape(n, hop) ** 2, 1)) + 1e-9)
    voiced = np.where(db > -42)[0]
    # слова/звуки без совпадений: заполняем промежутки по энергии
    for k in range(len(items)):
        if st[k] is None or cnt[k] < max(1, 0.35 * len(norm(text(items[k]['id'])))):
            lo = max([en[j] for j in range(k) if en[j] is not None and st[j] is not None] or [0])
            hi = min([st[j] for j in range(k + 1, len(items)) if st[j] is not None] or [T])
            v = [i / 100 for i in voiced if lo + 0.05 < i / 100 < hi - 0.05]
            st[k], en[k] = (v[0], v[-1] + 0.01) if v else (lo, hi)
    # границы: тихая точка между en[k] и st[k+1]
    cuts = [0.0]
    for k in range(len(items) - 1):
        g0, g1 = en[k], st[k + 1]
        if g1 <= g0: c = (g0 + g1) / 2
        elif False: pass
        else:
            i0, i1 = int(g0 * 100), max(int(g0 * 100) + 1, int(g1 * 100))
            c = (i0 + int(np.argmin(db[i0:i1]))) / 100
        cuts.append(c)
    cuts.append(T)
    res = []
    for k, it in enumerate(items):
        c0, c1 = cuts[k], cuts[k + 1]
        # обрезаем тишину по краям, но не заходя внутрь речи (запас 0.15 с)
        seg_v = [i / 100 for i in voiced if c0 <= i / 100 < c1]
        s0 = max(c0, (seg_v[0] if seg_v else c0) - 0.15); s1 = min(c1, (seg_v[-1] + 0.01 if seg_v else c1) + 0.2)
        if s1 - s0 < 0.2: s1 = s0 + 0.2
        out = f"audio/lines/{it['file']}"
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ss', f'{s0:.3f}', '-to', f'{s1:.3f}', '-af', 'afade=t=in:d=0.015,areverse,afade=t=in:d=0.03,areverse', '-ac', '1', '-ar', '44100', '-b:a', '160k', out])
        got = ' '.join(w.word.strip() for w in words if c0 <= (w.start + w.end) / 2 < c1)
        sim = difflib.SequenceMatcher(None, norm(got), norm(text(it['id']))).ratio()
        ok = it['id'].startswith('E') or sim >= 0.75
        res.append(dict(id=it['id'], s=round(s0, 2), e=round(s1, 2), sim=round(sim, 2), got=got))
        print(f"  {'✅' if ok else '⚠'} {it['id']:4} {s0:6.2f}-{s1:6.2f} {sim:.2f}  {text(it['id'])[:40]!r} ← {got[:50]!r}")
    report[key] = res
    print(f'== {key} готово')
old = json.load(open('audio/takes/cut_report.json')) if os.path.exists('audio/takes/cut_report.json') else {}
old.update(report); json.dump(old, open('audio/takes/cut_report.json', 'w'), ensure_ascii=False, indent=1)
