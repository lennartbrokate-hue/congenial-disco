// koerper.js – Rumpf, Beine, Arme und Rüstungen. Einmal am Menschen gezeichnet (Einheiten: 100 = Mensch) und mit
// den Körpermaßen aus figur.js auf jedes Volk umgerechnet. Reihenfolge z (vorn) und zb (hinten): größer liegt oben.
import { eck, zus, band, lage, entlang, kasten, abb } from './formen.js';
import { emblem } from './embleme.js';
import { NEBEN } from './waffen.js';

export const RUESTUNGEN = { waffenrock: 'Waffenrock', platte: 'Plattenrüstung', leder: 'Lederrüstung', wams: 'Wams', robe: 'Robe', fell: 'Fell und Gurt' };

const D = (f, r, o = {}) => ({ f, r, ...o });
const STRICH = 2.9; // Breite schwarzer Fugen in Einheiten

// Beine (linkes Bein vom Betrachter aus, Fuß zeigt nach links)
const SCHENKEL = eck([-14.6, 52], [-1.4, 52], [-2.4, 34], [-4, 25], [-14.6, 25], [-17, 37]);
const SCHIENE = eck([-14.6, 29], [-8.6, 36.6], [-2.6, 29], [-4.4, 17], [-6, 7], [-14.4, 7], [-16, 18]);
const SCHIENE_KURZ = eck([-15.4, 30], [-8.6, 38], [-2, 30], [-3.6, 14], [-4.4, 0], [-22.4, 0], [-22, 7], [-15.6, 13], [-16.8, 21]); // Schiene und Schuh in einem Stück
const SCHUH = eck([-14.6, 9.6], [-5.8, 9.6], [-5, 0], [-22.4, 0], [-21.4, 4.6]);
const STIEFEL = eck([-15.8, 28], [-3.2, 28], [-4.4, 14], [-5, 0], [-22.4, 0], [-21.4, 5], [-14.8, 9.8], [-16.2, 18]);
const STULPE = eck([-17.4, 30.4], [-1.6, 30.4], [-2.4, 22.6], [-16.8, 22.6]);
const FELLSTULPE = eck([-17, 28.6], [-2.4, 28.6], [-1.8, 17.4], [-5.2, 20.4], [-8.4, 12.8], [-11.4, 18.8], [-14.8, 12.8], [-18, 19.4]);
const KRALLEN = eck([-14.8, 22], [-5.6, 22], [-5, 9], [-4, 0], [-9.6, 0], [-10.8, 4], [-12.6, 0], [-16.6, 0], [-17.4, 4.2], [-19.4, 0], [-23.8, 0], [-19.8, 8.2], [-14.8, 12]);
const ZEHEN = eck([-14.8, 22], [-5.2, 22], [-4.4, 8], [-3.6, 0], [-22.8, 0], [-22.6, 4.6], [-15.4, 11]);
const HUF = eck([-14.4, 9.6], [-5.6, 9.6], [-3, 0], [-19.6, 0], [-17.4, 6]);
const FESSEL = eck([-15.4, 27], [-4.4, 27], [-4.6, 17], [-3.4, 7.4], [-7, 10], [-9.8, 5.4], [-13, 10], [-17, 6.4], [-15.6, 17]);

