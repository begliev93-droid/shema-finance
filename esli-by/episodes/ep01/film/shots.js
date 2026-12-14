// Серия 1 «Кошелёк с миллионом» — раскадровка в коде.
const E = require('./engine');
const K = require('./kit');
const { PR, M, LOC, skeleton, handTo, toLocal, lookOf, clamp, ss, sm, W, H, titleCard, label, crackLine, split, renderScene, walkAt } = E;
const { headLocal, halfCam, pigeon, stool, chair, sacks, rain, moneySnow, hearts, flourCloud, floured, steam, drops, cctvBlink, ride, pushBike, scooterOn, phoneEar, holdFront, RC } = K;
const at = (x, y, s, svg, f = 1) => `<g transform="translate(${x},${y}) scale(${s * f},${s})">${svg}</g>`;
const mk = (F, t) => F.marks;
const sayT = (F, id) => F.say.find(s => s.id === id);
const after = (F, id, d = 0) => (sayT(F, id)?.en ?? 1e9) + d;
const before = (F, id, d = 0) => (sayT(F, id)?.st ?? 1e9) - d;

const SHOTS = [];
const add = s => SHOTS.push(s);

// ===================== СЦЕНА 1. ХОЛОДНОЕ ОТКРЫТИЕ =====================
const pdnL = { loc: 'pdn', locOpt: { desk: false }, grade: 'r1', fade: 1,
  cast: { abramova: { x: 760, y: 1000, sc: 1.0, f: 1, pose: 'sit', seat: 150, expr: 'tired' }, artyom: { x: 1120, y: 1000, sc: 1.05, f: -1, pose: 'sit', seat: 120, expr: 'sad' },
    natasha: { x: 1520, y: 560, sc: 0.42, f: -1, z: 500, expr: 'fear' } },
  layers: [{ z: 990, svg: LOC.parts.pdnDesk() }],
  act(t, S) { const n = S.cast.natasha; const h = headLocal('natasha'); handTo(lookOf('natasha'), S.poses.natasha, 'near', [h[0] + 10, h[1] + 40], 1, 'flat');
    S.under += at(1400, 1000, 0.95, PR.bikeStorm().svg) + at(1505, 740, 0.4, PR.priceSmall({ t: '' })); S.fx += rain(t, [170, 110, 450, 330], 50) ;
    S.fx += `<rect x="1080" y="560" width="90" height="70" fill="#8fd3ff" opacity="0.0"/>`; },
  cam: [1000, 620, 1.25] };
const bakeL = (o = {}) => ({ loc: 'bakeryShop', locOpt: { counter: false }, grade: 'r2',
  cast: { artyom: { x: 1240, y: 1010, sc: 1.0, f: -1, pose: 'sit', seat: 130, expr: 'sad' }, nikolai: { x: 960, y: 1020, sc: 1.0, f: 1, expr: 'angry' },
    babaValya: o.noValya ? undefined : { x: 600, y: 930, sc: 0.95, f: 1, expr: 'sad', look: 1 } },
  layers: [{ z: 960, svg: LOC.parts.bakeryCounter() }, { z: 1005, svg: at(1250, 1015, 1.1, sacks()) }],
  act(t, S) { S.fx += floured(S.cast.artyom.x, S.cast.artyom.y - 250, 1.0); },
  cam: [1050, 640, 1.2] });
add({ id: 's01_open', minDur: 2, seq: [{ sfx: 'two_clocks', vol: 0.9 }, { wait: 2.8 }, { say: '001' }, { say: '002', par: true }, { em: 'E01', dt: 0.3 }, { sfx: 'low_hit', vol: 0.5, dt: 0.1 }, { wait: 0.6 }, { say: '003', gap: 0.3 }, { mark: 'title' }, { music: 'title_sting', vol: 1 }, { wait: 0.3 }, { say: '004', gap: 0.6 }, { sfx: 'crack_split', dt: -6.8, vol: 0.8 }],
  render(t, F) {
    const fadeIn = ss(2.4, 3.4, t);
    const L_ = { ...pdnL, cam: halfCam(1000, 640, 1.35, 'L') }, R_ = { ...bakeL(), cam: halfCam(1050, 640, 1.3, 'R') };
    // Артём синхронно сглатывает
    let s = split(L_, R_, t, F, 960, { id: 'o', grow: 1, glow: 0.6 });
    const tt = F.marks.title;
    // трещина растёт и экран уходит в титр
    if (t > tt - 0.2) { const k = sm(tt - 0.2, tt + 0.8, t); s += `<rect width="${W}" height="${H}" fill="#0b0a10" opacity="${(0.82 * k).toFixed(2)}"/>`; }
    s += `<rect width="${W}" height="${H}" fill="#000" opacity="${(1 - fadeIn).toFixed(2)}"/>`;
    s += titleCard('ЕСЛИ БЫ ТЫ ПОСТУПИЛ ИНАЧЕ', 'Серия 1 · «Кошелёк с миллионом»', t, tt + 0.3, F.dur - 0.2);
    return s;
  } });
// у Артёма сглатывание: E01 принадлежит artyom, он в обеих половинах — липсинк сработает в обеих

