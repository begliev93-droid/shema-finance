"""Сведение звука серии по out/cues.json (node main.js plan).
Голос: каждая реплика к одной громкости; музыка тихо, уходит под голос; эффекты мягко.
python3 mix.py → out/mix.wav (−14 LUFS)"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
EP = os.path.dirname(HERE)
LIB = os.path.join(EP, '..', '..', 'audio_lib')
cues = json.load(open(os.path.join(HERE, 'out', 'cues.json')))
N = int((cues['total'] + 1.0) * SR)
meter = pyln.Meter(SR)

def load(path):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(out, np.float32).reshape(-1, 2).astype(np.float64)

def lufs(x):
    if len(x) < int(0.45 * SR): x = np.concatenate([x, np.zeros((int(0.45 * SR) - len(x) + 10, 2))])
    v = meter.integrated_loudness(x)
    if not np.isfinite(v):  # очень короткие звуки: по RMS громких кадров
        r = np.sqrt(np.mean(x ** 2) + 1e-12); v = 20 * np.log10(r) - 0.7
    return v

def gain_to(x, target):
    return x * 10 ** ((target - lufs(x)) / 20)

def place(buf, x, at):
    i = int(round(at * SR));
    if i < 0: x = x[-i:]; i = 0
    j = min(len(buf), i + len(x));
    if j > i: buf[i:j] += x[:j - i]

def fades(x, fi, fo):
    n = len(x); a = np.ones(n)
    k = min(n, int(fi * SR));
    if k > 0: a[:k] = np.sin(np.linspace(0, np.pi / 2, k)) ** 2
    k = min(n, int(fo * SR));
    if k > 0: a[n - k:] = np.minimum(a[n - k:], np.cos(np.linspace(0, np.pi / 2, k)) ** 2)
    return x * a[:, None]

def loop_to(x, n, xf=0.5):
    if len(x) >= n: return x[:n].copy()
    k = int(xf * SR); out = np.zeros((n, 2)); pos = 0
    ramp = np.linspace(0, 1, k)[:, None]
    seg = x.copy()
    while pos < n:
        m = min(len(seg), n - pos)
        if pos > 0 and k > 0:  # кроссфейд стыка
            kk = min(k, m)
            if m <= kk: break
            out[pos - kk:pos] *= (1 - ramp[:kk]); seg2 = seg.copy(); seg2[:kk] *= ramp[:kk]
            out[pos - kk:pos - kk + m] += seg2[:m]; pos += m - kk
        else:
            out[pos:pos + m] += seg[:m]; pos += m
    return out[:n]

phone_sos = butter(4, [320, 3300], 'bandpass', fs=SR, output='sos')
def phone(x): return np.tanh(sosfilt(phone_sos, x, axis=0) * 2.2) / 2.2

# маленькая «комнатная» реверберация для голоса (почти незаметная, убирает сухость)
rng = np.random.default_rng(3)
ir = rng.standard_normal((int(0.35 * SR), 2)) * np.exp(-np.linspace(0, 9, int(0.35 * SR)))[:, None]
ir /= np.sqrt((ir ** 2).sum(0)); ir[0] = 0
def room(x, wet=0.07):
    return x + wet * np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in range(2)], 1)

shots = cues['shots']
def shot_end(at):
    for s in shots:
        if s['t0'] <= at + 1e-3 < s['t0'] + s['dur']: return s['t0'] + s['dur']
    return cues['total']

# ---------- голос ----------
voice = np.zeros((N, 2))
for c in cues['lines']:
    x = load(os.path.join(EP, 'audio', 'lines', c['key'] + '.mp3'))
    is_em = c['key'][:1] == 'E'
    x = gain_to(x, -19.0 if not is_em else -22.0) * c.get('vol', 1)
    if c.get('phone'): x = phone(x) * 0.9
    else: x = room(x, 0.05)
    x = fades(x, 0.01, 0.04)
    place(voice, x, c['at'])

# ---------- музыка ----------
music = np.zeros((N, 2))
mc = sorted(cues['music'], key=lambda m: m['at'])
for i, m in enumerate(mc):
    if not m['cue']: continue
    st = m['at']; nxt = mc[i + 1] if i + 1 < len(mc) else None
    en = (nxt['at'] + (nxt.get('fade') or 1.5)) if nxt else cues['total']
    if m['cue'] == 'title_sting': en = min(en, st + 7.1)
    src = load(os.path.join(LIB, 'music', m['cue'] + '.wav'))
    src = gain_to(src, -27.0)
    n = int((en - st) * SR)
    x = loop_to(src, n, 0.8) * (m.get('vol') or 1)
    x = fades(x, m.get('fade') or 1.5, (nxt.get('fade') or 1.5) if nxt else 3.0)
    place(music, x, st)

# прибирание музыки под голос (дакинг, плавный)
HOP = SR // 100  # огибающая 100 Гц
nb = N // HOP
env = np.abs(voice[:nb * HOP]).max(1).reshape(nb, HOP).max(1)
env = np.convolve(env, np.ones(5) / 5, 'same')
speech = (env > 10 ** (-45 / 20)).astype(float)
hk = np.hanning(40); sm = np.convolve(speech, hk / hk.sum(), 'same')
d100 = 10 ** (-7 * np.clip(sm * 1.4, 0, 1) / 20)
duck = np.interp(np.arange(N), np.arange(nb) * HOP + HOP / 2, d100)
music *= duck[:, None]

# ---------- эффекты ----------
AMB = {'street_amb': -33, 'rain': -32, 'oven_hum': -36, 'fluor_hum': -40, 'birds': -34}
REP = {'clock_tick': 1.0, 'footstep': 0.5}
fx = np.zeros((N, 2))
for c in cues['sfx']:
    src = load(os.path.join(LIB, 'sfx', c['name'] + '.wav')); v = c.get('vol', 1)
    if c['name'] in AMB:
        en = shot_end(c['at']); n = int((en - c['at']) * SR)
        x = fades(loop_to(gain_to(src, AMB[c['name']]), n, 1.0), 1.2, 1.2) * v
    elif c['name'] in REP:
        en = shot_end(c['at']); x = np.zeros((int((en - c['at']) * SR), 2)); one = gain_to(src, -34) * v; p = 0.0
        while int(p * SR) + len(one) < len(x): place(x, one, p); p += REP[c['name']]
        x = fades(x, 0.5, 0.8)
    else:
        x = gain_to(src, -27.0) * v
        x = fades(x, 0.005, 0.05)
    place(fx, x, c['at'])
fx *= (0.55 + 0.45 * duck)[:, None]  # под голосом эффекты тоже чуть тише

mix = voice + music + fx
# громкость −14 LUFS и мягкий лимитер
mix *= 10 ** ((-14.0 - meter.integrated_loudness(mix)) / 20)
lim = 10 ** (-1.2 / 20)
over = np.abs(mix) > lim * 0.8
mix = np.where(over, np.sign(mix) * (lim * 0.8 + (lim * 0.2) * np.tanh((np.abs(mix) - lim * 0.8) / (lim * 0.2))), mix)
print('LUFS', round(meter.integrated_loudness(mix), 2), 'peak dB', round(20 * np.log10(np.abs(mix).max()), 2))
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR, subtype='PCM_24')
for name, b in (('voice', voice), ('music', music), ('fx', fx)):
    print(name, 'max', round(20 * np.log10(np.abs(b).max() + 1e-9), 1))
