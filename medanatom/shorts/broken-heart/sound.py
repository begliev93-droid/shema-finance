#!/usr/bin/env python3
"""Дыбыс: өте бәсең фортепиано/пэд (өз синтезіміз, Content ID жоқ) + дене ішінің дыбыстары (жүрек, қан, тыныс) + дауыс"""
import json, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
D = os.path.dirname(os.path.abspath(__file__)); O = D + '/../../out/broken-heart'; SR = 48000; T = json.load(open(D + '/timing.json')); N = int(T['duration'] * SR); t = np.arange(N) / SR
L = {l['id']: l for l in T['lines']}; S = lambda i: L[i]['start']; E = lambda i: L[i]['end']; W = lambda i, w: next(x['s'] for x in L[i]['words'] if x['w'].lower().startswith(w)); rng = np.random.default_rng(7)
F = lambda x, a, b, o=2: sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x); LP = lambda x, a, o=2: sosfilt(butter(o, a, fs=SR, output='sos'), x)
en = lambda a, b, i, o: np.clip((t - a) / i, 0, 1) * np.clip((b - t) / o, 0, 1); wh = rng.standard_normal(N); pk = np.cumsum(rng.standard_normal(N)); pk = F(pk - pk.mean(), 25, 900); pk /= pk.std()
body, mus = np.zeros(N), np.zeros((N, 2))
def put(b, at, x, g):
    i = int(at * SR)
    if i < 0 or i >= N: return
    x = x[:N - i]; b[i:i + len(x)] += (x * g if b.ndim == 1 else x[:, None] * g)
# --- жүрек тондары: S1 (ұзын, төмен), S2 (қысқа, сәл жоғары), кеуде қуысының резонансы
# телефон динамигі ~300 Гц-тен төменді шығармайды, сондықтан соққыда обертондар (қанықтыру) мен клапанның жұмсақ «тық» дыбысы (180–800 Гц) бар
def tone(f, d, dn, seed):
    n = int(.30 * SR); q = np.arange(n) / SR; r = np.random.default_rng(seed); e = np.minimum(q / .006, 1) * np.exp(-q / d); ph = 2 * np.pi * (f * q + 2.2 * (1 - np.exp(-q * 30)))
    low = np.sin(ph) + .5 * np.sin(1.62 * ph + 1); sat = np.tanh(3.2 * low * e) ; mid = F(r.standard_normal(n), 170, 520) * np.minimum(q / .005, 1) * np.exp(-q / (d * .62)); hi = F(r.standard_normal(n), 420, 900) * np.minimum(q / .003, 1) * np.exp(-q / (d * .30))
    return LP(.26 * low * e + .46 * sat + dn * (6.5 * mid + 4.2 * hi), 1100)
def lvl(x):
    v = .55
    for a, b, k in ((0, E('p1'), .75), (S('p2') - .3, E('p2') + .3, .85), (W('p3', 'someone'), S('p4'), .8), (S('p6') - .4, E('p6') + .3, 1.0), (S('p7'), E('p7') + 1, .8), (S('p8'), E('p9'), .9), (W('p11', 'clay') - .5, E('p11') + .3, .12), (S('p10') - .2, E('p10'), .45), (S('p13'), E('p15'), .5), (S('p16'), 999, .8)):
        if a <= x < b: v = k
    return v
weak = lambda x: 1 if W('p8', 'tip') < x < W('p16', 'tip') else 0
for i, b in enumerate(T['beats']):
    n = (T['beats'][i + 1] if i + 1 < len(T['beats']) else b + 1) - b; g = .80 * lvl(b) ** .6 * (.92 + .16 * rng.random()); w = weak(b)
    put(body, b, tone(48 - 4 * w, .060 * (1 + .3 * w), .8, i), g * (.50 - .12 * w)); put(body, b + min(.33, n * .40), tone(66 - 5 * w, .040, .85, i + 999), g * (.40 - .10 * w))
    if w: put(body, b + min(.33, n * .40) + .13, tone(36, .05, .5, i + 500), g * .16)   # S3: әлсіреген қарынша
    q = np.arange(int(.5 * SR)) / SR; put(body, b + .03, F(rng.standard_normal(len(q)), 220, 950) * np.sin(np.pi * np.clip(q / .36, 0, 1)) ** 2, g * .028)  # қанның итерілуі