// ===================== СЦЕНА 2. ВИТРИНА =====================
const street = { loc: 'street' };
add({ ...street, id: 's02_walk', seq: [{ music: 'city_groove', vol: 0.8, fade: 1 }, { sfx: 'street_amb', vol: 0.8 }, { sfx: 'birds', vol: 0.6 }, { wait: 4.2 }, { sfx: 'chain_off', dt: -0.3 }, { em: 'E03', dt: 0.4 }, { say: '005', par: true, dt: 0.3 }, { say: '006' }, { say: '007' }, { wait: 0.4 }],
  cast: { artyom: { x: -200, y: 1005, sc: 1.15, f: 1 }, den: { x: -420, y: 1005, sc: 1.15, f: 1 } },
  act(t, S, F) {
    const a = S.cast.artyom, d = S.cast.den;
    const stopT = 4.0;
    const wp = walkAt(lookOf('artyom'), a, t, 0, stopT, -200, 420); if (wp) { S.poses.artyom = wp; }
    const chainT = F.marks.c ?? 4.3;
    if (t > stopT + 0.3) { const k = sm(stopT + 0.3, stopT + 1.0, t) * (1 - sm(after(F, '006', -0.2), after(F, '006', 0.5), t)); S.poses.artyom = M.lerp(S.poses.artyom, M.squat(lookOf('artyom'), 0.75), k); a.f = 1; }
    pushBike(S, 'artyom', PR.bikeKama, t, { dx: 150, w: t > stopT + 0.3 ? 1 - sm(stopT + 0.3, stopT + 0.8, t) : 1, spin: Math.min(t, stopT) * 4, chainOff: t > 4.1 });
    if (t > stopT + 0.6) { const sq = S.poses.artyom; const g = toLocal(a.x + 150 * a.sc, a.y - 60, a); handTo(lookOf('artyom'), sq, 'near', g, sm(stopT + 0.6, stopT + 1.2, t) * (1 - sm(after(F, '006'), after(F, '006', 0.4), t)), 'pinch'); }
    // Дэн на самокате: подъезжает и тормозит подошвой
    const dx = t < stopT + 0.6 ? -420 + (680 + 420 + 120) * M.E.out(ss(0.5, stopT + 0.6, t)) : 680 + 120;
    scooterOn(S, 'den', dx, 1005, 1.0, 1, { push: t < stopT ? t * 5 : undefined });
  },
  cam: { from: [700, 620, 1.0], to: [620, 640, 1.18], t0: 3, t1: 7 } });
add({ ...street, id: 's02_window', seq: [{ say: '008' }, { say: '009' }, { say: '010' }, { sfx: 'phone_ring', vol: 0.8 }, { wait: 1.6 }, { say: '011', as: 'phone' }, { say: '012' }, { say: '013', as: 'phone' }, { say: '014' }, { wait: 0.4 }, { say: '015' }, { say: '016' }, { say: '017' }, { wait: 0.6 }],
  cast: { artyom: { x: 760, y: 1005, sc: 1.15, f: 1, expr: 'happy' }, den: { x: 520, y: 1005, sc: 1.15, f: 1 }, nikolai: { x: 1420, y: 700, sc: 0.42, f: 1, z: 600, hold: 0 } },
  act(t, S, F) {
    const a = S.cast.artyom, d = S.cast.den;
    // Артём прижался к витрине (смотрит на «Шторм»)
    a.look = 0.8;
    S.under += at(a.x - 180 * a.sc, 1005, 1.15 * 0.92, PR.bikeKama({}).svg);
    const r0 = sayT(F, '011').st - 1.4, r1 = after(F, '013', 0.3);
    const ph = sm(r0, r0 + 0.6, t) * (1 - sm(after(F, '014'), after(F, '014', 0.5), t));
    if (ph > 0) phoneEar(S, 'artyom', ph);
    if (t > r0 && t < after(F, '014')) a.expr = 'neutral', a.look = -0.2;
    // Дэн: сначала стоит со самокатом, на 017 катается кругами
    const r = sayT(F, '017');
    if (t < r.st - 0.3) scooterOn(S, 'den', 470, 1005, 1.0, 1, { off: true }), S.poses.den.turn = 0.55;
    else { const u = t - r.st + 0.3; const x = 470 - 260 * Math.sin(u * 0.9); scooterOn(S, 'den', x, 1005, 1.0, Math.cos(u * 0.9) > 0 ? -1 : 1, { push: u * 5 }); }
    if (t > after(F, '017', -2.2) && t < after(F, '017', -0.5)) { const k = sm(after(F, '017', -2.2), after(F, '017', -1.7), t) * (1 - sm(after(F, '017', -1.0), after(F, '017', -0.5), t)); handTo(lookOf('den'), S.poses.den, 'far', [skeleton(lookOf('den')).armTot * 0.55, -300], k, 'pinch'); }
    // Николай на заднем плане спешит из банка к остановке, с клатчем, говорит по телефону
    const n = S.cast.nikolai; const t0 = sayT(F, '015').st - 1.5;
    if (t < t0) n.hidden = true; else { const wp = walkAt(lookOf('nikolai'), n, t, t0, t0 + 9, 1420, 1960); if (wp) S.poses.nikolai = wp; phoneEar(S, 'nikolai', 1); S.props.push({ who: 'nikolai', side: 'far', svg: PR.wallet(), sc: 0.9 }); }
  },
  cam: (t, sh) => { const F = sh; const r = sayT({ say: sh._say }, '011'); const k = sm(r.st - 1.5, r.st, t) * (1 - sm(sayT({ say: sh._say }, '015').st - 0.5, sayT({ say: sh._say }, '015').st + 0.5, t)); return [800 - 40 * k, 620 - 20 * k, 1.15 + 0.25 * k]; } });

