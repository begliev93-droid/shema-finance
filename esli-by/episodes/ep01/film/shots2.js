// Серия 1 — сцены 7…13, эпилог, сцена после титров.
const E = require('./engine');
const K = require('./kit');
const { PR, M, LOC, skeleton, handTo, toLocal, lookOf, clamp, ss, sm, W, H, titleCard, label, split, renderScene, walkAt, vignette } = E;
const { headLocal, pigeon, stool, sacks, rain, moneySnow, flourCloud, floured, steam, drops, cctvBlink, ride, pushBike, scooterOn, phoneEar, holdFront, RC } = K;
const at = (x, y, s, svg, f = 1) => `<g transform="translate(${x},${y}) scale(${s * f},${s})">${svg}</g>`;
const sayT = (F, id) => F.say.find(s => s.id === id) || { st: 1e9, en: 1e9 };
const after = (F, id, d = 0) => sayT(F, id).en + d;
const SV = sh => ({ say: sh._say });
const pulse = (t, a, b, r = 0.3) => sm(a, a + r, t) * (1 - sm(b - r, b, t)); // 0→1→0 на [a,b]
const SHOTS2 = []; const add = s => SHOTS2.push(s);
const look = (S, id, v, vy) => { if (S.cast[id]) { S.cast[id].look = v; if (vy !== undefined) S.cast[id].lookY = vy; } };
const squatTo = (S, id, k, d = 0.7) => { if (k > 0) S.poses[id] = M.lerp(S.poses[id], M.squat(lookOf(id), d), k); };
const sitOn = (S, id, seat, t) => { S.poses[id] = M.idle(lookOf(id), t, 2, M.sit(lookOf(id), seat)); };

// ===================== СЦЕНА 7. Р2 — ОСТАНОВКА, ТЁПЛАЯ =====================
const stop2 = { loc: 'busStop', grade: 'r2' };
add({ ...stop2, id: 's07_argue', seq: [{ music: 'r2_warm', vol: 0.7, fade: 2 }, { sfx: 'pigeon_wings', vol: 0.6 }, { sfx: 'zipper', vol: 0.6, dt: 0.6 }, { wait: 1.4 }, { say: '073' }, { say: '074' }, { say: '075' }, { say: '076' }, { say: '077' }, { say: '078' }, { say: '079' }, { say: '080' }, { say: '081' }, { say: '082' }, { mark: 'go' }, { sfx: 'bike_roll', vol: 0.4 }, { wait: 1.6 }],
  cast: { artyom: { x: 1000, y: 990, sc: 1.15, f: -1 }, den: { x: 800, y: 990, sc: 1.15, f: 1 } },
  act(t, S, F) {
    const a = S.cast.artyom, d = S.cast.den;
    S.under += at(780, 990, 1.0, PR.bikeKama({}).svg);
    // голубь взлетает и улетает
    if (t < 2.5) S.fx += at(1240 + t * 380, 700 - t * 260, 1.0, pigeon(Math.abs(Math.sin(t * 18)), 1));
    holdFront(S, 'artyom', PR.wallet({ wet: true }), { both: t < 1.6, sc: 0.9 });
    const r76 = sayT(F, '076'); if (t > r76.st && t < r76.en) { d.expr = 'joy'; handTo(lookOf('den'), S.poses.den, 'far', [140, -380], pulse(t, r76.st, r76.en), 'open'); }
    const r80 = sayT(F, '080'); if (t > r80.st && t < r80.en) d.expr = 'sly';
    const go = F.marks.go; const r82 = sayT(F, '082');
    if (t > r82.st) d.expr = 'angry';
    if (t < go - 0.2) scooterOn(S, 'den', 600, 990, 1.0, 1, { off: true });
    else { const u = t - go + 0.2; const x = 600 - 1400 * M.E.in(clamp(u / 1.6, 0, 1)); scooterOn(S, 'den', x, 990, 1.0, -1, { push: u * 6 }); }
    a.expr = t > r82.st ? 'sad' : undefined; look(S, 'artyom', 0);
  },
  cam: { from: [930, 640, 1.2], to: [900, 630, 1.3] } });
add({ ...stop2, id: 's07_alone', seq: [{ em: 'E18' }, { wait: 0.3 }, { say: '083' }, { sfx: 'phone_ring', vol: 0.35, dt: 0.2 }, { wait: 0.8 }, { say: '084', as: 'phone' }, { say: '085' }, { say: '086', as: 'phone' }, { say: '087', gap: 0.5 }, { mark: 'card' }, { sfx: 'tray_tick', vol: 0.4, dt: 0.8 }, { wait: 1.8 }, { say: '088', gap: 0.4, dt: 0.3 }, { wait: 1.2 }],
  cast: { artyom: { x: 1000, y: 990, sc: 1.15, f: -1 } },
  act(t, S, F) {
    const a = S.cast.artyom, la = lookOf('artyom');
    S.under += at(780, 990, 1.0, PR.bikeKama({}).svg);
    const r83 = sayT(F, '083'), r84 = sayT(F, '084'), r87 = sayT(F, '087'), cd = F.marks.card, r88 = sayT(F, '088');
    if (t < r83.en + 0.2) { holdFront(S, 'artyom', PR.passport({ open: true }), { both: true, sc: 0.8 }); a.lookY = 0.5; a.expr = 'tired'; }
    else if (t < r87.en + 0.2) { phoneEar(S, 'artyom', sm(r83.en, r83.en + 0.5, t)); holdFront(S, 'artyom', null, { side: 'far' }); a.expr = t > sayT(F, '086').st ? 'tired' : 'neutral'; a.look = 0.3; }
    else {
      holdFront(S, 'artyom', PR.walletOpen(), { both: true, sc: 0.8 }); a.lookY = 0.5;
      // визитка выпадает из потайного кармашка
      if (t > cd + 0.6) { const u = clamp((t - cd - 0.6) / 0.6, 0, 1); if (t < cd + 2.2) S.props.push({ x: a.x - 120, y: 760 + u * 40, sc: 1.4, rot: -20 + u * 30, svg: PR.bizcard() }); }
      if (t > cd + 1.2 && t < r88.st + 0.6) { // крупно визитка
        S.over += `<g opacity="${pulse(t, cd + 1.2, r88.st + 0.6, 0.35).toFixed(2)}"><rect width="${W}" height="${H}" fill="#2a1a10" opacity="0.35"/>${at(960, 520, 7, PR.bizcard())}</g>`;
      }
      if (t > r88.st) { a.f = 1; a.look = 1; a.lookY = -0.2; a.expr = 'surprise'; }
    }
  },
  cam: (t, sh) => { const r88 = sayT(SV(sh), '088'); const k = sm(r88.st - 0.3, r88.st + 1.5, t); return [980 + 200 * k, 640 - 40 * k, 1.35 - 0.2 * k]; } });

