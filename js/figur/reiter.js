// reiter.js – Geschirr der Tiere (Halsband, Sattel, Wappendecke, Panzer) und alles, was ein Reiter statt Beinen und Rock
// der stehenden Figur bekommt. Das Tier steht seitlich, der Oberkörper des Reiters schaut nach vorn:
// So passen Köpfe, Waffen und Rüstungen aller Völker unverändert.
import { eck, zus, band, lage, abb, kasten4, spiegel } from './formen.js';
import { emblem } from './embleme.js';
import { kette } from './tiere.js';

export const GESCHIRR = { nichts: 'Nichts', halsband: 'Halsband', sattel: 'Sattel', decke: 'Wappendecke', panzer: 'Panzer' };
const D = (f, r, o = {}) => ({ f, r, ...o });
const strich = (pts, b = 2.9) => band(pts, b, { gerade: true, stumpf: true });
const paar = (f) => zus(f, spiegel(f));

/**
 * Rückenlinie (von hinten nach vorn), Saum und Kopfstücke je Tier, in denselben Einheiten wie tiere.js. hals: Band am Hals
 * [oben, unten], zaum: Riemen um das Genick gezeichnet, stirn: Platte auf der Stirn.
 */
const MASSE = {
  pferd: { oben: [[-47, 80], [-41, 96], [-25, 101], [-6, 96], [12, 98], [27, 104], [43, 93], [49, 74]], saum: 38, panzer: 58, hals: [[33, 128], [60, 108]], zaum: [[[-2, 14], [4, -17]], [[20, -21], [30, -11]]], stirn: [[3, 13], [10, 13], [27, -13], [22, -16], [9, 1]] },
  wolf: { oben: [[-41, 46], [-36, 60], [-23, 64], [-6, 61], [10, 62], [27, 66], [40, 57], [43, 42]], saum: 20, panzer: 30, hals: [[22, 74], [44, 40]], zaum: [[[-6, 15], [-3, -20]], [[20, 7], [19, -11]]], stirn: [[-2, 15], [7, 14], [15, 7], [27, 4], [26, 0], [12, 1.4], [0, 9]] },
  baer: { oben: [[-59, 48], [-57, 67], [-43, 78], [-22, 80], [-2, 78], [14, 86], [31, 87], [45, 76], [49, 56]], saum: 22, panzer: 30, hals: [[32, 88], [48, 38]], zaum: [[[2, 18], [2, -20]], [[17, 6], [15, -16]]], stirn: [[-6, 17], [2, 19], [12, 14], [24, 4], [22, 0], [12, 3], [0, 9]] },
  wildschwein: { oben: [[-50, 38], [-50, 53], [-37, 63], [-16, 66], [4, 72], [22, 76], [40, 67], [49, 50]], saum: 19, panzer: 27, hals: [[24, 78], [40, 28]], zaum: [[[2, 15], [2, -24]], [[24, 0], [20, -24]]], stirn: [[2, 16], [12, 12], [27, -2], [38, -9], [36, -14], [20, -4], [6, 6]] },
  hirsch: { oben: [[-44, 70], [-40, 86], [-25, 91], [-6, 87], [10, 88], [25, 93], [38, 83], [44, 66]], saum: 34, panzer: 52, hals: [[28, 112], [54, 98]], zaum: [[[2, 11], [8, -11]], [[17, -14], [24, -3]]], stirn: [[2, 12], [8, 12], [17, 3], [27, -4], [23, -7], [12, 0]] },
  loewe: { oben: [[-50, 48], [-45, 64], [-29, 69], [-8, 65], [10, 65], [25, 68], [37, 58], [40, 42]], saum: 20, panzer: 30, hals: null, zaum: [[[-1, 17], [2, -18]], [[16, 9], [14, -17]]], stirn: [[-4, 18], [6, 18], [15, 10], [24, 6], [22, 2], [12, 6], [0, 11]] },
};