// ===================== СЦЕНА 3. ОСТАНОВКА =====================
const stop = { loc: 'busStop' };
add({ ...stop, id: 's03_bus', seq: [{ sfx: 'street_amb', vol: 0.7 }, { music: null, fade: 1.5 }, { wait: 0.6 }, { sfx: 'bus_splash', vol: 0.9 }, { wait: 2.0 }, { em: 'E04' }, { em: 'E05', par: true, dt: 0.1 }, { say: '018', dt: 0.1 }, { wait: 0.3 }],
  cast: { artyom: { x: 860, y: 990, sc: 1.15, f: 1 }, den: { x: 660, y: 990, sc: 1.15, f: 1 } },
  act(t, S, F) {
    const a = S.cast.artyom, d = S.cast.den; const ht = 2.6;
    S.under += at(a.x - 160, 990, 1.0, PR.bikeKama({}).svg) + at(d.x - 120, 990, 1.0, PR.scooter());
    // голубь клюёт у скамейки
    S.under += at(1380, 905, 0.9, pigeon(t > 2.4 ? Math.abs(Math.sin(t * 20)) : 0), 1).replace('translate(1380,905)', `translate(${1380 + Math.max(0, t - 2.4) * 300},${905 - Math.max(0, t - 2.4) * 260})`);
    // брызги
    if (t > 2.4 && t < 3.6) { const u = (t - 2.4) / 1.2; for (let i = 0; i < 26; i++) { const x = 1900 - u * (600 + i * 22), y = 900 - Math.sin(u * Math.PI) * (120 + (i % 6) * 30) + i % 3 * 10; S.fx += `<ellipse cx="${x}" cy="${y}" rx="6" ry="8" fill="#bfe3ff" stroke="#2b2320" stroke-width="1.5" opacity="${1 - u * 0.6}"/>`; } }
    // мальчишки отпрыгивают
    const j = sm(ht, ht + 0.25, t) * (1 - sm(ht + 0.5, ht + 0.9, t));
    a.x -= 70 * sm(ht, ht + 0.4, t); d.x -= 50 * sm(ht, ht + 0.4, t);
    for (const id of ['artyom', 'den']) { const p = S.poses[id]; p.hip[1] -= 40 * j; p.feet.near[1] -= 30 * j; p.feet.far[1] -= 34 * j; p.lean = -10 * j; S.cast[id].expr = t > ht ? 'surprise' : 'neutral'; }
    if (t > sayT(F, '018').st - 0.2) { handTo(lookOf('den'), S.poses.den, 'near', [140, -360], sm(sayT(F, '018').st - 0.2, sayT(F, '018').st + 0.2, t), 'fist'); }
    // тень автобуса проносится
    if (t > 2.0 && t < 3.3) { const u = (t - 2.0) / 1.3; S.fx += `<rect x="${1920 - u * 3400}" y="300" width="1500" height="700" fill="#2a3a6a" opacity="${0.18 * Math.sin(u * Math.PI)}"/>`; }
  },
  cam: (t) => { const sh = t > 2.4 && t < 3.0 ? Math.sin(t * 90) * 6 : 0; return [960 + sh, 620, 1.12]; } });