// ===================== СЦЕНА 8. Р2 — ПЕКАРНЯ =====================
const bake2 = { loc: 'bakeryShop', grade: 'r2', layers: [{ z: 960, svg: LOC.parts.bakeryCounter() }] };
const staff = () => ({ nikolai: { x: 900, y: 930, sc: 0.95, f: 1, z: 930 }, katya: { x: 620, y: 925, sc: 0.92, f: 1, z: 925 }, timur: { x: 1200, y: 930, sc: 0.95, f: -1, z: 931 } });
const sackL = { z: 1006, svg: at(1640, 1015, 1.1, sacks()) };
add({ ...bake2, id: 's08_enter', layers: [...bake2.layers, sackL],
  seq: [{ music: null, fade: 2 }, { sfx: 'oven_hum', vol: 0.5 }, { sfx: 'clock_tick', vol: 0.35 }, { wait: 0.6 }, { say: '089' }, { say: '090' }, { say: '091' }, { say: '092' }, { sfx: 'bell_door', vol: 0.8, dt: 0.3 }, { wait: 1.6 }, { say: '093' }, { say: '094' }, { mark: 'wallet' }, { wait: 0.9 }, { sfx: 'tray_tick', vol: 0.5 }, { wait: 1.6 }, { mark: 'grab' }, { em: 'E19', dt: 0.3 }, { say: '095' }, { em: 'E20' }, { say: '096', par: true }, { em: 'E21', dt: 0.1 }, { wait: 0.6 }],
  cast: { ...staff(), artyom: { x: 2050, y: 1010, sc: 1.0, f: -1, z: 1010 } },
  act(t, S, F) {
    const n = S.cast.nikolai, k = S.cast.katya, tm = S.cast.timur, a = S.cast.artyom;
    S.under += at(560, 734, 1.0, PR.backpack()) + at(760, 736, 0.9, PR.cash({ small: true }));
    const r89 = sayT(F, '089'); if (t < r89.en) phoneEar(S, 'katya', 1); k.expr = 'fear';
    const r90 = sayT(F, '090'); if (t > r90.st && t < r90.en) { const h = headLocal('nikolai'); handTo(lookOf('nikolai'), S.poses.nikolai, 'near', [h[0] + 20, h[1] - 10], pulse(t, r90.en - 2.5, r90.en), 'flat'); }
    n.expr = 'fear';
    // Тимур жуёт горбушку
    S.props.push({ who: 'timur', side: 'near', svg: PR.bun(), sc: 0.8 }); handTo(lookOf('timur'), S.poses.timur, 'near', [60, -300], 0.8, 'grip');
    // Артём входит
    const bell = sayT(F, '093').st - 1.6;
    const wp = walkAt(lookOf('artyom'), a, t, bell, bell + 1.4, 2050, 1500); if (wp) S.poses.artyom = wp; a.f = -1;
    const wl = F.marks.wallet, gr = F.marks.grab;
    const W0 = [1330, 728];
    if (t > wl - 0.1 && t < wl + 0.9) handTo(lookOf('artyom'), S.poses.artyom, 'near', toLocal(W0[0], W0[1] - 10, a), pulse(t, wl - 0.1, wl + 0.9), 'grip');
    if (t > wl + 0.4 && t < gr) S.props.push({ x: W0[0], y: W0[1], sc: 1.0, svg: PR.wallet({ wet: true }) });
    // все медленно поворачиваются, как подсолнухи
    if (t > wl + 0.6) { for (const id of ['nikolai', 'katya', 'timur']) { S.cast[id].f = 1; S.cast[id].look = 1; S.cast[id].expr = 'surprise'; } tm.f = 1; }
    if (t >= gr) { holdFront(S, 'nikolai', PR.wallet({ wet: true }), { both: true, sc: 0.9, fwd: 0.3, down: 1.3 }); n.expr = 'sad'; n.tears = true; S.poses.nikolai.head.nod = 8; }
    if (t > sayT(F, 'E20').st) k.expr = 'joy';
    if (t > sayT(F, 'E21').st) tm.expr = 'joy';
  },
  cam: (t, sh) => { const wl = sh._marks.wallet; const k = sm(wl - 0.5, wl + 0.6, t) * (1 - sm(sh._marks.grab, sh._marks.grab + 1, t)); return [1040 + 160 * k, 600 + 40 * k, 1.12 + 0.45 * k]; } });
add({ ...bake2, id: 's08_count', layers: [...bake2.layers, sackL],
  seq: [{ sfx: 'cash_count', vol: 0.5 }, { say: '097' }, { wait: 0.5 }, { sfx: 'zipper', vol: 0.3 }, { wait: 0.6 }, { say: '098' }, { say: '099' }, { say: '100' }, { wait: 0.4 }, { say: '101' }, { say: '102' }, { em: 'E22', dt: 0.2 }, { wait: 0.4 }],
  cast: { ...staff(), artyom: { x: 1500, y: 1010, sc: 1.0, f: -1, z: 1010 } },
  act(t, S, F) {
    const n = S.cast.nikolai, a = S.cast.artyom;
    for (const id of ['katya', 'timur']) { S.cast[id].f = 1; S.cast[id].look = 0.5; }
    const r98 = sayT(F, '098'), r100 = sayT(F, '100');
    S.under += Array.from({ length: Math.min(19, Math.floor(t * 4)) }, (_, i) => at(700 + (i % 7) * 26, 730 - Math.floor(i / 7) * 10, 0.55, PR.cash({ small: true }))).join('');
    if (t < r98.st) { holdFront(S, 'nikolai', PR.cash({ small: true }), { sc: 0.9, fwd: 0.35, down: 1.4 }); n.lookY = 0.7; }
    else if (t < r98.en) { holdFront(S, 'nikolai', PR.walletOpen(), { both: true, sc: 0.8, fwd: 0.3, down: 1.2 }); S.poses.nikolai.hands.near.p && (S.poses.nikolai.hands.near.p[1] += Math.sin(t * 30) * 8); }
    if (t > r100.en) { n.look = 1; n.expr = 'tired'; a.expr = 'fear'; }
    if (t > sayT(F, '101').st) { a.expr = 'sad'; }
    S.cast.katya.expr = 'sad';
  },
  cam: (t, sh) => { const r100 = sayT(SV(sh), '100'); const k = sm(r100.en - 0.2, r100.en + 1.2, t); return [940 + 300 * k, 600, 1.35 - 0.1 * k]; } });
add({ ...bake2, id: 's08_valya', layers: [...bake2.layers, sackL],
  seq: [{ wait: 0.4 }, { say: '103' }, { sfx: 'whoosh_down', vol: 0.4 }, { say: '104', gap: 0.3 }, { say: '105' }, { wait: 0.6 }, { music: 'razvilka_box', vol: 0.55, fade: 1 }, { say: '106', dt: 0.4 }, { mark: 'slide', }, { sfx: 'flour_poof', vol: 0.7, dt: -2.5 }, { em: 'E23', dt: -1.6 }, { wait: 1.2 }],
  cast: { ...staff(), valya: { x: 380, y: 930, sc: 0.92, f: 1, z: 920 }, artyom: { x: 1500, y: 1010, sc: 1.0, f: -1, z: 1010 } },
  act(t, S, F) {
    const v = S.cast.valya, a = S.cast.artyom;
    const r103 = sayT(F, '103'), r105 = sayT(F, '105'), r106 = sayT(F, '106');
    const wp = walkAt(lookOf('valya'), v, t, 0, 1.4, 380, 520); if (wp) S.poses.valya = wp; v.f = 1;
    for (const id of ['nikolai', 'katya', 'timur']) { S.cast[id].f = id === 'nikolai' ? -1 : 1; S.cast[id].look = 0.4; }
    S.cast.nikolai.f = t > r103.st ? -1 : 1;
    a.expr = t > r103.st ? 'surprise' : 'sad'; if (t > r105.en - 1.5) a.expr = 'fear';
    // баба Валя осекается и отходит к окну звонить
    if (t > r105.en - 1.0) { const wv = walkAt(lookOf('valya'), v, t, r105.en - 1.0, r105.en + 0.8, 520, 300); if (wv) S.poses.valya = wv; else if (t > r105.en + 0.8) { v.f = -1; phoneEar(S, 'valya', 1); v.expr = 'sad'; } }
    // Артём сползает на мешки
    const sl = r106.st + 1.5;
    if (t > sl) { const k = sm(sl, sl + 1.4, t); a.x = 1500 + 150 * k; a.f = -1; S.poses.artyom = M.lerp(S.poses.artyom, M.idle(lookOf('artyom'), t, 2, M.sit(lookOf('artyom'), 140)), k); a.expr = 'sad'; a.lookY = 0.4; }
    S.fx += flourCloud(t, sl + 1.0, 1660, 840, 1.3);
    if (t > sl + 1.2) S.fx += floured(a.x, a.y - 250, sm(sl + 1.2, sl + 2.4, t));
  },
  cam: (t, sh) => { const r103 = sayT(SV(sh), '103'), r106 = sayT(SV(sh), '106'); const kz = pulse(t, r103.st + 0.5, sayT(SV(sh), '104').en, 0.6); const k2 = sm(r106.st, r106.st + 3, t); return [1000 + 400 * kz * 0 + 520 * k2, 600 - 60 * kz + 40 * k2, 1.1 + 0.25 * kz + 0.3 * k2]; } });