# --- дене ішінің тұрақты шуылы, қан ағысы, тыныс
body += pk * .010; pul = np.zeros(N)
for b in T['beats']: pul += np.where(t >= b, np.exp(-np.clip(t - b, 0, 9) / .22) * np.clip((t - b) / .05, 0, 1), 0) * (np.abs(t - b) < 2)
a, b = S('p5') - .3, W('p5', 'reaches') + .3; body += F(wh, 220, 1300) * en(a, b, .4, .5) * (.12 + .24 * pul); body += pk * en(a, b, .4, .5) * .035
for a in (S('p2') - .2, W('p10', 'they') - .4): body += F(wh, 220, 1000) * en(a, a + 3, 1, 1.2) * .05 * (1 + 2 * pul)
def breath(at, d, g, hi=1500):
    g *= 2.4; hi = max(hi, 1300) 
    global body; x = np.clip((t - at) / d, 0, 1); body += F(wh, 180, hi) * np.sin(np.pi * x) ** 1.5 * g
breath(S('p1') + 3.9, 1.3, .05); breath(E('p3') + .05, 1.0, .06, 700); breath(E('p9') - .1, .75, .09, 1300); breath(S('p17') - 1.0, 1.1, .05); breath(E('p17') + .2, 1.4, .06)
a = W('p4', 'release'); body += F(wh, 500, 2600) * en(a, a + 2.0, .9, 1) * .06 # безден бөліну
def creak(at, g):  # бұлшықеттің созылуы
    n = int(1.3 * SR); q = np.arange(n) / SR; put(body, at, LP(np.tanh(4 * np.sin(2 * np.pi * np.cumsum(82 - 20 * q + 6 * np.sin(q * 31)) / SR)) * (.6 + .4 * np.sin(q * 60)) * np.sin(np.pi * q / 1.3), 800), g * 1.5)
creak(W('p1', 'change'), .10); creak(W('p8', 'balloons') - .2, .14); put(body, W('p1', 'literally'), tone(34, .13, .7, 5), .55)
# су асты (құмыра)
a, b = W('p11', 'clay') - .5, E('p11') + .4; body += LP(pk, 260) * en(a, b, .5, .5) * .035
for k in range(16): q = np.arange(int(.09 * SR)) / SR; put(body, a + .2 + rng.random() * (b - a - .6), np.sin(2 * np.pi * (260 + 500 * rng.random()) * (q + 5 * q * q)) * np.exp(-q * 45), .09)
# телефон дірілі (денеден естілгендей тұйық)
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', D + '/../../../video/public/lib/sfx/phone_vibration_fsc_77849.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout; v = np.frombuffer(r, np.float32); pb = np.sqrt(np.convolve(v ** 2, np.ones(4800) / 4800, 'same')); c = int(np.argmax(pb > pb.max() * .6))
rg = next(x['e'] for x in L['p3']['words'] if x['w'].startswith('rings'))
for a, d in ((W('p3', 'phone') - .42, .62), (rg + .02, W('p3', 'someone') - rg - .06)):   # екі діріл: сөзге дейін және «rings.» пен «Someone» арасындағы үзілісте
    n = int(d * SR); x = v[c:c + n].copy(); x = x / np.sqrt((x ** 2).mean()); q = np.arange(n) / SR; buz = np.tanh(3 * np.sin(2 * np.pi * 165 * q)) * (.75 + .25 * np.sign(np.sin(2 * np.pi * 27 * q)))
    put(body, a, LP(x * .6 + F(buz, 150, 2400) * .9, 3500) * np.clip(q / .02, 0, 1) * np.clip((d - q) / .06, 0, 1), .27)
# --- әуен: жұмсақ фортепиано + пэд
def note(m, d=5.5):
    f = 440 * 2 ** ((m - 69) / 12); q = np.arange(int(d * SR)) / SR; x = sum(a * np.sin(2 * np.pi * f * h * (1 + .0004 * h * h) * q) * np.exp(-q * (.55 + .5 * h) * (f / 260) ** .4) for h, a in ((1, 1), (2, .38), (3, .14), (4, .06)))
    return x * np.minimum(q / .012, 1) * np.clip((d - q) / .5, 0, 1)