add({ ...stop, id: 's03_find', seq: [{ wait: 1.6 }, { sfx: 'zipper', dt: 1.2 }, { wait: 1.6 }, { em: 'E06' }, { music: 'tension', vol: 0.55, fade: 3 }, { say: '019' }, { em: 'E07', dt: 0.2 }, { sfx: 'cash_count', par: true, vol: 0.8 }, { say: '020' }, { say: '021', gap: 0.5 }, { say: '022' }, { sfx: 'cash_rustle', vol: 0.3, dt: 0.3 }, { say: '023', gap: 0.4 }],
  cast: { artyom: { x: 860, y: 990, sc: 1.15, f: 1 }, den: { x: 640, y: 990, sc: 1.15, f: 1 } },
  act(t, S, F) {
    const a = S.cast.artyom, d = S.cast.den; const la = lookOf('artyom'), ld = lookOf('den');
    S.under += at(a.x - 220, 990, 1.0, PR.bikeKama({}).svg) + at(d.x - 160, 990, 1.0, PR.scooter());
    // кошелёк под скамейкой в луже
    const pick = 1.6, up = 3.4;
    const wp = walkAt(la, a, t, 0.1, 1.2, 790, 1060); if (wp) S.poses.artyom = wp; else if (t >= 1.2) a.x = 1060;
    const sq = sm(1.2, pick, t) * (1 - sm(up, up + 0.6, t));
    if (sq > 0) S.poses.artyom = M.lerp(S.poses.artyom, M.squat(la, 0.8), sq);
    const wW = [1150, 900];
    let has = t > pick + 0.3;
    if (!has) S.props.push({ svg: PR.wallet({ wet: true }), x: wW[0], y: wW[1], sc: 1.2 });
    else if (t < up + 0.2) handTo(la, S.poses.artyom, 'near', toLocal(wW[0] - 10, wW[1] - (t - pick) * 40, a), 1, 'grip');
    if (t < pick + 0.3) handTo(la, S.poses.artyom, 'near', toLocal(wW[0] - 10, wW[1], a), sm(1.2, pick + 0.2, t), 'open');
    // открытый кошелёк у груди
    const r19 = sayT(F, '019'), r21 = sayT(F, '021'), r23 = sayT(F, '023');
    a.f = t > up ? -1 : 1; d.f = 1;
    if (has && t < r19.st + 0.3) { if (t > up) holdFront(S, 'artyom', t > up + 0.6 ? PR.walletOpen() : PR.wallet({ wet: true }), { both: true, sc: 0.8, w: sm(up, up + 0.5, t) }); else S.props.push({ who: 'artyom', side: 'near', svg: PR.wallet({ wet: true }), sc: 1 }); }
    // Дэн подходит и забирает
    if (t > r19.st - 0.8) { const wp2 = walkAt(ld, d, t, r19.st - 0.8, r19.st + 0.3, 640, 820); if (wp2) S.poses.den = wp2; d.f = 1; }
    if (t > r19.st + 0.3 && t < r21.st + 0.2) { holdFront(S, 'den', PR.walletOpen(), { both: true, sc: 0.8 }); S.poses.den.head.tilt = 12; S.cast.den.lookY = 0.6; }
    if (t > r19.st + 0.3 && t < r21.st) { const p = S.poses.artyom; handTo(la, p, 'near', [60, -200], 0.6, 'open'); }
    // Артём с паспортом; Дэн тайком прячет пачку
    if (t >= r21.st + 0.2) { holdFront(S, 'artyom', PR.passport({ open: true }), { both: true, sc: 0.75, w: sm(r21.st + 0.2, r21.st + 0.8, t) }); S.cast.artyom.lookY = 0.5;
      holdFront(S, 'den', PR.walletOpen(), { sc: 0.8 }); }
    const steal = r23.st + 0.6;
    if (t > steal && t < steal + 1.4) { const k = sm(steal, steal + 0.3, t) * (1 - sm(steal + 0.9, steal + 1.3, t)); handTo(ld, S.poses.den, 'far', [skeleton(ld).armTot * 0.2, -skeleton(ld).hipH * 0.95], 1, 'grip'); if (k > 0.3) S.props.push({ who: 'den', side: 'far', svg: PR.cash({ small: true }), sc: 1 }); S.cast.den.look = -0.6; S.cast.den.expr = 'sly'; }
  },
  cam: (t, sh) => { const r23 = sh._say.find(s => s.id === '023'); const k = r23 ? sm(r23.st - 0.5, r23.st + 0.8, t) : 0; return [980 - 40 * k, 640 - 40 * k, 1.25 + 0.35 * k]; } });

add({ ...stop, id: 's03_persuade', seq: [{ say: '024' }, { say: '025' }, { say: '026' }, { say: '027' }, { say: '028', gap: 0.05 }, { mark: 'freeze' }, { music: null, fade: 0.2 }, { sfx: 'whoosh_down', vol: 0.8 }, { sfx: 'heartbeat', dt: 0.5, vol: 0.9 }, { wait: 1.2 }, { sfx: 'crack_split', vol: 0.8 }, { em: 'E08', dt: 0.3 }, { wait: 0.8 }, { music: 'razvilka_box', vol: 0.9 }, { say: '029', gap: 0.5 }, { say: '030', gap: 0.4 }, { mark: 'fold' }, { sfx: 'whoosh', vol: 0.6 }, { wait: 1.4 }],
  render(t, F) {
    const fz = F.marks.freeze;
    const base = { ...stop, freezeAt: fz, cast: { artyom: { x: 1000, y: 990, sc: 1.15, f: -1, live: true, gestAmt: 0.6 }, den: { x: 800, y: 990, sc: 1.15, f: 1 } },
      act(tt, S) {
        const a = S.cast.artyom, d = S.cast.den;
        S.under += at(780, 990, 1.0, PR.bikeKama({}).svg) + at(600, 990, 1.0, PR.scooter());
        holdFront(S, 'artyom', PR.wallet({ wet: true }), { sc: 0.9, w: 1 });
        if (tt < fz) { const r27 = sayT(F, '027'); if (r27 && tt > r27.st && tt < r27.en + 0.3) { handTo(lookOf('artyom'), S.poses.artyom, 'far', [-120, -420], sm(r27.st, r27.st + 0.3, tt), 'point'); a.look = -1; } }
        if (tt >= fz) { d.vis = 'E'; d.expr = 'sly'; a.look = Math.sin(clamp((tt - fz - 0.5) / 1.5, 0, 1) * 2) * 0.6; S.poses.artyom.head.turn = -0.3 * sm(fz + 0.3, fz + 1.6, tt); a.expr = 'surprise'; }
        // голубь, брызги — висят в воздухе
        const fly = tt < fz ? 0 : 1;
        S.fx += at(1240, 700, 1.0, pigeon(fly ? 1 : Math.abs(Math.sin(tt * 18)), -1));
        if (tt >= fz) S.fx += drops(0, 1250, 880, 14);
        S.fx += cctvBlink(tt, 735, 296);
      }, cam: [960, 620, 1.18] };
    const crackT = fz + 1.8, foldT = F.marks.fold;
    let s;
    if (t < crackT) s = renderScene(base, t, F);
    else {
      const L_ = { ...base, grade: 'r1', fade: 1 }, R_ = { ...base, grade: 'r2' };
      const bx = t < foldT ? 960 : 960 + 960 * sm(foldT, foldT + 1.2, t);
      s = split(L_, R_, t, F, bx, { id: 'f', grow: ss(crackT, crackT + 1.2, t) });
      if (t < foldT + 0.3) s += label('ОСТАВИЛ', 480, 150, RC.r1, t, crackT + 1.0, foldT + 0.2) + label('ВЕРНУЛ', 1440, 150, RC.r2, t, crackT + 1.0, foldT + 0.2);
    }
    if (t >= fz) s += `<rect width="${W}" height="${H}" fill="#e8f1ff" opacity="${(0.25 * (1 - ss(fz, fz + 0.4, t))).toFixed(2)}"/>` + E.vignette(0.55 * sm(fz, fz + 1, t));
    return s;
  } });