// ===================== СЦЕНА 9. «ДВАДЦАТЬ ПРОЦЕНТОВ» =====================
add({ ...bake2, id: 's09_percent', layers: [...bake2.layers, sackL],
  seq: [{ music: 'tension', vol: 0.4, fade: 2 }, { em: 'E24', dt: 0.6 }, { say: '107' }, { say: '108' }, { say: '109', gap: 0.5 }, { say: '110', gap: 0.5 }, { say: '111' }, { mark: 'sq' }, { wait: 0.8 }, { say: '112' }, { say: '113', gap: 0.5 }, { say: '114' }, { wait: 1.2 }],
  cast: { nikolai: { x: 1160, y: 1010, sc: 0.95, f: 1, pose: 'sit', seat: 150, z: 1008 }, igor: { x: 1460, y: 1010, sc: 1.0, f: -1, z: 1009 }, artyom: { x: 1650, y: 1010, sc: 1.0, f: -1, pose: 'sit', seat: 140, z: 1012 },
    katya: { x: 620, y: 925, sc: 0.92, f: 1, z: 925 }, valya: { x: 300, y: 930, sc: 0.92, f: -1, z: 920 } },
  act(t, S, F) {
    S.under += at(1160, 1010, 1.0, stool(140));
    const n = S.cast.nikolai, ig = S.cast.igor, a = S.cast.artyom, k = S.cast.katya;
    S.fx += floured(a.x, a.y - 250, 0.6);
    n.lookY = 0.8; n.expr = 'tired'; ig.expr = 'neutral'; a.expr = 'sad';
    const r109 = sayT(F, '109'), r110 = sayT(F, '110'), r111 = sayT(F, '111'), r112 = sayT(F, '112'), r114 = sayT(F, '114');
    if (t < r110.en) holdFront(S, 'katya', PR.phone({}), { sc: 0.9, fwd: 0.4, down: 0.9 }); k.lookY = t < r110.st ? 0.6 : 0;
    if (t > r109.st && t < r110.st) n.expr = 'fear';
    if (t > r110.st) { n.look = 1; n.lookY = 0; ig.look = -1; }
    if (t > r111.en - 1.5) { S.cast.valya.expr = 'sad'; }
    if (t < r111.en) phoneEar(S, 'valya', 1); else S.cast.valya.f = 1;
    // Игорь садится на корточки перед сыном
    const sq = F.marks.sq; const kk = sm(sq, sq + 0.6, t) * (1 - sm(r114.st - 0.2, r114.st + 0.4, t));
    ig.x = 1460 + 60 * sm(sq - 0.5, sq, t); ig.f = 1; if (t < sq - 0.5) ig.f = -1;
    squatTo(S, 'igor', kk, 0.75);
    if (t > sq) { a.lookY = -0.2; a.look = -1; }
    if (t > r114.st) { a.expr = 'surprise'; ig.f = -1; }
  },
  cam: (t, sh) => { const sq = sh._marks.sq; const k = sm(sq - 0.4, sq + 1.4, t); return [1300 + 200 * k, 620 + 50 * k, 1.25 + 0.35 * k]; } });

// ===================== СЦЕНА 10. Р1 — ОПОРНЫЙ ПУНКТ =====================
// «зернистое видео с камеры» — мини-сцена внутри монитора
const cctv = (sc, t, F) => `<g filter="url(#desat3)">${renderScene(sc, t, F)}</g><rect width="${W}" height="${H}" fill="#4b5a52" opacity="0.35"/>` + Array.from({ length: 60 }, (_, i) => `<rect y="${i * 18}" width="${W}" height="4" fill="#000" opacity="0.15"/>`).join('');
const camShot1 = { loc: 'busStop', cast: { artyom: { x: 1060, y: 990, sc: 1.15, f: -1, pose: 'squat' }, den: { x: 820, y: 990, sc: 1.15, f: 1 } }, act(tt, S) { holdFront(S, 'den', PR.walletOpen(), { both: true, sc: 0.8 }); S.under += at(780, 990, 1.0, PR.bikeKama({}).svg); }, cam: [960, 640, 1.1] };
const camShot2 = { loc: 'shop24', cast: { den: { x: 1300, y: 1060, sc: 1.15, f: 1, z: 1060 } }, act(tt, S) { handTo(lookOf('den'), S.poses.den, 'near', toLocal(1420, 690, S.cast.den), 1, 'grip'); S.props.push({ who: 'den', side: 'near', svg: PR.card({}), sc: 0.9, follow: false }); }, cam: [1400, 600, 1.3] };
add({ loc: 'policePost', locOpt: { desk: false }, grade: 'r1', fade: 2, id: 's10_police', layers: [{ z: 990, svg: LOC.parts.policeDesk() }],
  seq: [{ music: 'synth_pulse', vol: 0.55, fade: 1 }, { sfx: 'crack_split', vol: 0.4 }, { sfx: 'fluor_hum', vol: 0.3 }, { wait: 1.0 }, { say: '115' }, { say: '116', gap: 0.5 }, { say: '117' }, { say: '118', gap: 0.4 }, { say: '119' }, { say: '120', gap: 0.8 }, { say: '121' }, { say: '122' }, { say: '123', gap: 0.4 }, { wait: 1.0 }],
  cast: { semenov: { x: 700, y: 1000, sc: 1.0, f: 1, pose: 'sit', seat: 150, expr: 'tired' }, nikolai: { x: 1150, y: 1000, sc: 1.0, f: -1, pose: 'sit', seat: 150, expr: 'tired' } },
  act(t, S, F) {
    const n = S.cast.nikolai, s = S.cast.semenov;
    n.look = -0.4; n.lookY = 0.3; s.look = 0.4; s.lookY = 0.3;
    const r117 = sayT(F, '117'), r118 = sayT(F, '118');
    if (t > r117.st + 3 && t < r117.st + 5.5) handTo(lookOf('semenov'), S.poses.semenov, 'near', toLocal(900, 640, s), pulse(t, r117.st + 3, r117.st + 5.5), 'point');
    if (t > r118.st - 0.3) { n.lookY = -0.1; n.look = -1; n.expr = 'surprise'; }
    if (t > sayT(F, '120').st) { n.expr = 'sad'; n.lookY = 0.6; }
    if (t > sayT(F, '123').st) { n.look = -0.4; n.lookY = 0.3; }
    // небритость
    const h = headLocal('nikolai'); S.fx += `<g opacity="0.18">${Array.from({ length: 30 }, (_, i) => `<circle cx="${n.x + (-h[0] - 30 + (i * 13) % 60) * n.sc * n.f}" cy="${n.y + (h[1] + 20 + (i * 7) % 26) * n.sc}" r="1.6" fill="#333"/>`).join('')}</g>`;
  },
  cam: (t, sh) => { const v = SV(sh); const k1 = pulse(t, sayT(v, '115').st + 0.6, sayT(v, '116').en, 0.7), k2 = pulse(t, sayT(v, '117').st + 0.4, sayT(v, '117').en, 0.7); const k = Math.max(k1, k2); return [960 - 60 * k, 600 + 40 * k, 1.1 + 0.9 * k]; },
  post(t, F) { // вставка: монитор на весь экран
    const v = F, a1 = sayT(v, '115').st + 1.4, b1 = sayT(v, '116').st - 0.2, a2 = sayT(v, '117').st + 1.0, b2 = sayT(v, '117').st + 4.6;
    let s = '';
    const k1 = pulse(t, a1, b1, 0.4), k2 = pulse(t, a2, b2, 0.4);
    if (k1 > 0) s += `<g opacity="${k1.toFixed(2)}">${cctv(camShot1, 6 + (t - a1) * 0.6, F)}<text x="60" y="80" font-family="monospace" font-size="40" fill="#e8f6ea">CAM 02 · АПТЕКА   15:43:12</text></g>`;
    if (k2 > 0) s += `<g opacity="${k2.toFixed(2)}">${cctv(camShot2, 3 + (t - a2) * 0.6, F)}<text x="60" y="80" font-family="monospace" font-size="40" fill="#e8f6ea">ПРОДУКТЫ 24 · КАССА   16:51:40</text></g>`;
    return s;
  } });