/** Alle Teile des Körpers. U rechnet vom Menschen auf das Volk um, G ist die Haltung (figur.js). */
export function koerper(sp, K, G, U) {
  const P = [], { W, B, R, X, Y } = U, r = sp.ruestung, T = (z, zb, f, rr, o = {}) => P.push({ z, zb, f, r: rr, ...o });
  const fein = K.h > 90, gross = !!K.gross, dick = gross ? 3.6 : STRICH;
  const punkt = ([x, y]) => [x * X(y), Y(y)], L = (pts, b = dick) => D(band(pts.map(punkt), b, { gerade: true, stumpf: true }), 'linie', { s: b });
  const knochen = sp.volk === 'skelett', echse = sp.volk === 'echse';
  if (K.stein) return stein(sp, K, G, U);

  // --- Arme -----------------------------------------------------------------
  const arm = (s) => (s < 0 ? { S: G.rS, E: G.rE, H: G.rH, vorn: G.rVorn } : { S: G.lS, E: G.lE, H: G.lH, vorn: G.lVorn });
  const glied = (s, p, q, d, ...pts) => { const A = arm(s); return entlang(A[p], A[q], s, ...pts.map(([e, u, v]) => [e, u * d, v * d])); };
  const zA = (s, z, zb, vorne) => (arm(s).vorn ? [z + 3, vorne] : [z, zb]); // Hände vor dem Körper liegen über Waffe und Schulterstück
  const oberarm = (s, rolle, q = 1) => T(47, arm(s).vorn ? 30 : 32, glied(s, 'S', 'E', K.arm * q, [0, -1, -4.4], [0, -1, 4.6], [1, 1.6, 4.6], [1, 1.6, -4.4]), rolle);
  const unterarm = (s, rolle, o = {}) => T(...zA(s, 49, 31, 9), glied(s, 'E', 'H', K.arm, [0, -2.4, -5], [0, -2.8, 6], [1, -4, 5], [1, -3.6, -4.8]), rolle, o);
  const hand = (s, rolle, o = {}) => T(...zA(s, 50, 30, 10), glied(s, 'E', 'H', K.hand, [1, -5.2, -5], [1, -5.2, 5.4], [1, 3, 5.6], [1, 5.6, 2.6], [1, 5.6, -3.4], [1, 2.2, -5.4]), rolle, o);
  /** Schulterstück: Punkte [x nach außen, y] um das Gelenk, dreht mit dem gehobenen Arm mit. */
  const schulter = (s, f, rolle, o = {}, q = 1) => {
    const { S, E } = arm(s), w = (Math.atan2(s * (E[0] - S[0]), S[1] - E[1]) * 180) / Math.PI, d = Math.max(-6, (w - 14) * 0.42), g = K.arm ** 0.86 * q;
    const M = (x) => lage(abb(x, ([a, b]) => [a * s, b]), S[0], S[1], s * d, g);
    T(o.z || 51, sp.ruecken === 'umhang' ? 63 : 36, M(f), rolle, { b: (o.b || []).map((t) => ({ ...t, f: M(t.f), s: t.s ? t.s * g : 0 })), l: o.l });
  };
  const KAPPE = eck([-9, 6], [-0.4, 7], [7.6, 1], [9.8, -9], [1.2, -11.6], [-7.6, -5]);
  const DELTA = eck([-10.6, 7], [-3, 8], [4.4, 3.6], [6.6, -4.4], [2, -8.4], [-5.4, -5.8]);

  // --- Beine ----------------------------------------------------------------
  const beide = (fn) => { fn(-1); fn(1); };
  const schenkel = (rolle) => beide((s) => T(8, 8, B(s, SCHENKEL), rolle));
  /** Füße und Unterschenkel; art: schiene, stiefel, fell oder bloss. */
  const fuesse = (art, stulpe) => beide((s) => {
    const F = (z, f, rolle, o) => T(z, z, B(s, f), rolle, { fuss: 1, ...o });
    if (K.hufe) { F(9, HUF, art === 'schiene' ? 'metall' : 'holz'); F(11, art === 'schiene' ? SCHIENE : FESSEL, art === 'schiene' ? 'metall' : 'haut'); return; }
    if (art === 'schiene') { if (fein) { T(10, 10, B(s, SCHIENE), 'metall'); F(12, SCHUH, 'metall'); } else F(10, SCHIENE_KURZ, 'metall'); return; }
    if (echse || (art === 'bloss' && sp.volk === 'troll') || sp.volk === 'halbling' || (knochen && art !== 'stiefel')) {
      F(10, echse ? KRALLEN : ZEHEN, 'haut', { v: gross ? [D(zus(...[-17.6, -12.2].map((x) => B(s, kasten(x - 0.7, -1, x + 0.7, 3.6)))), 'linie')] : [] });
      if (stulpe && sp.volk !== 'halbling') T(13, 13, B(s, stulpe), 'akzent');
      return;
    }
    F(10, STIEFEL, 'leder');
    if (stulpe) T(13, 13, B(s, stulpe), 'akzent');
  });

  // --- Gürtel ---------------------------------------------------------------
  const guertel = (rolle = 'leder') => {
    const y = (Y(57.5) + Y(51.5)) / 2, h = (Y(57.5) - Y(51.5)) / 2, q = Math.max(1, X(54.5) ** 0.6);
    const buegel = q > 1.4 ? [D(lage(eck([-5.6, h + 1], [5.6, h + 1], [5.6 * 1.3, 0], [4.8, -h - 1], [-4.8, -h - 1], [-5.6 * 1.3, 0]), 0, y, 0, q * 0.74, 1), 'metall', { l: 0.9, frei: 1 }), D(lage(eck([-1.5, 0], [1.5, 0], [1.5, -9], [-1.5, -9]), 0, y), 'linie', { s: 3 })] : [D(lage(kasten(-3.6, -h, 3.6, h), 0, y, 0, q, 1), 'metall')];
    T(24, 24, W(eck([-9.4, 58], [9.4, 57.6], [10.4, 50.8], [-10.4, 51.2])), rolle, { v: buegel });
  };
  const kragen = (rolle) => T(22, 38, W(eck([-9.4, 81], [-0.6, 77.4], [8.6, 81], [11, 76], [0.6, 69.8], [-11.4, 75.4])), rolle, { nur: 'v' });
  const BRUST = eck([-12.4, 77.4], [-4, 79], [5, 79.4], [12, 78.2], [13.9, 70.4], [9.4, 61.4], [8, 53.4], [-8, 53.4], [-9.4, 61.6], [-14, 69.8]);
  const rueckgrat = L([[0, 79], [0, 58]]);
  // Ein Zeichen braucht rund 16 Einheiten Platz, damit es druckbar bleibt – auf der Brust ist das zu eng.
  // Deshalb hängt es auf einer breiten Stoffbahn vom Gürtel bis zu den Knien (nicht bei kleinen Völkern und nicht hinter einem Schild, der es schon trägt).
  const zeichen = !!emblem(sp.emblem, 0, 0, 9, 9) && Y(50.6) - Y(25) > 17 && !(NEBEN[sp.neben] || {}).schild;
  const bahn = (z) => { const breit = 14.8, unten = 21.6; T(z, z, R(eck([-breit * 0.86, 55], [breit * 0.86, 55], [breit, 40], [breit * 1.1, unten + 2.6], [0, unten - 2], [-breit * 1.1, unten + 2.6])), 'stoff',
    { v: [D(emblem(sp.emblem, (G.fR - G.fL) * 0.12, (Y(unten) + Y(50.6)) / 2, breit * X(38) - 4.4, (Y(50.6) - Y(unten)) / 2 - 4.4), 'zeichen')] }); }; // 1,5 Kontur und 2,9 Stoff bleiben rundum frei

  if (r === 'waffenrock' || r === 'platte') {
    const rock = [eck([1.4, 53.8], [10.4, 53], [15.8, 39], [21.4, 25.4], [13, 28.8], [4.4, 24.4], [3, 38]), eck([-10.4, 53.8], [-0.4, 53.8], [-1.4, 38], [-1.2, 25.4], [-9, 29.6], [-18, 26.2], [-14.6, 41])];
    schenkel(r === 'platte' ? 'metall' : 'hose'); fuesse('schiene');
    if (r === 'waffenrock') {
      for (const f of rock) T(18, 18, R(f), 'stoff', { nur: zeichen ? 'h' : undefined });
      if (zeichen) bahn(18);
      T(20, 20, W(BRUST), 'metall', { h: [rueckgrat] });
      if (fein) kragen('metall');
    } else {
      // Beintaschen: je Seite eine Platte mit Fuge, dazwischen ein Streifen Stoff
      T(17, 17, R(eck([-5.4, 54], [5.4, 54], [6.6, 31], [0.4, 25], [-6.6, 30])), 'stoff');
      for (const s of [-1, 1]) T(18, 18, R(abb(eck([-12, 54], [-3.4, 54], [-4.6, 37.4], [-10.6, 33.4], [-18.6, 38.4]), ([x, y]) => [x * -s, y])), 'metall', { b: fein ? [L([[s * 1, 44.6], [s * 24, 44.6]])] : [] });
      if (zeichen) bahn(19);
      T(20, 20, W(BRUST), 'metall', { v: [L([[-15, 66.4], [0, 60.6], [15, 66.4]]), ...(fein ? [L([[0, 80], [0, 62]])] : [])], h: [rueckgrat, ...(fein ? [L([[-15, 63], [0, 66.6], [15, 63]])] : [])] });
      if (fein) kragen('akzent');
    }
    guertel('linie');
    for (const s of [-1, 1]) {
      oberarm(s, r === 'platte' ? 'metall' : 'hose'); unterarm(s, 'metall'); hand(s, 'metall');
      if (r === 'platte') schulter(s, eck([-9, 7], [0.4, 8.6], [9, 3], [12, -9.4], [2, -14.6], [-7.6, -5.4]), 'metall', { b: [D(eck([-9, -4.4], [1.6, -8], [14, -3.4], [14, -18], [-9, -18]), 'akzent'), D(band([[-10, -3.2], [1.4, -6.6], [14, -2]], STRICH, { gerade: true, stumpf: true }), 'linie', { s: STRICH })] }, 1.08);
      else schulter(s, KAPPE, 'metall');
    }
  } else if (r === 'leder' || r === 'wams') {
    schenkel('hose'); fuesse('stiefel', STULPE);
    if (r === 'leder') {
      T(16, 16, R(eck([-7, 54], [7, 54], [7, 31], [0, 27], [-7, 31])), 'stoff');
      for (const s of [-1, 1]) T(18, 18, R(abb(eck([-12.6, 54], [-4.6, 54], [-5.6, 34.6], [-11.6, 31], [-18, 36.6]), ([x, y]) => [x * -s, y])), 'leder');
      if (zeichen) bahn(19);
      T(20, 20, W(BRUST), 'leder', { v: [L([[0, 72], [0, 57]])], h: [rueckgrat] });
      T(22, 38, W(eck([-10, 82], [10, 82], [12.6, 75.6], [3, 70], [-4.4, 71.4], [-12.6, 76.4])), 'akzent');
    } else {
      T(18, 18, R(eck([-10, 54], [10, 54], [17, 31.4], [8, 28], [1.6, 32.4], [1.4, 46], [-1.4, 46], [-1.6, 32.4], [-8, 28], [-17, 31.4])), 'stoff', { nur: zeichen ? 'h' : undefined });
      if (zeichen) bahn(18);
      T(20, 20, W(BRUST), 'stoff', { v: [L([[0, 68], [0, 57]])], h: [rueckgrat] });
      T(22, 38, W(eck([-7.4, 82], [7.4, 82], [0, 65.4])), knochen ? 'haut' : 'hell', { nur: 'v' });
    }
    guertel();
    for (const s of [-1, 1]) {
      oberarm(s, r === 'leder' ? 'stoff' : 'hell', r === 'wams' ? 1.12 : 1); unterarm(s, 'leder'); hand(s, 'haut');
      if (r === 'leder') schulter(s, KAPPE, 'leder', {}, 0.96);
      else schulter(s, eck([-9, 6], [-0.6, 6.6], [6, 1.4], [7.4, -5.8], [-6.6, -4.6]), 'stoff', {}, 0.94);
    }
  } else if (r === 'robe') {
    fuesse('stiefel');
    T(18, 18, R(eck([-9.6, 56], [9.6, 56], [13.4, 40], [18.4, 18], [24.4, 0], [-21.4, 0], [-17.4, 18], [-13, 40])), 'stoff', {
      v: zeichen ? [] : [D(R(eck([-4.4, 60], [4.4, 60], [6, 32], [8.6, -2], [-8.6, -2], [-6, 32])), 'akzent', { l: 1 })], h: [L([[-4.6, 46], [-7.6, 0]]), L([[4.6, 46], [8.6, 0]])] });
    if (zeichen) T(19, 19, R(eck([-8.6, 55], [8.6, 55], [12.6, 32], [15.6, -2], [-15.6, -2], [-12.6, 32])), 'akzent', { nur: 'v', v: [D(emblem(sp.emblem, (G.fR - G.fL) * 0.12, Y(26), 13.8 * X(26) - 4.4, 12 * Y(50) / 50), 'zeichen')] });
    T(20, 20, W(BRUST), 'stoff', { v: [D(W(eck([-4.4, 82], [4.4, 82], [4.4, 50], [-4.4, 50])), 'akzent', { l: 1 })], h: [rueckgrat] });
    T(22, 38, W(eck([-9.6, 82.4], [-2.6, 76.6], [2.6, 76.6], [9.6, 82.4], [12.4, 77], [3.4, 70.4], [-3.4, 70.4], [-12.4, 77])), 'akzent');
    guertel();
    for (const s of [-1, 1]) {
      const d = K.arm;
      T(...zA(s, 47, 32, 9), glied(s, 'S', 'E', d, [0, -5, -5], [0, -4, 6.4], [1, 2, 6.4], [1, 2, -5]), 'stoff');
      T(...zA(s, 49, 31, 10), glied(s, 'E', 'H', d, [0, -4, -5.4], [0, -4, 6.4], [1, -1.4, 11.4], [1, 2.6, 9.4], [1, -1.4, -8.4], [1, -5, -7.6]), 'stoff', { b: fein ? [D(glied(s, 'E', 'H', d, [1, -6, 16], [1, 8, 16], [1, 8, -14], [1, -6, -14]), 'akzent', { l: 1 })] : [] });
      T(...zA(s, 50, 30, 10.5), glied(s, 'E', 'H', K.hand, [1, -4, -4.8], [1, -4, 5], [1, 3, 5.2], [1, 5.6, 2.6], [1, 5.6, -3.2], [1, 2.2, -5]), 'haut');
    }
  } else { // Fell und Gurt
    schenkel(knochen || echse || K.hufe ? 'haut' : 'hose'); fuesse(sp.volk === 'troll' ? 'bloss' : 'stiefel', FELLSTULPE);
    const RUMPF = eck([-6.6, 81.4], [6.6, 81.4], [13.4, 78], [14.6, 70], [11.4, 61.4], [9.4, 52.6], [-9.4, 52.6], [-11.4, 61.4], [-14.6, 70], [-13.4, 78]);
    if (knochen) {
      const rippe = (s, y, b) => [[s * 1.7, y], [s * b, y - 1.4], [s * (b + 0.8), y - 5], [s * 1.7, y - 3.6]];
      const f = zus(...[[76.6, 11], [70.2, 11.4], [63.8, 9.4]].flatMap(([y, b]) => [eck(...rippe(-1, y, b)), eck(...rippe(1, y, b))]), kasten(-1.8, 50, 1.8, 80));
      T(20, 20, W(RUMPF), 'linie', { l: 0, b: [D(W(f), 'haut')] });
    } else {
      T(20, 20, W(RUMPF), 'haut', { v: [L([[-15, 67.4], [-6, 63.6], [0, 65.6], [6, 63.6], [15, 67.4]]), L([[0, 82], [0, 56]])], h: [L([[0, 82], [0, 56]]), ...(fein ? [L([[-15, 66], [-6.4, 63], [0, 66]]), L([[15, 66], [6.4, 63], [0, 66]])] : [])] });
    }
    // Schurz aus Stoff zwischen zwei Fellstücken
    for (const s of [-1, 1]) T(17, 17, R(abb(eck([-12, 56], [-3, 56], [-4.6, 38.6], [-7.4, 42], [-10, 34], [-13.8, 39.4]), ([x, y]) => [x * -s, y])), 'akzent');
    T(18, 18, R(eck([-4.6, 54], [4.6, 54], [6.2, 36.4], [3, 27], [0.3, 32.4], [-3.2, 25], [-6.2, 35])), 'stoff');
    guertel();
    for (const s of [-1, 1]) {
      oberarm(s, 'haut'); unterarm(s, 'leder', { b: gross || K.arm > 1.3 ? [D(glied(s, 'E', 'H', K.arm, [0, 5.4, -9], [0, 5.4, 9], [0, 7.4, 9], [0, 7.4, -9]), 'linie', { s: 2.8 })] : [] }); hand(s, 'haut');
      if (s > 0) schulter(s, DELTA, 'haut');
      else if (['ork', 'goblin', 'troll', 'daemon'].includes(sp.volk)) {
        const g = K.arm > 1 ? 1 : 1.1;
        schulter(s, eck([-1.3, 5.4], [6.3, 17.3], [6.8, 1.8]), 'metall', { z: 50.8 }, g); schulter(s, eck([4.9, 2.8], [16.3, 3.9], [7.9, -8.5]), 'metall', { z: 50.9 }, g);
        schulter(s, eck([-10.8, 6.8], [-3.8, 8.9], [3.9, 5.6], [8.2, -2.1], [6.5, -8.3], [-0.6, -7], [-7.3, -2.8]), 'metall', {}, g);
      } else schulter(s, eck([-10, 7], [-2, 9.4], [6.4, 5.4], [11, -2.4], [12.4, -10.4], [7.4, -7.4], [5, -14.4], [0.6, -8.8], [-4, -12.6], [-6.6, -5.4]), 'akzent');
    }
  }
  // Hals: verbindet Kopf und Rumpf, liegt im Schatten
  T(19, 37, eck([-6.4 * X(80), Y(76)], [6.4 * X(80), Y(76)], [5.4, K.kY], [-5.4, K.kY]), 'linie', { l: 0 });
  return P;
}