/** Geschirr auf ein fertiges Tier legen. T: Ergebnis von baueTier, o: { geschirr, emblem, reiter }. Liefert zusätzliche Teile. */
export function geschirr(id, T, o) {
  const P = [], g = o.geschirr, M = MASSE[id];
  if (id === 'adler' || !g || (g === 'nichts' && !o.reiter)) return P;
  if (id === 'spinne') { // von vorn: Decke über dem Hinterleib
    if (g === 'halsband') return P;
    const e = !o.reiter && g === 'decke' ? emblem(o.emblem, 0, 67, 10.4, 10.4) : null, sattel = (z) => P.push({ z, zb: z, f: eck([-16, 91], [16, 91], [19, 86], [15, 80], [-15, 80], [-19, 86]), r: 'leder' });
    if (g === 'decke' || g === 'panzer') P.push({ z: 10.6, zb: 10.6, f: eck([-20, 89], [20, 89], [27.4, 72], [23, 53], [11, 60], [0, 47], [-11, 60], [-23, 53], [-27.4, 72]), r: g === 'panzer' ? 'metall' : 'decke', v: e ? [D(e, 'zeichen')] : [D(strich([[-30, 77], [0, 72], [30, 77]]), 'linie', { s: 2.9 })], h: [D(strich([[-30, 77], [0, 72], [30, 77]]), 'linie', { s: 2.9 })] });
    if (g !== 'nichts') sattel(10.8);
    return P;
  }
  const L = T.L, [sx, sy] = o.sitz0, zu = (z, f, r, q = {}) => P.push({ z, zb: z, f: L(f), r, l: q.l, b: (q.b || []).map((d) => ({ ...d, f: L(d.f) })), ...(q.v ? { v: q.v.map((d) => ({ ...d, f: L(d.f) })), h: q.v.map((d) => ({ ...d, f: L(d.f) })) } : {}), ...(q.nurVorn ? { v: q.nurVorn.map((d) => ({ ...d, f: L(d.f) })) } : {}) });
  if (g === 'halsband') {
    if (M.hals) { const [a, b] = M.hals; P.push({ aufHals: D(L(strich([a, b], 8)), 'leder', { l: 0.9 }) }); }
    return P;
  }
  if (g === 'decke' || g === 'panzer') {
    // Decke: folgt dem Rücken, unten Zacken; Panzer: kürzer, mit Fugen zwischen den Platten
    const O = M.oben, x0 = O[0][0] - 3, x1 = O[O.length - 1][0] + 2, y = g === 'decke' ? M.saum : M.panzer, n = g === 'decke' ? 7 : 5, h = (x1 - x0) / (2 * n), Z = [];
    for (let i = 0; i <= 2 * n; i++) Z.push([x1 - i * h, y + (i % 2 ? 0 : g === 'decke' ? 8.6 : 4.4)]);
    const flaeche = eck(...O, ...Z), mx = (x0 + sx - 9) / 2, my = (sy + y) / 2, gr = Math.min(13.5, (sx - 9 - x0) / 2 - 5.2, (sy - y - 14) / 2 - 4.4), e = g === 'decke' ? emblem(o.emblem, mx, (sy + y + 14) / 2 - 0.5, gr, gr) : null;
    const linien = g === 'panzer' ? [D(strich([[x0 - 4, my + 3], [sx, my - 2], [x1 + 4, my + 3]]), 'linie', { s: 2.9 }), D(strich([[sx - 22, sy + 14], [sx - 19, my - 1]]), 'linie', { s: 2.9 }), D(strich([[sx + 22, sy + 14], [sx + 20, my - 1]]), 'linie', { s: 2.9 })]
      : [...(e && !o.umhang ? [D(e, 'zeichen')] : []), D(strich([[x0 - 4, y + 14], [x1 + 4, y + 14]], 2.9), 'linie', { s: 2.9 }), D(eck([x0 - 6, y + 13], [x1 + 6, y + 13], [x1 + 6, y - 6], [x0 - 6, y - 6]), 'metall')];
    zu(10.2, flaeche, g === 'panzer' ? 'metall' : 'decke', { b: g === 'panzer' ? linien : [linien[linien.length - 1], linien[linien.length - 2], ...linien.slice(0, -2)], nurVorn: e && o.umhang ? [D(e, 'zeichen')] : null }); // unter dem Umhang wäre das Zeichen von hinten angeschnitten
    if (g === 'panzer') P.push({ stirn: M.stirn });
  } else if (g === 'sattel') zu(10.2, eck([sx - 20, sy + 2], [sx + 18, sy + 2], [sx + 22, sy - 20], [sx + 12, sy - 28], [sx - 14, sy - 28], [sx - 25, sy - 20]), 'decke');
  // Sattel mit hochgezogenem Hinter- und Vorderzwiesel, Riemen am Kopf
  if (g !== 'nichts') {
    zu(10.6, eck([sx - 18, sy + 11], [sx - 12, sy + 9], [sx - 9, sy + 2], [sx + 8, sy + 2], [sx + 12, sy + 10], [sx + 18, sy + 9], [sx + 17, sy - 3], [sx + 10, sy - 10], [sx - 10, sy - 10], [sx - 19, sy - 3]), 'leder');
    P.push({ zaum: M.zaum });
  }
  return P;
}