// ===================== СЦЕНА 11. Р1 — ДЕНЕЖНЫЙ СНЕГ =====================
const hall1 = { loc: 'hall', grade: 'r1', fade: 3 };
add({ ...hall1, id: 's11_snow',
  seq: [{ music: null, fade: 1.5 }, { sfx: 'clock_tick', vol: 0.5 }, { wait: 1.0 }, { say: '124' }, { mark: 'drop' }, { sfx: 'money_snow', vol: 0.7, dt: 0.3 }, { wait: 2.6 }, { say: '125', gap: 0.8 }, { sfx: 'doorbell_apt', vol: 0.7 }, { wait: 1.8 }, { mark: 'den' }, { wait: 0.6 }, { say: '126' }, { em: 'E25', gap: 0.5 }, { mark: 'down' }, { wait: 1.2 }, { say: '127', gap: 0.5 }, { say: '128', gap: 0.4 }, { say: '129' }, { em: 'E26', dt: 0.2 }, { say: '130', dt: 0.3 }, { wait: 1.2 }],
  cast: { igor: { x: 430, y: 850, sc: 1.0, f: 1, z: 850 }, sonya: { x: 780, y: 1010, sc: 0.95, f: 1, z: 1010 }, natasha: { x: 1330, y: 1000, sc: 0.95, f: -1, z: 1000 }, artyom: { x: 1650, y: 990, sc: 1.0, f: -1, z: 990 }, den: { x: 1080, y: 960, sc: 1.0, f: 1, z: 960 } },
  act(t, S, F) {
    const ig = S.cast.igor, so = S.cast.sonya, na = S.cast.natasha, a = S.cast.artyom, d = S.cast.den;
    const dr = F.marks.drop, dn = F.marks.den, dw = F.marks.down;
    S.under += at(1500, 990, 0.9, PR.bikeStorm().svg);
    // табуретка
    const igOn = t < dw;
    S.under += at(430, 1000, 1.0, stool(150));
    if (!igOn) { ig.y = 1000; ig.z = 1000; sitOn(S, 'igor', 150, t); ig.f = 1; ig.look = 1; ig.expr = 'sad'; }
    else {
      handTo(lookOf('igor'), S.poses.igor, 'near', toLocal(470, 200, ig), 1 - sm(dr - 0.6, dr, t), 'grip');
      handTo(lookOf('igor'), S.poses.igor, 'far', toLocal(400, 210, ig), 1 - sm(dr, dr + 0.4, t), 'grip');
      if (t < dr) S.props.push({ who: 'igor', side: 'near', svg: PR.backpack(), sc: 1.0, rot: 160 * sm(dr - 0.6, dr, t) });
      ig.look = 0; ig.lookY = -0.6; if (t > dr) { ig.lookY = 0.6; ig.expr = 'surprise'; }
    }
    if (t > dr) S.props.push({ x: 560, y: 990, sc: 1.0, rot: 100, svg: PR.backpack() });
    S.fx += moneySnow(t, dr, 820, 160, 34);
    if (t > dr + 2) S.under += Array.from({ length: 16 }, (_, i) => at(450 + (i * 97) % 1100, 990 + (i % 3) * 10, 0.5, PR.cash({ small: true }))).join('');
    // Соня держит купюру
    if (t > dr + 1.5) holdFront(S, 'sonya', PR.cash({ small: true }), { sc: 0.9, fwd: 0.45, down: 0.6 });
    so.look = 0; so.lookY = -0.4; so.expr = 'joy'; if (t > dn) so.expr = 'surprise';
    a.expr = t > dr ? 'fear' : 'neutral'; a.look = -0.6;
    // Дэн в дверях
    if (t < dn) d.hidden = true; else { d.expr = 'sad'; d.tears = true; d.look = 0.6; }
    na.look = t < dn ? -0.5 : -1;
    if (t > dn - 1.0 && t < dn + 0.2) { const wp = walkAt(lookOf('natasha'), na, t, dn - 1.0, dn + 0.2, 1330, 1240); if (wp) S.poses.natasha = wp; na.f = -1; }
    if (t > dn + 0.2) na.x = 1240;
    // Наташа отворачивается и плачет
    const e26 = sayT(F, 'E26'); if (t > e26.st - 0.4) { na.f = 1; na.expr = 'sad'; na.tears = true; S.poses.natasha.head.nod = 10; }
    if (t > sayT(F, '127').st) { a.expr = 'guilt'; }
  },
  cam: (t, sh) => { const m = sh._marks; const k1 = sm(m.drop - 2, m.drop, t) * (1 - sm(m.drop + 1.2, m.drop + 2.6, t)); const k2 = sm(m.den - 0.5, m.den + 0.5, t) * (1 - sm(m.down - 0.5, m.down + 0.6, t)); return [960 - 400 * k1 + 120 * k2, 560 - 160 * k1 + 20 * k2, 1.05 + 0.4 * k1 + 0.4 * k2]; } });
const pdnSet = { loc: 'pdn', locOpt: { desk: false }, grade: 'r1', fade: 3, layers: [{ z: 990, svg: LOC.parts.pdnDesk() }],
  cast: { abramova: { x: 760, y: 1000, sc: 1.0, f: 1, pose: 'sit', seat: 150, expr: 'tired' }, artyom: { x: 1120, y: 1000, sc: 1.05, f: -1, pose: 'sit', seat: 120, expr: 'sad' } } };
add({ ...pdnSet, id: 's11_pdn', seq: [{ sfx: 'rain', vol: 0.5 }, { music: 'r1_cold', vol: 0.4, fade: 2 }, { wait: 0.6 }, { say: '131' }, { wait: 1.6 }, { say: '132' }, { em: 'E27', dt: 0.3 }, { say: '133', dt: 0.3 }, { wait: 0.8 }],
  act(t, S, F) {
    S.under += at(1400, 1000, 0.95, PR.bikeStorm().svg); S.fx += rain(t, [170, 110, 450, 330], 50);
    S.under += at(560, 740, 0.9, PR.backpack());
    const r132 = sayT(F, '132'); const e = sayT(F, 'E27');
    S.cast.artyom.lookY = 0.5; if (t > e.st) { S.cast.artyom.expr = 'sad'; S.cast.artyom.tears = t > e.st + 0.6; }
    S.cast.abramova.look = 0.6;
  },
  cam: (t, sh) => { const e = sayT(SV(sh), 'E27'); const k = sm(e.st - 0.5, e.st + 1.5, t); return [1000 + 100 * k, 620 - 60 * k, 1.2 + 0.6 * k]; } });
