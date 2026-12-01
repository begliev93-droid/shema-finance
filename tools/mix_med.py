#!/usr/bin/env python3
"""Сведение для medanatom: голос диктора + атмосферы + эффекты. Голос всегда главный.
Правила:
  1) Атмосферы (кровь, кишка, центр управления) — фон −34 dB относительно голоса (LUFS-ориентир),
     при голосе дополнительно приглушаются на 16 dB (sidechain: атака 30 мс, отпуск 400 мс).
  2) Точечные эффекты — по умолчанию −16 dB; если попадают на речь, приглушаются ещё на 10 dB (+8 dB общего дакинга)
     и режется полоса 1–4 кГц (разборчивость речи), т.е. эффект «уходит под» голос.
  3) Голос не обрабатывается, кроме нормализации; итог — loudnorm −14 LUFS, TP −1.5.
Использование как модуля: mix(voice_wav, cues, ambs, out_wav)
  cues = [(сек, 'имя', gain_db)], ambs = [(с, по, 'amb_имя', gain_db)].
"""
import os, subprocess
import numpy as np, soundfile as sf
from scipy.signal import lfilter, butter, sosfilt

SR = 48000
SFX = os.path.join(os.path.dirname(__file__), '..', 'video', 'public', 'sfx', 'med')

def load(path):
    x, sr = sf.read(path, always_2d=True)
    if sr != SR:
        n = int(len(x) * SR / sr); idx = np.linspace(0, len(x) - 1, n)
        x = np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in range(x.shape[1])], 1)
    if x.shape[1] == 1: x = np.repeat(x, 2, 1)
    return x

def envelope(v, att=0.03, rel=0.4, hop=0.01):
    """Огибающая «идёт речь» 0..1: RMS каждые 10 мс, порог −38 дБ от пика, атака/отпуск."""
    h = int(hop * SR); m = np.abs(v).mean(1); nf = len(m) // h + 1
    r = np.sqrt(np.array([np.mean(m[k * h:(k + 1) * h] ** 2) if k * h < len(m) else 0 for k in range(nf)]))
    gate = (r > 10 ** (-38 / 20) * max(1e-9, r.max())).astype(float)
    a, b = np.exp(-hop / att), np.exp(-hop / rel); y = np.zeros(nf); s = 0.0
    for k in range(nf):
        c = a if gate[k] > s else b; s = c * s + (1 - c) * gate[k]; y[k] = s
    return np.interp(np.arange(len(v)) / h, np.arange(nf), y)

def notch_speech(x):  # мягко вырезаем 1–4 кГц у эффекта
    sos = butter(2, [1000, 4000], 'bandstop', fs=SR, output='sos')
    return 0.5 * x + 0.5 * sosfilt(sos, x, axis=0)

def mix(voice_wav, cues, ambs, out_wav, pad=1.0):
    v = load(voice_wav); v = v / (np.max(np.abs(v)) or 1) * 0.7
    n = len(v) + int(pad * SR); bus_amb = np.zeros((n, 2)); bus_fx = np.zeros((n, 2))
    for st, en, name, g in ambs:
        a = load(os.path.join(SFX, name + '.wav')); i0, i1 = int(st * SR), min(n, int(en * SR))
        L = i1 - i0; reps = int(np.ceil(L / len(a))) + 1; seg = np.tile(a, (reps, 1))[:L]
        fade = np.minimum(1, np.minimum(np.arange(L), L - np.arange(L)) / (0.8 * SR))[:, None]
        bus_amb[i0:i1] += seg * fade * 10 ** (g / 20)
    venv = np.concatenate([envelope(v), np.zeros(n - len(v))])
    for st, name, g in cues:
        a = load(os.path.join(SFX, name + '.wav')); i0 = int(st * SR); i1 = min(n, i0 + len(a)); a = a[:i1 - i0]
        over = venv[i0:i1].mean() if i1 > i0 else 0
        if over > 0.3: a = notch_speech(a) * 10 ** (-10 / 20)
        bus_fx[i0:i1] += a * 10 ** (g / 20)
    duck_amb = 10 ** (-16 * venv / 20)[:, None]; duck_fx = 10 ** (-8 * venv / 20)[:, None]
    vv = np.concatenate([v, np.zeros((n - len(v), 2))])
    out = vv + bus_amb * 10 ** (-34 / 20) * 6 * duck_amb + bus_fx * 10 ** (-16 / 20) * 2 * duck_fx
    tmp = out_wav + '.tmp.wav'; sf.write(tmp, (out / max(1, np.max(np.abs(out)))).astype(np.float32), SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), out_wav]); os.remove(tmp)
    return out_wav
