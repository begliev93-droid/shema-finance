#!/usr/bin/env python3
"""Құрсақтағы сәби мен итшабақ: SDF (жұмсақ қосынды) → marching cubes → models/hiccup.{bin,json}. Өз моделіміз.
Сәби: +z алға (беті), +y жоғары, бүгілген қалып. Итшабақ: -z басы емес, +z басы (алға), +y жоғары."""
import json, os, numpy as np
from skimage.measure import marching_cubes
from scipy import ndimage as nd
R = os.path.dirname(os.path.abspath(__file__)) + '/..'
def grid(lo, hi, h): ax = [np.arange(a, b, h, dtype=np.float32) for a, b in zip(lo, hi)]; return np.meshgrid(*ax, indexing='ij')
def ell(P, c, r, rx=0):
    x, y, z = P[0] - c[0], P[1] - c[1], P[2] - c[2]
    if rx: s, k = np.sin(rx), np.cos(rx); y, z = y * k + z * s, -y * s + z * k
    q = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2); g = np.sqrt((x / r[0] ** 2) ** 2 + (y / r[1] ** 2) ** 2 + (z / r[2] ** 2) ** 2) + 1e-6; return q * (q - 1) / g
def cap(P, a, b, r0, r1):
    a, b = np.array(a, np.float32), np.array(b, np.float32); d = b - a; t = np.clip(((P[0] - a[0]) * d[0] + (P[1] - a[1]) * d[1] + (P[2] - a[2]) * d[2]) / (d @ d), 0, 1)
    return np.sqrt(sum((P[i] - a[i] - t * d[i]) ** 2 for i in range(3))) - (r0 + (r1 - r0) * t)