add({ ...hall1, id: 's11_corridor', seq: [{ wait: 0.8 }, { say: '134' }, { say: '135', gap: 0.5 }, { say: '136', gap: 0.6 }, { sfx: 'drip', vol: 0.6 }, { music: 'razvilka_box_cold', vol: 0.35, fade: 0.5 }, { wait: 2.2 }],
  cast: { igor: { x: 760, y: 990, sc: 1.0, f: 1 }, natasha: { x: 1000, y: 990, sc: 0.95, f: -1 } },
  act(t, S, F) { const r = sayT(F, '136'); S.cast.igor.expr = 'tired'; S.cast.natasha.expr = 'sad'; S.cast.igor.lookY = t < r.st ? 0.5 : 0; S.cast.natasha.lookY = 0.2; S.over += `<rect width="${W}" height="${H}" fill="#0a1020" opacity="0.25"/>`; },
  cam: { from: [880, 600, 1.35], to: [880, 590, 1.5] } });

// ===================== СЦЕНА 12. Р2 — ДЭН =====================
const s12cast = () => ({ nikolai: { x: 1300, y: 1010, sc: 0.95, f: 1, z: 1009 }, artyom: { x: 1650, y: 1010, sc: 1.0, f: -1, pose: 'sit', seat: 140, z: 1012 },
  valya: { x: 1000, y: 1000, sc: 0.92, f: 1, z: 1000 }, katya: { x: 620, y: 925, sc: 0.92, f: 1, z: 925 }, timur: { x: 860, y: 930, sc: 0.95, f: 1, z: 930 }, den: { x: 2100, y: 1010, sc: 1.0, f: -1, z: 1011 } });
add({ ...bake2, id: 's12_den', layers: [...bake2.layers, sackL],
  seq: [{ music: null, fade: 1 }, { sfx: 'whoosh', vol: 0.5 }, { sfx: 'oven_hum', vol: 0.4 }, { wait: 0.8 }, { say: '137' }, { wait: 1.4 }, { sfx: 'bell_door', vol: 0.8 }, { wait: 0.4 }, { em: 'E28' }, { say: '138' }, { say: '139', gap: 0.8 }, { wait: 1.6 }, { say: '140', gap: 0.6 }, { mark: 'pack' }, { wait: 1.0 }, { say: '141', gap: 0.8 }, { em: 'E29', gap: 0.4 }, { say: '142', gap: 0.4 }, { say: '143' }, { say: '144', gap: 1.2 }],
  cast: s12cast(),
  act(t, S, F) {
    const n = S.cast.nikolai, a = S.cast.artyom, v = S.cast.valya, d = S.cast.den;
    S.fx += floured(a.x, a.y - 250, 1.0); a.expr = 'sad'; a.lookY = 0.3;
    S.props.push({ x: 1330, y: 728, sc: 1.0, svg: PR.wallet({}) });
    n.expr = 'angry'; n.look = 1;
    const e28 = sayT(F, 'E28'), pk = F.marks.pack;
    const wp = walkAt(lookOf('den'), d, t, e28.st - 0.6, e28.st + 1.0, 2100, 1480); if (wp) S.poses.den = wp; d.f = -1;
    if (t < e28.st - 0.6) d.hidden = true;
    d.expr = t < sayT(F, '138').en ? 'surprise' : 'fear'; if (t > sayT(F, '140').st) d.expr = 'guilt';
    v.look = 1; v.f = 1; v.expr = 'sad';
    // Дэн кладёт пачку на прилавок
    if (t > pk && t < pk + 1.2) { handTo(lookOf('den'), S.poses.den, 'near', toLocal(1370, 724, d), pulse(t, pk, pk + 1.2), 'grip'); if (t < pk + 0.7) S.props.push({ who: 'den', side: 'near', svg: PR.cash({ small: true }), sc: 1.0 }); }
    if (t > pk + 0.7) S.props.push({ x: 1380, y: 726, sc: 1.0, svg: PR.cash({ small: true }) });
    if (t > pk) { n.expr = 'surprise'; a.look = -1; a.lookY = 0; }
    // баба Валя садится на табурет
    const e29 = sayT(F, 'E29'); S.under += at(1000, 1000, 1.0, stool(140));
    if (t > e29.st) { const k = sm(e29.st, e29.st + 0.8, t); S.poses.valya = M.lerp(S.poses.valya, M.idle(lookOf('valya'), t, 2, M.sit(lookOf('valya'), 140)), k); v.expr = 'tired'; }
    if (t > sayT(F, '143').st) { d.expr = 'sad'; d.tears = true; }
  },
  cam: (t, sh) => { const v = SV(sh); const k = sm(sayT(v, '140').st - 1.6, sayT(v, '140').st, t) * (1 - sm(sayT(v, '141').en, sayT(v, '141').en + 0.8, t)); return [1250 + 200 * k, 600 - 40 * k, 1.08 + 0.5 * k]; } });
add({ ...bake2, id: 's12_verdict', layers: [...bake2.layers, sackL],
  seq: [{ wait: 0.6 }, { say: '145' }, { say: '146' }, { say: '147' }, { say: '148', gap: 0.5 }, { em: 'E30' }, { say: '149' }, { say: '150' }, { say: '151' }, { say: '152' }, { say: '153', gap: 0.4 }, { say: '154' }, { say: '155', gap: 0.5 }, { say: '156', gap: 0.6 }, { wait: 0.6 }],
  cast: { ...s12cast(), den: { x: 1480, y: 1010, sc: 1.0, f: -1, z: 1011 }, valya: { x: 1000, y: 1000, sc: 0.92, f: 1, z: 1000, pose: 'sit', seat: 140 } },
  act(t, S, F) {
    const n = S.cast.nikolai, a = S.cast.artyom, d = S.cast.den;
    S.under += at(1000, 1000, 1.0, stool(140));
    S.fx += floured(a.x, a.y - 250, 1.0);
    S.props.push({ x: 1330, y: 728, sc: 1.0, svg: PR.wallet({}) }, { x: 1380, y: 726, sc: 1.0, svg: PR.cash({ small: true }) });
    d.expr = 'guilt'; d.lookY = 0.5; S.cast.valya.expr = 'tired';
    const v = F; const r148 = sayT(v, '148'), r149 = sayT(v, '149'), r150 = sayT(v, '150'), r153 = sayT(v, '153'), r156 = sayT(v, '156');
    n.look = 1; n.expr = t < r148.en ? 'sad' : 'neutral'; a.look = -1; a.expr = t < r153.st ? 'sad' : 'neutral';
    if (t > r150.st && t < r150.en + 0.6) { n.look = -1; n.f = -1; }
    if (t > r153.st) { a.expr = 'happy'; n.expr = 'surprise'; }
    if (t > r156.st) { S.cast.timur.expr = 'joy'; S.cast.katya.expr = 'joy'; n.expr = 'happy'; }
    if (t > r149.st && t < r149.en) handTo(lookOf('nikolai'), S.poses.nikolai, 'near', [150, -360], pulse(t, r149.st, r149.en), 'point');
  },
  cam: { from: [1200, 600, 1.1], to: [1250, 600, 1.2] } });