/** Riemen und Stirnplatte in den Kopf, Halsband in den Hals einarbeiten. A: Umrechnung aus Kopf-Koordinaten. */
export function anKopf(teile, extra, A) {
  const kopf = teile.find((t) => t.istKopf), hals = teile.find((t) => t.istHals);
  for (const e of extra) {
    if (e.aufHals && hals) hals.b = [...(hals.b || []), e.aufHals];
    if (e.stirn && kopf) kopf.b = [D(A(eck(...e.stirn)), 'metall', { l: 0.8 }), ...(kopf.b || [])];
    if (e.zaum && kopf) kopf.b = [...(kopf.b || []).filter((d) => !d.frei), ...e.zaum.map((p) => D(A(strich(p, 3.8)), 'leder', { s: 3.8 }))];
  }
}

/**
 * Beine, Rock und Umhang des Reiters. (x, y): Hüfte auf dem Sattel, K: Körpermaße, q: Größe gegenüber einem Menschen.
 * vorn: Tier von vorn (Spinne) – dann hängen beide Beine sichtbar herab.
 */
export function reiterBeine(sp, K, x, y, vorn) {
  const P = [], q = K.y[1] / 48, b = K.bein, r = sp.ruestung, L = (f) => lage(f, x, y), T = (z, f, rolle, o = {}) => P.push({ z, zb: z, f: L(f), r: rolle, b: (o.b || []).map((d) => ({ ...d, f: L(d.f) })), l: o.l });
  const haut = ['skelett', 'echse'].includes(sp.volk), schenkel = r === 'platte' ? 'metall' : r === 'fell' && haut ? 'haut' : r === 'robe' ? 'stoff' : 'hose', schuh = r === 'platte' || r === 'waffenrock' ? 'metall' : sp.volk === 'halbling' || haut ? 'haut' : 'leder';
  const eins = (s, f) => { // ein Bein: Hüfte, Knie, Knöchel, Fuß
    const g = (px, py) => [px * q * s, py * q];
    T(16.4, abb(kette([...g(1, 3), 15 * b], [...g(13, -11), 14 * b], [...g(15, -17), 10 * b]), ([a, c]) => [a, c]), schenkel);
    T(16.8, zus(kette([...g(15.4, -9), 12.4 * b], [...g(12, -26), 10.4 * b], [...g(9.6, -38), 9 * b]), eck([(9.6 - 5) * q * s, -37 * q], [(9.6 + 6) * q * s, -37 * q], [(9.6 + 17) * q * s, -43 * q], [(9.6 + 17) * q * s, -47 * q], [(9.6 - 6) * q * s, -47 * q])), schuh, { b: r === 'leder' || r === 'wams' || r === 'fell' ? [D(eck(...[[4, -5], [26, -5], [24, -14.6], [4, -14.6]].map(([a, c]) => [a * q * s, c * q])), 'akzent', { l: 1 })] : [] });
  };
  if (vorn) { for (const s of [-1, 1]) { const g = (px, py) => [px * q * s, py * q]; T(16.4, kette([...g(6, 3), 14 * b], [...g(20, -5), 13 * b], [...g(24, -9), 10 * b]), schenkel); T(16.8, zus(kette([...g(23, -3), 12 * b], [...g(24, -18), 10 * b], [...g(24, -28), 9 * b]), eck([(24 - 6) * q * s, -26 * q], [(24 + 6) * q * s, -26 * q], [(24 + 11) * q * s, -36 * q], [(24 - 6) * q * s, -36 * q])), schuh); } } else eins(1);
  // Rockschöße über den Schenkeln
  const w = K.x[1], S = (f) => abb(f, ([a, c]) => [a * w, c * q]);
  if (r === 'robe') T(17.4, S(vorn ? eck([-12, 6], [12, 6], [24, -8], [22, -22], [9, -18], [0, -26], [-9, -18], [-22, -22], [-24, -8]) : eck([-13, 6], [12, 6], [24, -8], [25, -27], [14, -24], [4, -31], [-5, -24], [-15, -28], [-19, -10])), 'stoff', { b: [D(strich([[2 * w, 4 * q], [5 * w, -30 * q]]), 'linie', { s: 2.9 })] });
  else if (r === 'fell') { for (const f of [eck([-13, 6], [-2, 6], [-3, -12], [-7, -8], [-11, -15], [-16, -8]), eck([4, 6], [12, 6], [19, -5], [14, -7], [10, -13], [5, -7])]) T(17.2, S(f), 'akzent'); T(17.5, S(eck([-4.6, 7], [6, 7], [6.4, -9], [2, -15], [-1, -10], [-5, -15])), 'stoff'); }
  else T(17.4, S(vorn ? eck([-12, 6], [12, 6], [19, -8], [8, -12], [0, -7], [-8, -12], [-19, -8]) : eck([-13, 6], [12, 6], [20, -4], [17, -13], [7, -10], [-1, -15], [-9, -10], [-18, -13], [-17, -2])), r === 'platte' ? 'metall' : r === 'leder' ? 'leder' : 'stoff', { b: r === 'platte' ? [D(strich([[-20 * w, -4 * q], [22 * w, -4 * q]]), 'linie', { s: 2.9 })] : [] });
  return P;
}