/** Steingolem: kantige Blöcke, breite Risse, leuchtende Rune, Moos auf den Schultern. */
function stein(sp, K, G, U) {
  const P = [], { B } = U, T = (z, zb, f, r, o = {}) => P.push({ z, zb, f, r, ...o });
  const riss = (...pts) => D(band(pts, 3.4, { gerade: true, stumpf: true }), 'linie', { s: 3.4 });
  for (const s of [-1, 1]) {
    T(8, 8, B(s, eck([-15.6, 50], [-1.6, 50], [-3, 27], [-15.6, 27], [-18, 38])), 'haut');
    T(10, 10, B(s, eck([-15.8, 29], [-8.6, 33], [-3, 29], [-3.6, 12], [-4, 0], [-21, 0], [-20.6, 7], [-15.6, 12])), 'haut', { fuss: 1 });
    const A = s < 0 ? { S: G.rS, E: G.rE, H: G.rH, v: G.rVorn } : { S: G.lS, E: G.lE, H: G.lH, v: G.lVorn }, M = (f) => lage(abb(f, ([x, y]) => [x * s, y]), A.S[0], A.S[1], 0, 1);
    T(47, A.v ? 8 : 30, entlang(A.S, A.E, s, [0, 0, -9], [0, 0, 10], [1, 2, 10], [1, 2, -9]), 'haut');
    T(A.v ? 52 : 49, A.v ? 9 : 31, entlang(A.E, A.H, s, [0, -4, -11], [0, -6, 9], [0, 4, 14], [1, -6, 13], [1, -4, -11]), 'haut', { b: [D(entlang(A.E, A.H, s, [0, 9, 2], [0, 11, 16], [0, 14.4, 16], [0, 12.4, 2]), 'linie')] });
    T(A.v ? 53 : 50, A.v ? 10 : 32, entlang(A.E, A.H, s, [1, -9, -11], [1, -10, 11], [1, 5, 13], [1, 12, 7], [1, 12, -7], [1, 4, -12]), 'haut', { b: [D(entlang(A.E, A.H, s, [1, 2, -1.7], [1, 14, -1.7], [1, 14, 1.7], [1, 2, 1.7]), 'linie')] });
    T(51, 36, M(eck([-17, 10], [-6, 17], [8, 15], [17, 4], [19, -11], [3, -15], [-12, -8])), 'haut', { b: [D(M(eck([-20, 9], [-12, 6], [-6, 9.4], [0, 4], [6, 8], [12, 1], [22, 6], [14, 26], [-14, 26])), 'haar', { l: 1 })] });
  }
  const e = emblem(sp.emblem === 'kein' ? 'flamme' : sp.emblem, 0, K.sY - 21, 15, 15);
  T(20, 20, eck([-28, 114], [-8, 118], [14, 116], [31, 109], [37, 92], [31, 76], [20, 64], [-17, 63], [-30, 75], [-36, 94]), 'haut', { v: [D(e, 'akzent', { l: 1.1 })], h: [riss([-22, 112], [-12, 98], [-20, 84]), riss([9, 64], [16, 80], [6, 94], [14, 110])] });
  T(16, 16, eck([-24, 68], [23, 69], [27, 58], [16, 46], [-14, 45], [-27, 57]), 'haut', { b: [riss([-4, 70], [2, 58], [-5, 44])] });
  T(19, 37, eck([-14, 108], [14, 108], [10, K.kY], [-10, K.kY]), 'linie', { l: 0 });
  return P;
}