// ===================== СЦЕНА 4. Р1 — ГАРАЖИ =====================
const gar = { loc: 'garages', grade: 'r1', fade: 1 };
add({ ...gar, id: 's04_vadik', seq: [{ music: 'r1_cold', vol: 0.55, fade: 1.5 }, { wait: 0.6 }, { say: '031' }, { say: '032' }, { say: '033' }, { say: '034' }, { say: '035' }, { say: '036' }, { say: '037' }, { say: '038', gap: 0.5 }, { mark: 'pay' }, { sfx: 'cash_rustle', vol: 0.9, dt: 0.6 }, { wait: 1.6 }, { say: '039', gap: 0.3 }],
  cast: { vadik: { x: 1320, y: 1000, sc: 1.0, f: -1, expr: 'tired' }, den: { x: 820, y: 1000, sc: 1.1, f: 1 }, artyom: { x: 640, y: 1000, sc: 1.1, f: 1, expr: 'fear' } },
  act(t, S, F) {
    const v = S.cast.vadik; S.under += at(1080, 1000, 1.0, PR.bikeStorm().svg);
    // Дэн обходит велосипед на 032
    const r32 = sayT(F, '032'); const wp = walkAt(lookOf('den'), S.cast.den, t, r32.st - 1.2, r32.st, 820, 900); if (wp) S.poses.den = wp; if (t >= r32.st) S.cast.den.x = 900;
    if (t > r32.st && t < r32.en + 1.5) handTo(lookOf('den'), S.poses.den, 'far', [150, -170], sm(r32.st, r32.st + 0.3, t) * (1 - sm(r32.en + 1, r32.en + 1.5, t)), 'point');
    const pay = F.marks.pay;
    // Артём протягивает пачку, Вадик проверяет фонариком
    if (t > pay - 0.4) {
      const a = S.cast.artyom; const k = sm(pay - 0.4, pay + 0.4, t) * (1 - sm(pay + 1.2, pay + 1.5, t));
      const meet = [1060, 760];
      handTo(lookOf('artyom'), S.poses.artyom, 'near', toLocal(meet[0], meet[1], a), k, 'grip');
      if (t < pay + 1.3) S.props.push({ who: 'artyom', side: 'near', svg: PR.cash(), sc: 0.8, follow: false, dx: -10, dy: -10 });
      // дрожит рука
      if (k > 0.5) S.poses.artyom.hands.near.p[1] += Math.sin(t * 40) * 2;
      a.x += 0; S.cast.artyom.x = 640 + 200 * sm(pay - 1.4, pay - 0.4, t);
      const wpA = walkAt(lookOf('artyom'), { ...a, x: 640 }, t, pay - 1.4, pay - 0.4, 640, 840); if (wpA && t < pay - 0.4) { S.poses.artyom = wpA; }
    }
    if (t > pay + 1.0) {
      holdFront(S, 'vadik', PR.cash(), { sc: 0.8, fwd: 0.35 });
      handTo(lookOf('vadik'), S.poses.vadik, 'far', [120, -420], sm(pay + 1.2, pay + 1.6, t), 'grip'); S.props.push({ who: 'vadik', side: 'far', svg: PR.phone({ screen: '#fff8c0' }), sc: 0.9, rot: 0 });
      if (t > pay + 1.6 && t < pay + 3.6) S.fx += `<path d="M${v.x - 120},${v.y - 430} L${v.x - 280},${v.y - 300} L${v.x - 200},${v.y - 260} Z" fill="#fff8c0" opacity="0.35"/>`;
    }
  },
  cam: { from: [980, 620, 1.05], to: [960, 600, 1.18] } });