def su(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def sub(a, b, k): h = np.clip(.5 - .5 * (a + b) / k, 0, 1); return a * (1 - h) - b * h + k * h * (1 - h)
out = {}
def mesh(n, f, lo, h, st=1):
    P, I, N, _ = marching_cubes(nd.gaussian_filter(f, .7), 0, step_size=st); out[n] = (P * h + np.array(lo), -N, I); print(n, len(P))
# --- сәби (бірлік: бас радиусы ≈ 0.5)
h = .0095; lo, hi = (-.62, -1.50, -.62), (.62, .74, .76); P = grid(lo, hi, h)
def loc(f, fn, c, r, k, op):   # тек жергілікті қорапта есептеу (жылдам)
    i = [slice(max(0, int((c[a] - r - lo[a]) / h)), max(1, int((c[a] + r - lo[a]) / h) + 1)) for a in range(3)]; i = tuple(i); f[i] = op(f[i], fn([q[i] for q in P]), k); return f
f = ell(P, (0, .22, -.02), (.40, .43, .49)); f = su(f, ell(P, (0, .06, .24), (.30, .28, .25)), .12)          # ми сауыт, бет
A = lambda c, r, k, rx=0: loc(f, lambda q: ell(q, c, r, rx), c, max(r) + 2 * k + .03, k, su)
B = lambda c, r, k: loc(f, lambda q: ell(q, c, r), c, max(r) + 2 * k + .03, k, sub)
C = lambda a, b, r0, r1, k, op=su: loc(f, lambda q: cap(q, a, b, r0, r1), [(x + y) / 2 for x, y in zip(a, b)], max(abs(x - y) for x, y in zip(a, b)) / 2 + max(r0, r1) + 2 * k + .03, k, op)
for s in (-1, 1): A((s * .155, -.045, .33), (.125, .115, .115), .07)                                        # ұрт
A((0, -.175, .355), (.085, .062, .075), .05)                                                                 # иек
for s in (-1, 1): B((s * .145, .085, .505), (.085, .042, .040), .05); A((s * .148, .070, .418), (.068, .050, .052), .018)   # көз ұясы, қабақ
C((0, .085, .462), (0, .010, .508), .020, .032, .030); A((0, -.008, .515), (.040, .036, .036), .018)         # мұрын
for s in (-1, 1): A((s * .036, -.014, .492), (.022, .021, .026), .012); B((s * .017, -.042, .520), (.009, .010, .013), .006)
f = su(f, cap(P, (0, -.10, -.08), (0, -.32, -.16), .17, .19), .10)                                             # мойын
f = su(f, ell(P, (0, -.55, -.22), (.30, .36, .27), .15), .12); f = su(f, ell(P, (0, -.92, -.18), (.29, .32, .29), -.35), .14); f = su(f, ell(P, (0, -1.17, -.10), (.27, .20, .27)), .10)   # арқа, іш, бөксе
lipz = .478
for s in (-1, 1):
    C((0, -.082, lipz), (s * .055, -.098, lipz - .022), .017, .008, .010); C((0, -.120, lipz - .004), (s * .048, -.108, lipz - .022), .019, .008, .010)   # ерін
for s in (-1, 1): C((0, -.101, lipz + .022), (s * .062, -.103, lipz - .008), .006, .005, .006, sub)
for s in (-1, 1):
    L = [(.088, .062, .462), (.120, .046, .476), (.155, .042, .474), (.190, .049, .460), (.214, .062, .440)]
    for u, v in zip(L, L[1:]): C((s * u[0], *u[1:]), (s * v[0], *v[1:]), .0062, .0062, .005, sub)            # жұмулы кірпік сызығы
    c = (s * .392, .06, -.03); A(c, (.040, .105, .072), .022); B((s * .432, .068, -.012), (.022, .064, .040), .014); A((s * .415, .035, .018), (.018, .026, .018), .010)   # құлақ
    f = su(f, cap(P, (s * .27, -.40, -.18), (s * .37, -.72, .02), .105, .088), .06); f = su(f, cap(P, (s * .37, -.72, .02), (s * .19, -.47, .36), .088, .058), .025)   # иық, білек
    hx, hy, hz = s * .165, -.415, .405; A((hx, hy, hz), (.070, .066, .062), .03)                                 # алақан
    for q in range(4):
        x = hx + s * (.052 - .034 * q); r = .021 - .001 * abs(q - 1.4); K = [(x, hy + .050, hz + .018), (x, hy + .046, hz + .070), (x, hy + .002, hz + .088), (x, hy - .022, hz + .060)]
        for u, v in zip(K, K[1:]): C(u, v, r, r, .004)
    C((hx - s * .062, hy - .025, hz + .010), (hx - s * .068, hy + .014, hz + .050), .024, .021, .010); C((hx - s * .068, hy + .014, hz + .050), (hx - s * .040, hy + .022, hz + .100), .021, .018, .004)   # бас бармақ сыртынан жатыр
    kn = (s * .22, -.78, .43) if s > 0 else (s * .23, -.84, .40)
    f = su(f, cap(P, (s * .17, -1.13, -.02), kn, .150, .112), .06); an = (s * .13, -1.24, .40) if s > 0 else (s * .07, -1.30, .30); f = su(f, cap(P, kn, an, .100, .060), .035)   # сан, балтыр
    A((an[0], an[1] - .030, an[2] - .045), (.050, .050, .055), .03); C((an[0], an[1] - .03, an[2]), (an[0], an[1] - .062, an[2] + .13), .056, .046, .03); C((an[0] - s * .025, an[1] - .066, an[2] + .15), (an[0] + s * .03, an[1] - .066, an[2] + .14), .036, .032, .03)
    for q in range(5): r = .030 - .0034 * q if q else .031; A((an[0] - s * .050 + s * .029 * q, an[1] - .060, an[2] + .200 - .011 * q), (r * .62, r * .7, r), .004)
mesh('fetus', f, lo, h)
# --- итшабақ: дене, құйрық бұлшықеті, жүзбеқанат бөлек
h = .02; lo, hi = (-.62, -.75, -3.3), (.62, .85, 1.25); P = grid(lo, hi, h)
b = ell(P, (0, 0, .12), (.50, .50, .80)); b = su(b, ell(P, (0, -.02, .72), (.34, .32, .34)), .20); b = su(b, ell(P, (0, -.10, -.25), (.42, .42, .50)), .15)
for s in (-1, 1): b = su(b, ell(P, (s * .31, .20, .62), (.105, .115, .115)), .05)
b = sub(b, ell(P, (0, -.055, 1.09), (.15, .038, .10)), .03); b = su(b, cap(P, (0, .10, -.45), (0, .08, -3.05), .20, .025), .14); mesh('tad', b, lo, h)
fz = P[2]; top = np.interp(fz.ravel(), [-3.2, -2.9, -2.2, -1.3, -.6, -.2], [.085, .15, .44, .60, .50, .30]).reshape(fz.shape); bot = np.interp(fz.ravel(), [-3.2, -2.9, -2.2, -1.3, -.75, -.5], [.075, .0, -.27, -.44, -.36, -.10]).reshape(fz.shape)
w = np.maximum.reduce([P[1] - top, bot - P[1], np.abs(P[0]) - .022, fz + .25, -3.18 - fz]); mesh('fin', w, lo, h)
# --- ежелгі ата-баба: етжүзбеқанат пен алғашқы төртаяқ арасындағы жануар (жалпыланған реконструкция)
h = .024; lo, hi = (-1.05, -.75, -3.3), (1.05, .75, 1.75); P = grid(lo, hi, h)
b = ell(P, (0, 0, -.35), (.46, .36, 1.35)); b = su(b, ell(P, (0, .04, .85), (.42, .23, .55)), .20); b = su(b, ell(P, (0, .0, 1.22), (.30, .15, .34)), .15)
for s in (-1, 1): b = su(b, ell(P, (s * .17, .25, .86), (.095, .085, .11)), .05)
b = sub(b, cap(P, (-.30, -.035, 1.30), (.30, -.035, 1.30), .016, .016), .02); b = sub(b, ell(P, (0, -.03, 1.62), (.30, .022, .30)), .02)
for s in (-1, 1): b = sub(b, cap(P, (s * .43, .17, .42), (s * .44, -.20, .36), .018, .022), .05); b = sub(b, ell(P, (s * .09, .10, 1.50), (.022, .02, .03)), .02)
b = su(b, cap(P, (0, .03, -1.3), (0, .06, -3.0), .27, .03), .15)
for s in (-1, 1):
    for z, k in ((.25, 1.), (-1.15, .78)):
        b = su(b, cap(P, (s * .34, -.16, z), (s * (.34 + .34 * k), -.36, z - .10), .125 * k, .085 * k), .07)
        b = su(b, ell(P, (s * (.34 + .47 * k), -.41, z - .20), (.20 * k, .035, .27 * k), 0), .06)
fz = P[2]; top = np.interp(fz.ravel(), [-3.2, -2.9, -2.3, -1.6, -1.1], [.12, .36, .50, .34, .10]).reshape(fz.shape); bot = np.interp(fz.ravel(), [-3.2, -2.9, -2.3, -1.7, -1.3], [.0, -.26, -.38, -.26, .0]).reshape(fz.shape)
b = su(b, np.maximum.reduce([P[1] - top, bot - P[1], np.abs(P[0]) - .026, fz + 1.2, -3.18 - fz]), .05); mesh('anc', b, lo, h)
H_, buf = {}, b''
for k, (p, n, i) in out.items(): H_[k] = dict(p=len(buf), v=len(p), n=len(buf) + p.size * 4, i=len(buf) + p.size * 8, c=int(i.size)); buf += p.astype('<f4').tobytes() + n.astype('<f4').tobytes() + i.astype('<u4').tobytes()
open(R + '/models/hiccup.bin', 'wb').write(buf); json.dump(H_, open(R + '/models/hiccup.json', 'w')); print(len(buf) / 1e6, 'MB')