sad = [(45, 60, 64, 71), (41, 60, 64, 69), (48, 59, 64, 67), (43, 59, 62, 69)]; warm = [(48, 64, 67, 74), (43, 62, 67, 71), (45, 60, 64, 72), (41, 60, 65, 69)]; bar = 4.6; x0 = .2; k = 0
while x0 < T['duration'] - 1:
    ch = (warm if x0 > S('p16') - 1.5 else sad)[k % 4]; sil = W('p3', 'gone') - .8 < x0 < W('p3', 'gone') + .6
    if not sil:
        for j, m in enumerate(ch): put(mus[:, j % 2], x0 + j * bar / 4 * .5 + .02 * rng.random(), note(m), .075 * (1 if j else 1.1)); put(mus[:, 1 - j % 2], x0 + j * bar / 4 * .5, note(m), .045)
        if k % 2: put(mus[:, 1], x0 + bar * .68, note(ch[3] + 12 if ch[3] < 72 else ch[3]), .03)
    e = np.clip((t - x0 + .8) / 1.8, 0, 1) * np.clip((x0 + bar + 1.0 - t) / 1.8, 0, 1)
    for m in ch: f = 440 * 2 ** ((m - 69) / 12); mus[:, 0] += .0075 * e * np.sin(2 * np.pi * f * .9985 * t + .4 * np.sin(.5 * t)); mus[:, 1] += .0075 * e * np.sin(2 * np.pi * f * 1.0015 * t + .4 * np.sin(.43 * t + 1))
    x0 += bar; k += 1
q = np.arange(int(2.6 * SR)) / SR; mw = np.stack([(lambda ir: fftconvolve(mus[:, c], ir / np.sqrt((ir ** 2).sum()))[:N])(LP(rng.standard_normal(len(q)), 3200) * np.exp(-q * 2.4)) for c in (0, 1)], 1); mus = LP(mus.T, 3000).T * .75 + mw * .5
mus *= np.clip((T['duration'] - t) / 1.2, 0, 1)[:, None]
v, _ = sf.read(D + '/audio/voice.wav'); v = v[:N]; v = np.pad(v, (0, N - len(v))); v = v / np.sqrt((v[np.abs(v) > .02] ** 2).mean()) * .13; ev = np.sqrt(fftconvolve(v ** 2, np.ones(9600) / 9600, 'same').clip(0)); du = 1 - .35 * np.clip(ev / .06, 0, 1)
body *= 1.0; db_ = 1 - .42 * np.clip(ev / .06, 0, 1); x = v[:, None] + body[:, None] * db_[:, None] * .62 + mus * du[:, None] * .62; f = int(.35 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None]; x = np.tanh(x * 1.1) / 1.1
db = lambda y: round(20 * np.log10(np.sqrt((y ** 2).mean()) + 1e-9), 1); print('дауыс', db(v), 'дене', db(body * db_ * .62), 'әуен', db(mus * du[:, None] * .62), 'шың', np.abs(x).max()); sf.write(O + '/mix.wav', x, SR)

# --- телефон динамигінің моделі (300 Гц-тен жоғары): дене дыбыстары дауысқа қарағанда қанша дБ
ph = lambda y: sosfilt(butter(4, 300, 'high', fs=SR, output='sos'), y); w = lambda y: np.sqrt(np.convolve(y ** 2, np.ones(3840) / 3840, 'same')); bv, vv, mv_ = w(ph(body * db_ * .62)), ph(v), w(ph((mus * du[:, None] * .62).mean(1))); ref = np.sqrt((vv[np.abs(v) > .02] ** 2).mean()); D_ = lambda y: round(20 * np.log10(y / ref + 1e-9), 1)
pkb = [bv[int(b * SR):int((b + .25) * SR)].max() for b in T['beats'] if b + .3 < T['duration']]; print('соққы: медиана', D_(np.median(pkb)), 'макс', D_(max(pkb)), '| әуен', D_(np.sqrt((mv_ ** 2).mean())))
for n, a, b in (('діріл', W('p3', 'phone') - .4, W('p3', 'someone')), ('қан', S('p5'), W('p5', 'reaches')), ('құмыра', W('p11', 'clay'), E('p11')), ('тыныс', E('p9') - .1, E('p9') + .6)): print(n, D_(np.sqrt((bv[int(a * SR):int(b * SR)] ** 2).mean())))