add({ ...gar, id: 's04_ride', seq: [{ sfx: 'bike_roll', vol: 0.8 }, { wait: 0.4 }, { em: 'E09' }, { say: '040' }, { say: '041' }, { em: 'E10', dt: 0.2 }, { say: '042', gap: 0.2 }, { say: '043' }, { wait: 0.6 }],
  cast: { artyom: { x: 300, y: 1000, sc: 1.1, f: 1, exprLock: 'joy' }, den: { x: 1180, y: 1000, sc: 1.1, f: -1 }, vadik: { x: 1550, y: 1000, sc: 1.0, f: -1, expr: 'tired' } },
  act(t, S, F) {
    // Артём наматывает круг на «Шторме»
    const D = F.dur; const u = t / D; const x = 260 + 1000 * Math.sin(u * Math.PI * 1.15);
    const f = Math.cos(u * Math.PI * 1.15) >= 0 ? 1 : -1;
    ride(S, 'artyom', PR.bikeStorm, x, 1000, 1.0, f, t, {});
    S.cast.artyom.exprLock = t < after(F, '041') ? 'joy' : 'happy';
    // неоновые полосы
    S.fx += `<g opacity="0.5"><path d="M${x - 220 * f},${860} l${-180 * f},0" stroke="#ff4fd8" stroke-width="4"/><path d="M${x - 240 * f},${900} l${-140 * f},0" stroke="#6fd8ff" stroke-width="4"/></g>`;
    // Дэн с золотой картой
    const r42 = sayT(F, '042');
    if (t > r42.st - 1.2) holdFront(S, 'den', PR.card({}), { sc: 1.0, fwd: 0.45, w: sm(r42.st - 1.2, r42.st - 0.6, t) });
    if (sayT(F, '043') && t > sayT(F, '043').st) S.cast.den.expr = 'sly';
  },
  cam: { from: [760, 640, 1.0], to: [860, 620, 1.08] } });
add({ loc: 'shop24', grade: 'r1', fade: 1, id: 's04_shop', seq: [{ wait: 1.0 }, { sfx: 'terminal_ok', vol: 0.9 }, { wait: 1.8 }],
  cast: { den: { x: 1300, y: 1060, sc: 1.15, f: 1, expr: 'sly', z: 1060 } },
  act(t, S) { const d = S.cast.den; handTo(lookOf('den'), S.poses.den, 'near', toLocal(1420, 690, d), sm(0.3, 0.9, t), 'grip'); S.props.push({ who: 'den', side: 'near', svg: PR.card({}), sc: 0.9, follow: false });
    holdFront(S, 'den', null, {}); S.fx += cctvBlink(t, 1790, 150) + (t > 1.0 && t < 1.7 ? `<text x="1420" y="600" text-anchor="middle" font-family="Nunito,Arial" font-weight="900" font-size="34" fill="#1fbf6a" stroke="#fff" stroke-width="6" paint-order="stroke">ОДОБРЕНО</text>` : ''); },
  cam: { from: [1440, 560, 1.45], to: [1560, 430, 1.9], t0: 1.6 } });

// ===================== СЦЕНА 5. Р1 — УЖИН =====================
add({ loc: 'hall', grade: 'r1', fade: 1, id: 's05_hall', seq: [{ sfx: 'clock_tick', vol: 0.5 }, { wait: 2.2 }],
  act(t, S) { S.under += at(1100, 950, 1.0, PR.bikeStorm().svg); }, cam: { from: [1100, 700, 1.1], to: [1100, 720, 1.25] } });
const kit = { loc: 'kitchen', locOpt: { table: false }, grade: 'r1', fade: 1 };
const family = () => ({ igor: { x: 620, y: 975, sc: 0.92, f: 1, pose: 'sit', seat: 215, z: 700 }, sonya: { x: 790, y: 975, sc: 0.95, f: 1, pose: 'sit', seat: 250, z: 701 },
  artyom: { x: 990, y: 975, sc: 0.95, f: -1, pose: 'sit', seat: 230, z: 702 }, natasha: { x: 1190, y: 975, sc: 0.9, f: -1, pose: 'sit', seat: 220, z: 703 } });
const tableL = [{ z: 800, svg: LOC.parts.kitchenTable() }];
add({ ...kit, id: 's05_dinner', layers: tableL, seq: [{ say: '044' }, { say: '045' }, { say: '046' }, { say: '047', gap: 0.6 }, { say: '048' }, { sfx: 'fork_drop', vol: 0.7 }, { wait: 0.4 }, { say: '049' }, { say: '050' }, { say: '051' }, { say: '052' }, { say: '053' }, { say: '054' }, { say: '055', gap: 0.5 }],
  cast: family(),
  act(t, S, F) {
    const r44 = sayT(F, '044'); if (t < r44.en + 0.4) { S.cast.igor.look = -1; S.poses.igor.head.turn = -0.4; }
    const r48 = sayT(F, '048'); if (t > r48.st) S.poses.sonya.feet.near[0] += Math.sin(t * 8) * 10; // болтает ногами
    if (t > r48.en - 0.2 && t < r48.en + 1.5) S.cast.artyom.expr = 'fear';
    for (const id of ['igor', 'artyom', 'natasha']) { const lk = lookOf(id), c = S.cast[id]; handTo(lk, S.poses[id], 'far', toLocal(c.x + 90 * c.f * c.sc, 705, c), 1, 'grip'); }
    S.cast.natasha.look = -0.6;
  },
  cam: { from: [900, 560, 1.05], to: [920, 560, 1.12] } });