// врезка: утро в цеху
add({ loc: 'bakeryWork', grade: 'r2', id: 's12_morning', seq: [{ music: 'finale_warm', vol: 0.75, fade: 1.5 }, { sfx: 'oven_hum', vol: 0.3 }, { wait: 1.2 }, { em: 'E31' }, { sfx: 'flour_poof', vol: 0.6, dt: -0.6 }, { em: 'E32', par: true, dt: 0.3 }, { wait: 0.8 }, { em: 'E33' }, { wait: 0.4 }, { em: 'E34' }, { wait: 1.5 }],
  cast: { artyom: { x: 760, y: 1000, sc: 1.0, f: 1 }, den: { x: 1060, y: 1000, sc: 1.0, f: -1 }, valya: { x: 1500, y: 990, sc: 0.95, f: -1 } },
  act(t, S, F) {
    const a = S.cast.artyom, d = S.cast.den, v = S.cast.valya;
    // фартуки по колено
    for (const id of ['artyom', 'den']) { const c = S.cast[id], h = lookOf(id).H * c.sc; S.fx += `<path d="M${c.x - 38 * c.sc},${c.y - h * 0.5} L${c.x + 38 * c.sc},${c.y - h * 0.5} L${c.x + 50 * c.sc},${c.y - h * 0.2} L${c.x - 50 * c.sc},${c.y - h * 0.2} Z" fill="#f6f1e6" stroke="#2b2320" stroke-width="3" opacity="0.95"/>`; }
    S.fx += `<rect x="790" y="740" width="240" height="40" rx="8" fill="#9aa3ad" stroke="#2b2320" stroke-width="3"/><ellipse cx="910" cy="736" rx="90" ry="22" fill="#f3e2c0" stroke="#2b2320" stroke-width="3"/>`;
    const e31 = sayT(F, 'E31'), e33 = sayT(F, 'E33'), e34 = sayT(F, 'E34');
    handTo(lookOf('artyom'), S.poses.artyom, 'near', toLocal(880, 730 + Math.sin(t * 6) * 8, a), 1, 'fist');
    handTo(lookOf('den'), S.poses.den, 'near', toLocal(950, 730 + Math.cos(t * 6) * 8, d), t < e31.st - 0.6 ? 1 : 1 - pulse(t, e31.st - 0.6, e31.st + 0.4), 'fist');
    if (t > e31.st - 0.6 && t < e31.st + 0.4) handTo(lookOf('den'), S.poses.den, 'near', [150, -380], pulse(t, e31.st - 0.6, e31.st + 0.4), 'open');
    S.fx += flourCloud(t, e31.st - 0.3, a.x, a.y - 380, 0.9) + floured(a.x, a.y - 250, sm(e31.st - 0.2, e31.st + 0.6, t));
    a.exprLock = 'joy'; d.exprLock = 'joy';
    // горячая булочка
    if (t > e33.st - 0.4) { S.props.push({ who: 'den', side: 'far', svg: PR.bun(), sc: 1.0 }); handTo(lookOf('den'), S.poses.den, 'far', [100, -330 + Math.sin(t * 20) * 10], pulse(t, e33.st - 0.4, e33.en + 0.5), 'open'); }
    v.expr = t > e34.st ? 'happy' : 'neutral'; if (t > e34.st) S.poses.valya.head.nod = Math.sin(t * 5) * 6;
    S.fx += steam(t, 200, 300) + steam(t, 720, 300);
  },
  cam: { from: [1000, 600, 1.15], to: [940, 600, 1.3] } });

// ===================== СЦЕНА 13. НАСТОЯЩИЙ ВЫБОР =====================
const leftRain = { loc: 'street', grade: 'r1', fade: 3, cast: { artyom: { x: 300, y: 1005, sc: 1.1, f: 1, expr: 'sad' }, igor: { x: 700, y: 1005, sc: 1.1, f: 1, expr: 'tired' } },
  act(tt, S) { const a = S.cast.artyom, ig = S.cast.igor; const wp = walkAt(lookOf('artyom'), a, tt, 0, 6, 300, 760); if (wp) S.poses.artyom = wp; const wi = walkAt(lookOf('igor'), ig, tt, 0, 6, 700, 1160); if (wi) S.poses.igor = wi; pushBike(S, 'artyom', PR.bikeStorm, tt, { dx: 150, spin: tt * 4 }); a.lookY = 0.4; S.fx += rain(tt, [0, 0, W, H], 140); },
  cam: [700, 640, 1.2] };
const rightFlour = { loc: 'bakeryWork', grade: 'r2', cast: { artyom: { x: 1160, y: 1000, sc: 1.0, f: 1, exprLock: 'joy' }, den: { x: 1420, y: 1000, sc: 1.0, f: -1, exprLock: 'joy' } },
  act(tt, S) { const a = S.cast.artyom; S.fx += flourCloud(tt, 0.5, a.x, a.y - 380, 0.9) + floured(a.x, a.y - 250, 0.8) + flourCloud(tt, 1.6, 1420, 620, 0.8); handTo(lookOf('artyom'), S.poses.artyom, 'near', [160, -380], pulse(tt, 1.0, 2.0), 'open'); },
  cam: [1300, 620, 1.2] };
add({ id: 's13_close', seq: [{ music: null, fade: 1 }, { sfx: 'rain', vol: 0.4 }, { wait: 3.4 }, { mark: 'shut' }, { sfx: 'whoosh_down', vol: 0.5, dt: -0.8 }, { sfx: 'tray_tick', vol: 0.9, dt: 0.1 }, { wait: 0.6 }],
  render(t, F) {
    const sh = F.marks.shut; const k = M.E.io(ss(sh - 1.2, sh, t));
    const L_ = { ...leftRain, cam: [700 + 480 * k, 640, 1.2] }, R_ = { ...rightFlour, cam: [1300 - 480 * k, 620, 1.2] };
    let s = split(L_, R_, t, F, 960, { id: 'c', grow: 1, glow: 0.6 });
    if (k > 0) s += `<rect x="0" y="0" width="${960 * k}" height="${H}" fill="#000"/><rect x="${W - 960 * k}" y="0" width="${960 * k + 2}" height="${H}" fill="#000"/>`;
    if (t > sh) s += `<rect width="${W}" height="${H}" fill="#000"/><circle cx="960" cy="540" r="${(12 * (1 - ss(sh, sh + 0.3, t))).toFixed(1)}" fill="#fff"/>`;
    return s;
  } });