/** Umhang, der nach hinten über die Kruppe weht. U: Umrechnung auf das Volk, w: Schulterbreite. */
export function reiterUmhang(sp, K, Y, w) {
  const P = [], C = (...p) => eck(...p.map(([x, y]) => [x * w, Y(y)])), linie = (pts) => D(strich(pts.map(([x, y]) => [x * w, Y(y)])), 'linie', { s: 2.9 });
  const e = emblem(sp.emblem, 0, 0, 12 * Math.max(0.94, w * 0.9), 11 * Math.max(0.94, w * 0.9));
  P.push({ z: -10, zb: 60, f: C([-12, 79], [12, 79], [19, 70], [18, 52], [8, 46], [-4, 48], [-12, 38], [-24, 38], [-32, 28], [-46, 31], [-58, 25], [-55, 36], [-64, 43], [-50, 50], [-36, 58], [-22, 68]), r: 'linie', rb: 'akzent', h: [linie([[-16, 40], [-10, 62]]), linie([[-36, 31], [-22, 55]]), ...(e ? [D(lage(e, 2 * w, Y(60)), 'zeichen')] : [])] });
  P.push({ z: -9, zb: 59, f: C([-24, 66], [-36, 57], [-50, 49], [-63, 43], [-55, 36], [-58, 26], [-46, 32], [-34, 30], [-27, 42]), r: 'akzent', b: [linie([[-50, 34], [-38, 50]])] });
  P.push({ z: 21, zb: 61, nur: 'h', f: C([-11, 80.6], [11, 80.6], [15.6, 75.4], [6, 71], [0, 74], [-6, 71], [-15.6, 75.4]), r: 'akzent' });
  return P;
}