add({ ...kit, id: 's05_bonus', layers: tableL, seq: [{ em: 'E11' }, { say: '056', gap: 0.4 }, { mark: 'freeze' }, { em: 'E12', dt: 0.6 }, { say: '057' }, { say: '058' }, { say: '059' }, { say: '060' }, { em: 'E14' }, { wait: 0.8 }],
  cast: family(),
  act(t, S, F) {
    const r56 = sayT(F, '056'), fz = F.marks.freeze;
    const ig = S.cast.igor; handTo(lookOf('igor'), S.poses.igor, 'far', [-40, -230], sm(0.1, 0.5, t) * (1 - sm(1.6, 2.0, t)), 'flat'); if (t < 2) ig.expr = 'pain';
    if (t > r56.st) S.cast.igor.exprLock = 'happy';
    if (t > fz - 1) S.cast.artyom.exprLock = t < after(F, '060') ? 'fear' : 'guilt';
    // Игорь треплет по голове
    const e14 = sayT(F, 'E14'); if (e14 && t > e14.st - 0.2) { const h = headLocal('artyom'); const a = S.cast.artyom; const hw = [a.x - h[0] * a.sc, a.y + (h[1] - 40) * a.sc]; handTo(lookOf('igor'), S.poses.igor, 'near', toLocal(hw[0], hw[1] + Math.sin(t * 12) * 6, ig), sm(e14.st - 0.2, e14.st + 0.3, t), 'flat'); S.poses.igor.lean = 14; }
    for (const id of ['artyom', 'natasha']) { const lk = lookOf(id), c = S.cast[id]; handTo(lk, S.poses[id], 'far', toLocal(c.x + 90 * c.f * c.sc, 705, c), 1, 'grip'); }
  },
  cam: (t, sh) => { const fz = sh._marks.freeze; const k = sm(fz - 0.6, fz + 2.5, t); return [920 + 70 * k, 560 - 60 * k, 1.1 + 0.6 * k]; },
  post(t, F) { const fz = F.marks.freeze; return `<rect width="${W}" height="${H}" fill="#203060" opacity="${(0.16 * sm(fz - 0.5, fz + 2, t)).toFixed(2)}"/>`; } });
add({ loc: 'roomNight', id: 's05_night', seq: [{ wait: 2.4 }, { sfx: 'bike_roll', vol: 0.25 }, { wait: 1.0 }, { sfx: 'bell_bike', vol: 0.9 }, { em: 'E13', dt: 0.15 }, { music: 'razvilka_box_cold', vol: 0.7, dt: 0.4 }, { wait: 3.5 }],
  cast: { artyom: { x: 800, y: 628, sc: 0.85, f: -1, rot: -88, rx: 800, ry: 628, eyesClosed: false, z: 700 } },
  act(t, S, F) {
    const a = S.cast.artyom; const e = sayT(F, 'E13');
    const up = e ? sm(e.st, e.st + 0.35, t) : 0;
    if (up < 0.5) { a.rot = -88 * (1 - up * 2 * 0.4); }
    else { a.rot = 0; a.x = 700; a.y = 960; a.f = 1; S.poses.artyom = M.idle(lookOf('artyom'), t, 3, M.sit(lookOf('artyom'), 320)); }
    a.expr = up > 0 ? 'fear' : 'sad'; a.look = up > 0 ? 1 : 0.5; a.lookY = up > 0 ? 0 : -0.7;
    // одеяло поверх
    if (up < 0.5) S.fx += `<path d="M300,620 Q520,596 840,640 L840,700 L300,700 Z" fill="#6a7ab0" stroke="#2b2320" stroke-width="3.2"/>`;
    // фары по потолку
    if (t > 1.6 && t < 3.6) { const u = (t - 1.6) / 2; S.fx += `<path d="M${200 + u * 1400},0 l220,0 l-120,1080 l-220,0 Z" fill="#fff6c8" opacity="${0.12 * Math.sin(u * Math.PI)}"/>`; }
  }, cam: { from: [700, 560, 1.05], to: [520, 600, 1.35] } });