add({ loc: 'busStop', id: 's13_stop', freezeAt: 0, fadeIn: 0,
  seq: [{ wait: 1.2 }, { mark: 'go' }, { sfx: 'pigeon_wings', vol: 0.7 }, { sfx: 'drip', vol: 0.6, dt: 0.2 }, { sfx: 'street_amb', vol: 0.5 }, { wait: 0.2 }, { say: '157' }, { wait: 1.6 }, { say: '158' }, { say: '159' }, { say: '160' }, { say: '161', gap: 0.5 }, { say: '162' }, { say: '163' }, { mark: 'look' }, { wait: 1.6 }, { say: '164', gap: 0.4 }, { mark: 'back' }, { sfx: 'cash_rustle', vol: 0.5 }, { wait: 1.6 }, { say: '165' }, { say: '166' }, { em: 'E35', dt: 0.2 }, { wait: 0.6 }, { mark: 'walk' }, { music: 'r2_warm', vol: 0.5, fade: 2 }, { sfx: 'footstep', vol: 0.4 }, { wait: 5.0 }],
  cast: { artyom: { x: 1000, y: 990, sc: 1.15, f: -1 }, den: { x: 800, y: 990, sc: 1.15, f: 1, vis: 'E', expr: 'sly' } },
  act(t, S, F) {
    const a = S.cast.artyom, d = S.cast.den, la = lookOf('artyom'), ld = lookOf('den');
    const go = F.marks.go, lk = F.marks.look, bk = F.marks.back, wk = F.marks.walk;
    // замёрзший кадр → голубь улетает, капли падают
    if (t < go) { S.fx += at(1240, 700, 1.0, pigeon(1, -1)) + drops(0, 1250, 880, 14); d.vis = 'E'; }
    else { const u = t - go; if (u < 2) S.fx += at(1240 - u * 300, 700 - u * 380, 1.0, pigeon(Math.abs(Math.sin(u * 18)), -1)); if (u < 0.6) S.fx += drops(0, 1250, 880 + u * 160, 14); d.vis = undefined; }
    if (t < wk) {
      S.under += at(780, 990, 1.0, PR.bikeKama({}).svg) + at(600, 990, 1.0, PR.scooter());
      const r162 = sayT(F, '162');
      if (t > r162.st - 0.6 && t < r162.st + 2.4) holdFront(S, 'artyom', PR.bizcard(), { sc: 1.2, w: pulse(t, r162.st - 0.6, r162.st + 2.4) });
      else holdFront(S, 'artyom', PR.wallet({ wet: true }), { sc: 0.9 });
      a.expr = t > sayT(F, '158').st ? 'neutral' : undefined;
      d.expr = t < sayT(F, '159').st ? 'sly' : t < lk ? 'neutral' : 'fear';
      if (t > lk && t < bk) { d.f = -1; d.look = 1; d.lookY = -0.2; }
      // Дэн возвращает пачку — руки трясутся
      if (t > bk - 0.4 && t < bk + 1.4) { const kk = pulse(t, bk - 0.4, bk + 1.4); handTo(ld, S.poses.den, 'near', toLocal(a.x - 150 + Math.sin(t * 40) * 4, 760, d), kk, 'grip'); S.props.push({ who: 'den', side: 'near', svg: PR.cash({ small: true }), sc: 1.0 }); d.f = 1; }
      if (t > bk + 1.4) { d.f = 1; d.expr = 'sad'; d.lookY = 0.5; }
      if (t > sayT(F, 'E35').st) d.f = -1;
    } else {
      // идут через дорогу: Артём ведёт «Каму», Дэн катит самокат
      const u = t - wk;
      a.f = 1; d.f = 1; a.x = 860 + u * 170; d.x = 640 + u * 170;
      S.poses.artyom = M.gait(la, u * 1.3).pose; S.poses.den = M.gait(ld, u * 1.3).pose;
      pushBike(S, 'artyom', PR.bikeKama, t, { dx: 150, spin: u * 4 });
      S.under += at(d.x + 120, 990, 1.0, PR.scooter()); handTo(ld, S.poses.den, 'near', toLocal(d.x + 120 + 58, 990 - 120, d), 1, 'grip');
      a.expr = 'neutral'; d.expr = 'sad';
    }
  },
  cam: (t, sh) => { const m = sh._marks; const u = Math.max(0, t - m.walk); const k = sm(m.look - 0.3, m.look + 0.8, t) * (1 - sm(m.back - 0.6, m.back, t)); return [960 + 160 * k + u * 150, 640 - 40 * k, 1.2 + 0.3 * k]; },
  post(t, F) { const go = F.marks.go; if (t > go + 0.3) return ''; return `<rect width="${W}" height="${H}" fill="#e8f1ff" opacity="${(0.25 * (1 - ss(go, go + 0.3, t))).toFixed(2)}"/>` + vignette(0.5 * (1 - ss(go, go + 0.3, t))); } });
add({ ...bake2, id: 's13_bakery', layers: [...bake2.layers, sackL],
  seq: [{ sfx: 'cash_count', vol: 0.5 }, { wait: 0.6 }, { say: '167' }, { em: 'E36', gap: 0.4 }, { em: 'E37', par: true, dt: 0.3 }, { em: 'E38', dt: 0.1 }, { wait: 0.8 }, { say: '168' }, { say: '169', gap: 0.5 }, { mark: 'bread' }, { wait: 1.2 }, { sfx: 'coins', vol: 0.7 }, { say: '170' }, { say: '171' }, { say: '172', gap: 0.5 }, { em: 'E39', gap: 0.5 }, { wait: 1.0 }],
  cast: { ...staff(), valya: { x: 380, y: 925, sc: 0.92, f: 1, z: 918 }, artyom: { x: 1520, y: 1010, sc: 1.0, f: -1, z: 1010 }, den: { x: 1740, y: 1010, sc: 1.0, f: -1, z: 1011 } },
  act(t, S, F) {
    const n = S.cast.nikolai, a = S.cast.artyom, d = S.cast.den, k = S.cast.katya, tm = S.cast.timur, v = S.cast.valya;
    for (const id of ['katya', 'timur']) { S.cast[id].f = 1; }
    const r167 = sayT(F, '167'), e36 = sayT(F, 'E36'), e37 = sayT(F, 'E37'), e38 = sayT(F, 'E38'), br = F.marks.bread, r170 = sayT(F, '170'), e39 = sayT(F, 'E39');
    S.under += Array.from({ length: Math.min(20, Math.floor(t * 6)) }, (_, i) => at(700 + (i % 7) * 26, 730 - Math.floor(i / 7) * 10, 0.55, PR.cash({ small: true }))).join('');
    if (t < r167.en) { holdFront(S, 'nikolai', PR.cash({ small: true }), { sc: 0.9, fwd: 0.35, down: 1.4 }); S.poses.nikolai.hands.near.p && (S.poses.nikolai.hands.near.p[1] += Math.sin(t * 30) * 5); n.lookY = 0.7; n.expr = 'fear'; }
    else { n.expr = 'happy'; n.tears = t < e39.st; n.look = 1; }
    if (t > e37.st) { k.expr = 'sad'; k.tears = true; const h = headLocal('katya'); handTo(lookOf('katya'), S.poses.katya, 'near', [h[0] + 10, h[1] + 30], pulse(t, e37.st, e37.en + 0.4), 'flat'); }
    if (t > e38.st) { tm.expr = 'joy'; const h = headLocal('timur'); handTo(lookOf('timur'), S.poses.timur, 'near', [h[0] + 10, h[1] - 40], pulse(t, e38.st, e38.st + 0.8, 0.15), 'flat'); }
    v.look = 1; v.expr = t > e36.st ? 'happy' : 'neutral';
    d.expr = 'guilt'; d.lookY = 0.4;
    // буханка на прилавке
    if (t > br - 0.6) { if (t < br) { holdFront(S, 'nikolai', PR.borodinsky(), { sc: 1.0, fwd: 0.4 }); } else S.props.push({ x: 1300, y: 726, sc: 1.0, svg: PR.borodinsky() }); }
    if (t > br) S.props.push({ x: 1395, y: 712, sc: 1.0, svg: PR.priceSmall({ price: '52 ₽' }) });
    // монеты
    if (t > r170.st - 0.5) { S.props.push({ x: 1360, y: 732, sc: 1.2, svg: PR.coins() }); handTo(lookOf('artyom'), S.poses.artyom, 'near', toLocal(1370 + Math.sin(t * 8) * 10, 724, a), pulse(t, r170.st - 0.5, r170.en + 0.2), 'point'); a.lookY = 0.5; }
    if (t > r170.en - 0.6) a.expr = 'surprise';
    if (t > sayT(F, '172').st) { a.lookY = 0; a.look = -1; a.expr = 'neutral'; }
    if (t > e39.st - 0.2) a.exprLock = 'happy';
  },
  cam: (t, sh) => { const v = SV(sh); const k0 = 1 - sm(sayT(v, '167').en, sayT(v, '167').en + 1, t); const k = pulse(t, sayT(v, '170').st - 0.6, sayT(v, '170').en + 0.6, 0.5); const k3 = sm(sayT(v, 'E39').st - 0.5, sayT(v, 'E39').st + 0.8, t); return [1100 - 200 * k0 + 260 * k + 380 * k3, 600 + 60 * k0 + 70 * k - 60 * k3, 1.15 + 0.5 * k0 + 0.6 * k + 0.6 * k3]; } });