// ===================== СЦЕНА 6. Р1 — ДВОР =====================
const yard = { loc: 'yard', grade: 'r1', fade: 2 };
add({ ...yard, id: 's06_major', seq: [{ music: 'r1_cold', vol: 0.5, fade: 1 }, { sfx: 'bike_roll', vol: 0.7 }, { wait: 2.2 }, { say: '061' }, { say: '062' }, { em: 'E15', par: false }, { say: '063' }, { say: '064', dt: 0.8 }, { say: '065', gap: 0.4 }, { mark: 'liza' }, { em: 'E16' }, { wait: 1.6 }],
  cast: { artyom: { x: -200, y: 1000, sc: 1.1, f: 1, exprLock: 'happy' }, den: { x: 620, y: 1000, sc: 1.1, f: 1 }, boy: { x: 430, y: 1000, sc: 1.05, f: 1, expr: 'surprise' }, liza: { x: 2100, y: 1000, sc: 1.1, f: -1, expr: 'happy' } },
  act(t, S, F) {
    const stopT = 2.2; const x = t < stopT ? -200 + 1200 * M.E.out(ss(0, stopT, t)) : 1000;
    const r64 = sayT(F, '064'); const liza = F.marks.liza;
    if (t < liza) ride(S, 'artyom', PR.bikeStorm, x, 1000, 1.0, 1, t < stopT ? t : stopT, { moving: t < stopT });
    else { const a = S.cast.artyom; a.x = 1000; a.exprLock = 'love'; S.cast.artyom.look = 1; }
    holdFront(S, 'den', PR.phone({ rec: true }), { sc: 1.0, fwd: 0.5, down: 0.6 }); S.cast.den.expr = 'joy';
    // Лиза подходит
    const lw = walkAt(lookOf('liza'), S.cast.liza, t, r64.st - 2.0, r64.st - 0.1, 1900, 1240); if (lw) S.poses.liza = lw;
    if (t >= r64.st - 0.1 && t < liza) { const h = headLocal('liza'); handTo(lookOf('liza'), S.poses.liza, 'near', [h[0] + 30, h[1]], sm(r64.st, r64.st + 0.4, t) * (1 - sm(r64.st + 1.2, r64.st + 1.6, t)), 'flat'); }
    S.fx += hearts(t, sayT(F, '065').st - 0.6, 1060, 420);
    if (t >= liza) { ride(S, 'liza', PR.bikeStorm, 1240 + (t - liza) * 520, 1000, 1.0, 1, t, {}); S.cast.liza.exprLock = 'joy'; }
    S.cast.boy.look = 1;
  },
  cam: { from: [860, 620, 1.0], to: [960, 600, 1.06] } });
add({ ...yard, id: 's06_nikolai', seq: [{ wait: 0.5 }, { say: '066', vol: 0.7 }, { say: '067' }, { say: '068' }, { say: '069' }, { say: '070' }, { sfx: 'bike_roll', vol: 0.5, dt: 0.2 }, { say: '071', dt: 0.8 }, { say: '072' }, { em: 'E17', dt: 0.2 }, { wait: 0.6 }, { mark: 'out' }, { sfx: 'whoosh', vol: 0.6 }, { wait: 1.0 }],
  cast: { artyom: { x: 880, y: 1000, sc: 1.1, f: 1, expr: 'neutral' }, den: { x: 660, y: 1000, sc: 1.1, f: 1 }, nikolai: { x: 1430, y: 790, sc: 0.42, f: -1, z: 600, expr: 'fear' }, liza: { x: 2100, y: 1000, sc: 1.1, f: -1 } },
  act(t, S, F) {
    const n = S.cast.nikolai; n.x = 1430 + 90 * Math.sin(t * 0.7); n.f = Math.cos(t * 0.7) > 0 ? 1 : -1; S.poses.nikolai = M.gait(lookOf('nikolai'), t * 0.9).pose; phoneEar(S, 'nikolai', 1);
    const r66 = sayT(F, '066'); if (t > r66.st && t < r66.en) { S.poses.nikolai.hands.far = { rel: [60, -40], shape: 'open' }; }
    S.cast.artyom.look = 1; S.cast.artyom.expr = t > r66.st + 2 ? 'fear' : 'neutral';
    holdFront(S, 'den', PR.phone({ rec: false }), { sc: 1.0, fwd: 0.4, down: 0.7 });
    if (t > sayT(F, '070').st) S.cast.den.lookY = 0.5;
    // Лиза возвращает велосипед
    const r71 = sayT(F, '071'); const lx = t < r71.st ? 2100 - 900 * sm(r71.st - 1.6, r71.st, t) : 1200;
    if (t > r71.st - 1.6) { ride(S, 'liza', PR.bikeStorm, lx, 1000, 1.0, -1, t, { moving: t < r71.st }); S.cast.liza.exprLock = 'joy'; }
    else S.cast.liza.hidden = true;
  },
  cam: (t, sh) => { const r66 = sh._say.find(s => s.id === '066'); const r67 = sh._say.find(s => s.id === '067'); const k = sm(r66.st - 0.5, r66.st + 1.5, t) * (1 - sm(r67.st - 0.3, r67.st + 0.8, t)); return [960 + 450 * k, 620 + 60 * k, 1.05 + 0.9 * k]; },
  post(t, F) { const o = F.marks.out; if (t < o) return ''; const k = sm(o, o + 1.0, t); return `<rect x="0" y="0" width="${W * k}" height="${H}" fill="#000" opacity="0.0"/>`; } });

module.exports = { SHOTS, add, at, sayT, after, before };