const kit2 = { loc: 'kitchen', locOpt: { table: false }, grade: 'r2', layers: [{ z: 800, svg: LOC.parts.kitchenTable() }] };
add({ ...kit2, id: 's13_kitchen', seq: [{ music: 'finale_warm', vol: 0.45, fade: 2 }, { sfx: 'zipper', vol: 0.4, dt: 0.5 }, { wait: 1.6 }, { say: '173' }, { mark: 'env' }, { wait: 1.2 }, { say: '174', gap: 0.5 }, { say: '175', gap: 0.6 }, { say: '176', dt: 0.3 }, { wait: 1.0 }],
  cast: { igor: { x: 640, y: 990, sc: 1.0, f: 1, z: 990 }, artyom: { x: 990, y: 975, sc: 0.95, f: -1, pose: 'sit', seat: 230, z: 702 }, natasha: { x: 1190, y: 975, sc: 0.9, f: -1, pose: 'sit', seat: 220, z: 703 }, sonya: { x: 800, y: 975, sc: 0.95, f: 1, pose: 'sit', seat: 250, z: 701 } },
  act(t, S, F) {
    const ig = S.cast.igor, a = S.cast.artyom, na = S.cast.natasha; const ev = F.marks.env;
    ig.look = 1; ig.expr = 'neutral';
    if (t < ev + 0.4) holdFront(S, 'igor', PR.envelope(), { sc: 0.9, fwd: 0.6, down: 0.9, w: sm(1.0, 1.6, t) });
    else { holdFront(S, 'artyom', PR.envelope(), { sc: 0.9, both: true, fwd: 0.4, down: 1.0, w: sm(ev + 0.3, ev + 0.7, t) }); a.lookY = 0.5; }
    if (t > ev - 0.3 && t < ev + 0.6) handTo(lookOf('artyom'), S.poses.artyom, 'near', toLocal(ig.x + 160, 620, a), pulse(t, ev - 0.3, ev + 0.6), 'grip');
    a.look = -1; a.expr = t > ev ? 'neutral' : 'surprise';
    na.expr = t > sayT(F, '173').st + 1 ? 'surprise' : 'neutral'; na.look = -1;
    if (t > sayT(F, '175').en) { ig.expr = 'happy'; a.exprLock = 'happy'; }
  },
  cam: (t, sh) => { const r176 = sayT(SV(sh), '176'); const k = sm(r176.st, r176.st + 3, t); return [900 + 80 * k, 560 - 20 * k, 1.1 + 0.4 * k]; } });

// ===================== ЭПИЛОГ =====================
add({ loc: 'street', grade: 'r2', id: 's14_ride', seq: [{ music: 'razvilka_box', vol: 0.8, fade: 1.5 }, { sfx: 'birds', vol: 0.5 }, { sfx: 'bike_roll', vol: 0.5 }, { wait: 1.0 }, { em: 'E40' }, { wait: 1.6 }],
  cast: { artyom: { x: -200, y: 1005, sc: 1.1, f: 1 } },
  act(t, S, F) { const D = F.dur; const x = -200 + 2300 * (t / D); ride(S, 'artyom', PR.bikeKama, x, 1005, 1.0, 1, t, {}); const a = S.cast.artyom; a.exprLock = 'happy'; if (Math.abs(x - 940) < 260) { a.look = -0.5; S.poses.artyom.head.turn = -0.4; } },
  cam: (t, sh) => [960 + (t / sh.dur - 0.5) * 600, 620, 1.1] });
const epiL = { loc: 'street', grade: 'r1', fade: 3, cast: { artyom: { x: 600, y: 1005, sc: 1.1, f: 1, expr: 'sad' } },
  act(tt, S, F) { ride(S, 'artyom', PR.bikeStorm, 600, 1005, 1.0, 1, 0, { moving: false }); S.cast.artyom.look = 1; S.fx += rain(tt, [0, 0, W, H], 120); if (tt > F.marks.nod + 0.5) S.cast.artyom.lookY = 0.6; }, cam: halfLike(700, 'L') };
const epiR = { loc: 'street', grade: 'r2', cast: { artyom: { x: 1300, y: 1005, sc: 1.1, f: -1, expr: 'neutral' } },
  act(tt, S, F) { ride(S, 'artyom', PR.bikeKama, 1300, 1005, 1.0, -1, 0, { moving: false }); const a = S.cast.artyom; a.look = 1; const nd = F.marks.nod; if (tt > nd && tt < nd + 0.8) S.poses.artyom.head.nod = 12 * Math.sin((tt - nd) / 0.8 * Math.PI); if (tt > nd) a.exprLock = 'happy'; }, cam: halfLike(1260, 'R') };
function halfLike(cx, side) { return [cx + (side === 'L' ? 240 : -240), 620, 1.2]; }
add({ id: 's14_split', seq: [{ sfx: 'crack_split', vol: 0.5 }, { wait: 2.6 }, { mark: 'nod' }, { wait: 2.2 }, { mark: 'fade' }, { wait: 2.4 }, { mark: 't1' }, { say: '177', dt: 0.4 }, { wait: 1.2 }, { mark: 't2' }, { say: '178', dt: 0.3 }, { wait: 2.8 }],
  render(t, F) {
    const fd = F.marks.fade, t1 = F.marks.t1;
    let s = split(epiL, epiR, t, F, 960, { id: 'e', grow: ss(0, 1.0, t), glow: 0.5 * (1 - ss(fd, fd + 1.5, t)) });
    if (t > fd) s = `<g>${s}</g><g opacity="${ss(fd, fd + 2, t).toFixed(2)}"><rect width="${W}" height="${H}" fill="#000"/>${renderScene({ ...epiR, cam: [960, 620, 1.1] }, t, F)}</g>`;
    // титры
    const k = ss(t1 - 0.8, t1, t);
    if (k > 0) s += `<rect width="${W}" height="${H}" fill="#0b0a10" opacity="${(0.85 * k).toFixed(2)}"/>`;
    const r177 = sayT(F, '177'), r178 = sayT(F, '178');
    s += titleCard('Ты тоже каждый день стоишь на развилке.', 'Просто не всегда это замечаешь.', t, r177.st - 0.2, F.marks.t2 + 0.2, { size: 58 });
    s += titleCard('ЕСЛИ БЫ ТЫ ПОСТУПИЛ ИНАЧЕ', '', t, r178.st - 0.2, F.dur - 0.1);
    return s;
  } });

// ===================== ПОСЛЕ ТИТРОВ =====================
add({ loc: 'yard', grade: 'r2', id: 's15_post', seq: [{ music: null, fade: 1 }, { sfx: 'birds', vol: 0.5 }, { wait: 1.4 }, { em: 'E41' }, { say: '179', gap: 0.3 }, { say: '180', gap: 0.4 }, { mark: 'fly' }, { sfx: 'pigeon_wings', vol: 0.8 }, { wait: 1.6 }],
  cast: { sonya: { x: 900, y: 1010, sc: 1.15, f: 1, pose: 'squat', depth: 0.5 } },
  act(t, S, F) {
    const so = S.cast.sonya, fl = F.marks.fly;
    S.under += `<ellipse cx="940" cy="1015" rx="260" ry="34" fill="#e8d6a0" stroke="#2b2320" stroke-width="3"/>`;
    const up = sm(0.6, 1.3, t);
    if (up > 0) { S.poses.sonya = M.lerp(S.poses.sonya, M.idle(lookOf('sonya'), t, 1), up); holdFront(S, 'sonya', PR.coins(), { sc: 0.7, fwd: 0.5, down: 0.1 * (1 - up) - 0.3 * up }); }
    so.lookY = -0.6; so.expr = t > sayT(F, 'E41').st ? 'sly' : 'surprise';
    // голубь замер в воздухе
    if (t < fl) S.fx += at(1240, 520, 1.1, pigeon(1, -1)); else S.fx += at(1240 + (t - fl) * 600, 520 - (t - fl) * 300, 1.1, pigeon(Math.abs(Math.sin(t * 18)), 1));
    if (t > sayT(F, '179').en) so.look = 1;
  },
  cam: { from: [960, 640, 1.2], to: [1000, 600, 1.3] }, fadeOut: 1.0 });

module.exports = { SHOTS2 };
