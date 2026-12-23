// gelaende.js – Gelände im Stil der Figuren, für den Maßstab 28 bis 32 mm: Mauer-Baukasten, Steckbäume, Deckung, Bodenplatten, Hügel.
// Verbindung durch einfache Kreuzsteckung (zwei Platten, zwei halbe Schlitze) – kein fremdes Stecksystem.
import * as G from '../lib/geo.js';
import { umriss as figurUmriss } from '../umriss.js';
import { T, E, SPIEL, STEHT, Teil, platte, male, vonHinten, rechteck, vieleck, flaecheVon, vers, drehZ, rng, massstabFuer, folge } from './bau.js';
import { quader, strich, bogenForm, keilsteine, efeu, w20klein, pflaster, bretter, schuppen, form, eck, lage, zus, loch, abb } from './muster.js';
import { stempel, bodenfarbe, schlitz, SCHLITZ_TIEF } from './koerper3d.js';
import { EMBLEME } from '../figur/embleme.js';
import { wappen } from './behaelter.js';

const S = T + 2 * SPIEL; // Schlitzbreite 3,4 mm
/** Schlitz einer Kreuzsteckung um x, von y0 bis y1; an der offenen Seite 0,8 mm Einführfase, innen eine Klemmrippe je Seite. */
function kreuz(x, y0, y1, offen) {
  const f = 0.8, o = offen === 'oben' ? y1 : y0, d = offen === 'oben' ? 1 : -1, tiefe = Math.abs(y1 - y0), r = o - d * tiefe * 0.55;
  const l = vieleck([x - S / 2, y0], [x + S / 2, y0], [x + S / 2, y1], [x - S / 2, y1]), rippe = G.union2([-1, 1].map((s) => vieleck([x + s * S / 2, r - 2.2], [x + s * (S / 2 - 0.28), r - 0.8], [x + s * (S / 2 - 0.28), r + 0.8], [x + s * S / 2, r + 2.2])));
  return G.union2([G.diff2(l, rippe), vieleck([x - S / 2 - f, o + d * 2], [x + S / 2 + f, o + d * 2], [x + S / 2 + f, o], [x + S / 2, o - d * f * 1.6], [x - S / 2, o - d * f * 1.6], [x - S / 2 - f, o])]);
}

// ---------------------------------------------------------------- Mauern
export const RASTER = 76.2, UEBER = 7.6; // 3 Zoll von Kreuzung zu Kreuzung
const B2 = RASTER / 2 + S / 2 + UEBER; // halbe Plattenbreite
/** Mauerplatte. o: { umriss: Punkte, oeffnung: [Formen], teile(zuf, hinten): Zeichnung, enden: 'ab' | 'aa' (a = Schlitz von oben, b = von unten), halb: Schlitzhöhe } */
function mauer(name, o, saat) {
  const halb = o.halb || 25, x = o.breite ? o.breite / 2 - S / 2 - UEBER : RASTER / 2, enden = o.enden || 'ab', oeff = (o.oeffnung || []).map(flaecheVon), hoch = Math.max(...o.umriss.map((p) => p[1])) + 2;
  const wand = G.diff2(G.poly2([o.umriss]), G.union2(oeff));
  const sil = G.diff2(wand, G.union2([enden[0] === 'a' ? kreuz(-x, halb, hoch, 'oben') : kreuz(-x, -2, halb, 'unten'), enden[1] === 'a' ? kreuz(x, halb, hoch, 'oben') : kreuz(x, -2, halb, 'unten')]));
  // sehr dünne Streben neben den Schlitzen vermeiden: gemalt wird mit 1 mm Rand um die Schlitze
  const z = rng(saat), v = male(o.teile(z, false), sil, 1.2, 5), silH = G.mirrorX2(sil), h = male(o.teile(z, true), silH, 1.2, 5);
  return platte(name, { sil, vorn: v, hinten: vonHinten(h) });
}
const steine = (y1, zuf, o = {}) => ({ f: quader([-60, 0, 60, y1], zuf, { reihe: 8.3, lang: [9, 18], fuge: 1.35, ...o }), r: 'grau', l: 0 });
const W = 47.4; // B2 gerundet: RASTER/2 + 1,7 + 7,6 = 47,4
const spiegle = (P, h) => (h ? P.map(([x, y]) => [-x, y]) : P);

export function mauerset(o = {}) {
  const teile = [], neu = (n, opt, saat) => { const p = mauer(n, opt, saat); teile.push(p); return p; };
  const banner = (x, y, h) => { const z = w20klein(6.4, 1.2, x, y - 9.6), wa = wappen(o, 6.2, x, y - 9.8); return [{ f: eck([x - 9.6, y], [x + 9.6, y], [x + 9.6, y + 2.8], [x - 9.6, y + 2.8]), r: 'grau' }, { f: eck([x - 8, y], [x + 8, y], [x + 8, y - h], [x, y - h + 5.4], [x - 8, y - h]), r: 'rotbasic', b: wa ? [] : [{ f: z.umriss, r: 'linie' }] }, { f: wa || z.flaechen, r: 'grau', l: wa ? 0.7 : 0 }]; };
  const zinnen = eck([-W, 0], [W, 0], [W, 52], [W - 11, 52], [W - 11, 45.6], [22, 45.6], [22, 52], [8, 52], [8, 45.6], [-8, 45.6], [-8, 52], [-22, 52], [-22, 45.6], [-W + 11, 45.6], [-W + 11, 52], [-W, 52]).a[0];
  const m1 = neu('Mauer mit Banner', { umriss: zinnen, teile: (z, h) => [steine(54, z), ...(h ? [...efeu([[-34, 1], [-30, 14], [-35, 26], [-29, 36]], z, { s: 0.85 })] : banner(0, 42, 28))] }, 31);
  const tor = bogenForm(17.6, 27, 43.6, 0, -1), torwand = eck([-W, 0], [W, 0], [W, 44], [W - 12, 44], [W - 12, 50], [26, 50], [22, 57], [13, 57], [13, 62], [4.6, 62], [4.6, 57], [-4.6, 57], [-4.6, 62], [-13, 62], [-13, 57], [-22, 57], [-26, 50], [-W + 12, 50], [-W + 12, 44], [-W, 44]).a[0];
  const m2 = neu('Torbogen', { umriss: torwand, oeffnung: [tor], teile: (z, h) => [steine(64, z), { f: lage(bogenForm(26.4, 28.8, 54), 0, -1), r: 'linie', l: 0 }, { f: lage(keilsteine(17.6, 27, 43.6, 6, { luft: 1.1, unten: 0.6, n: 9, fuge: 1.3 }), 0, -1), r: 'grau', l: 0 }, ...(h ? [] : efeu([[-40, 2], [-32, 12], [-38, 24], [-31, 33]], z, { s: 0.85 }))] }, 47);
  const fe = (x) => [bogenForm(6.4, 9, 17, x, 20)], R1 = [[-W, 0], [W, 0], [W, 27], [W - 5, 33.4], [W - 13, 33.4], [W - 15, 41.6], [20, 41.6], [16, 50], [-2, 50], [-6, 45], [-13, 50], [-W + 10, 50], [-W + 6, 58], [-W, 58]];
  const m3 = neu('Ruine mit Fenster', { umriss: R1, oeffnung: fe(-4), teile: (z, h) => { const x = h ? 4 : -4; return [steine(60, z), { f: lage(bogenForm(13.4, 11.4, 26.6), x, 18.6), r: 'linie', l: 0 }, { f: lage(keilsteine(6.4, 9, 17, 4.4, { luft: 1.1, unten: 0.4, n: 5, fuge: 1.3 }), x, 20), r: 'grau', l: 0 }, { f: eck([x - 11, 14.6], [x + 11, 14.6], [x + 11, 18.4], [x - 11, 18.4]), r: 'grau' }, ...efeu(h ? [[-36, 1], [-30, 12], [-35, 24]] : [[30, 1], [26, 14], [32, 25], [25, 36]], z, { s: 0.85 })]; } }, 59);
  const R2 = [[-W, 0], [W, 0], [W, 58], [W - 8, 58], [W - 11, 50], [W - 20, 50], [W - 23, 41.6], [10, 41.6], [7, 33.4], [-4, 33.4], [-8, 25.4], [-22, 25.4], [-25, 29.6], [-W + 7, 29.6], [-W, 33.4]];
  const m4 = neu('Ruine, eingestürzt', { umriss: R2, teile: (z, h) => [steine(60, z), ...efeu(h ? [[14, 1], [18, 11], [13, 20]] : [[-12, 1], [-16, 10], [-11, 20]], z, { s: 0.85 })] }, 71);
  const N1 = [[-W, 0], [W, 0], [W, 25], [W - 14, 25], [W - 18, 21], [12, 21], [8, 25], [-12, 25], [-15, 19], [-26, 19], [-29, 25], [-W, 25]];
  const m5 = neu('Niedrige Mauer', { umriss: N1, enden: 'aa', halb: 12.5, teile: (z, h) => [steine(25, z), ...(h ? [] : efeu([[2, 1], [6, 9], [0, 16]], z, { s: 0.8 }))] }, 83);
  // Strebepfeiler: kleine Stützen quer zur Mauer (a = Schlitz von oben, b = Schlitz von unten)
  const pfeiler = (art, saat) => {
    const P = [[-19, 0], [19, 0], [19, 9], [14.6, 16.6], [12.6, 30], [8.6, 36], [-8.6, 36], [-12.6, 30], [-14.6, 16.6], [-19, 9]], sil = G.diff2(G.poly2([P]), art === 'a' ? kreuz(0, 25, 38, 'oben') : kreuz(0, -2, 25, 'unten')), z = rng(saat), t = () => [steine(37, z, { lang: [8, 14] })];
    return platte(`Strebepfeiler ${art.toUpperCase()}`, { sil, vorn: male(t(), sil, 1.2, 5), hinten: vonHinten(male(t(), G.mirrorX2(sil), 1.2, 5)) });
  };
  const pa = pfeiler('a', 5), pb = pfeiler('b', 6); teile.push(pa, pb);
  // Bodenplatte 3 × 3 Felder zu einem Zoll, passt zwischen vier Mauern
  const f = RASTER - T - 1.4, bo = new Teil('Bodenplatte'), sil = G.offset2(G.rect2(f - 3, f - 3), 1.5, 'Miter'), z = rng(17), zelle = f / 3;
  const pl = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = (i - 1) * zelle, y = (j - 1) * zelle, h = zelle / 2 - 0.8, c = () => (z() < 0.4 ? 1.5 + z() * 3 : 0), q = [c(), c(), c(), c()], P = []; [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([a, b], k) => { if (q[k] < 0.1) P.push([x + a * h, y + b * h]); else { const u = [x + a * (h - q[k]), y + b * h], v = [x + a * h, y + b * (h - q[k])]; P.push(...(a * b > 0 ? [v, u] : [u, v])); } }); pl.push(P); }
  bodenfarbe(bo, sil, T, male([{ f: form(...pl), r: 'grau', l: 0, b: [{ f: strich([[-34, -8], [-28, -12], [-26, -20], [-19, -23]], 1.3), r: 'linie' }, { f: strich([[8, 30], [13, 22], [10, 16]], 1.3), r: 'linie' }] }], sil, 1.2, 5), 'schwarz', G.slab(stempel(0, 0, 4.6), 0, 0.4));
  teile.push(bo);
  return { id: 'mauerset', titel: 'Mauer-Baukasten', gruppe: 'gelaende', teile, stueck: { [m1.name]: 2, [m2.name]: 1, [m3.name]: 1, [m4.name]: 1, [m5.name]: 2, [pa.name]: 2, [pb.name]: 2, [bo.name]: 2 } };
}
/** Lagen für ein kleines Ruinen-Ensemble (Vorschau und Passprobe): quadratischer Raum aus vier Wänden. */
export function mauerraum(set) {
  const t = Object.fromEntries(set.teile.map((p) => [p.name, p])), r = RASTER / 2, auf = (p, ...M) => p.bei(STEHT, vers(0, -T / 2, 0), ...M);
  auf(t['Ruine mit Fenster'], drehZ(180), vers(0, r, 0)); auf(t['Ruine, eingestürzt'], drehZ(90), vers(r, 0, 0)); auf(t['Torbogen'], vers(0, -r, 0)); auf(t['Mauer mit Banner'], drehZ(-90), vers(-r, 0, 0));
  t['Bodenplatte'].bei(vers(0, 0, 0));
}

// ---------------------------------------------------------------- Bases für Bäume und Aufsteller
/** Bodenmuster für Bases: wiese, erde, stein. feld: Fläche. */
export function bodenmuster(art, feld, zuf, o = {}) {
  const b = G.bounds2(feld), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, R = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2, frei = o.frei || null, farbe = o.farbe || { wiese: 'dunkelgruen', erde: 'braun', stein: 'grau', wald: 'dunkelgruen' }[art];
  if (art === 'stein') return male([{ f: form(...pflaster(R, o.zelle || 8, zuf, 0.6, 1.4).map((c) => c.map(([x, y]) => [x + cx, y + cy]))), r: farbe, l: 0 }], feld, 1.2, 5);
  const Z = [], orte = [];
  for (let v = 0; v < 900 && orte.length < (o.dicht || 0.012) * (b[2] - b[0]) * (b[3] - b[1]); v++) {
    const x = b[0] + zuf() * (b[2] - b[0]), y = b[1] + zuf() * (b[3] - b[1]), r = 2.6;
    if (orte.some((q) => Math.hypot(q[0] - x, q[1] - y) < 7) || G.diff2(G.circle2(r, 10, x, y), frei ? G.diff2(feld, frei) : feld).area() > 0.3) continue;
    orte.push([x, y]);
    if (art === 'erde') { const P = [[x, y]]; let w = zuf() * 6.28; for (let i = 0; i < 3; i++) { w += (zuf() - 0.5) * 1.7; const q = P[P.length - 1]; P.push([q[0] + Math.cos(w) * 2.4, q[1] + Math.sin(w) * 2.4]); } Z.push(strich(P, 1.2)); } else { const h = 3 + zuf() * 1.2, k = zuf() < 0.5 ? -1 : 1; Z.push(strich([[x - 1.8 * k, y + h * 0.6], [x - 0.2 * k, y - h * 0.5]], 1.2), strich([[x + 1.2 * k, y + h], [x + 0.2 * k, y - h * 0.5]], 1.2)); }
  }
  return male([{ f: form(...feld.toPolygons().filter((p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a > 0; })), r: farbe, l: 0, b: Z.map((f) => ({ f, r: 'linie' })) }], feld, 1.2, 5);
}
/**
 * Base wie bei den Figuren: 3 mm hoch, Farbe oben in denselben Schichten wie die Rückseiten der Platten, um den Schlitz ein
 * schwarzer Sockel (1,2 mm). D: rund, L × B: länglich. schlitze: Liste für schlitz().
 */
export const SOCKEL = 1.2, ZAPFEN = 3.2;
function base(name, o, zuf) {
  const H = T, zH = H + SOCKEL, p = new Teil(name), sil = o.D ? G.circle2(o.D / 2, 72) : G.offset2(G.rect2(o.L - 10, o.B - 10), 5, 'Round', 32), oben = G.offset2(sil, -1.2, 'Round', 32), stand = G.union2(o.schlitze.map((s) => schlitz(s))), fels = G.offset2(stand, 2.2, 'Miter');
  const feld = G.diff2(G.offset2(oben, -1.1, 'Round', 32), G.offset2(fels, 0.9, 'Miter')), F = bodenmuster(o.boden, feld, zuf, o.muster || {});
  const U = G.simplify2(G.offset2(G.offset2(G.union2([...F.values()]), 0.004, 'Miter'), -0.004, 'Miter'), 0.001), L = [], n = Math.round(H / 0.2);
  for (let i = 0; i < n; i++) { const c = G.offset2(sil, -1.2 * (i / (n - 1)), 'Round', 32); L.push([i * 0.2, (i + 1) * 0.2, i >= n - 3 ? G.diff2(c, U) : c]); }
  for (let i = 0; i < 6; i++) L.push([H + i * 0.2, H + (i + 1) * 0.2, G.offset2(fels, -i * 0.17, 'Miter')]);
  const weg = G.union3([G.slab(stand, 0.8, zH), G.slab(G.offset2(stand, 0.3, 'Miter'), zH - 0.4, zH), G.slab(o.stempel, 0, 0.4)]);
  p.dazu('schwarz', G.diff3(G.stack3(L), weg), [0, zH]);
  for (const [s, c] of F) p.dazu(s, G.slab(c, H - E, H), [H - E, H]);
  p.info.hoch = zH;
  return p;
}

// ---------------------------------------------------------------- Bäume
const nadel = (y, b, h, zack = 5) => { const L = [[0, y + h]], R = []; const n = zack; for (let i = 0; i <= n; i++) { const x = b - (2 * b * i) / n, t = i % 2; R.push([x, y + (t ? 4.6 : 0) + Math.abs(x) * -0.06]); } return eck(...L.map((p) => p), [-b * 0.42, y + h * 0.52], [-b * 0.36, y + h * 0.42], ...R.slice().reverse(), [b * 0.36, y + h * 0.42], [b * 0.42, y + h * 0.52]); };
const tanne = (oben) => {
  const st = { f: eck([-5.6, 0], [5.6, 0], [4, 22], [-4, 22]), r: 'braun', b: [{ f: strich([[-0.4, 3], [0.6, 14]], 1.2), r: 'linie' }] };
  const r = [[14, 30, 34], [33, 25.6, 32], [51, 20.6, 29], [68, 15.4, 25], [84, 10.4, 21]].slice(0, oben ? 5 : 3);
  const k = (x, y) => strich([[x - 2.4, y + 2.6], [x, y], [x + 2.4, y + 2.6]], 1.25);
  return [st, ...r.map(([y, b, h], i) => ({ f: nadel(y, b, h, 5), r: 'dunkelgruen', b: [[-b * 0.34, y + 8.4], [b * 0.36, y + 9], [b * 0.03, y + h * 0.52]].slice(0, i > 3 ? 1 : 3).map(([x, yy]) => ({ f: k(x, yy), r: 'linie' })) }))];
};
const eiche = (oben) => {
  const st = { f: eck([-13, 0], [-6, 1.6], [0, 0], [6.4, 1.6], [13, 0], [7.4, 9], [6, 24], [15, 40], [9, 43], [2, 34], [-3, 46], [-8, 44], [-5.4, 32], [-14, 38], [-17, 33], [-6.6, 23], [-7.6, 9]), r: 'braun', b: [{ f: eck([-1.8, 14], [1.4, 13], [2.6, 17.4], [0.6, 21], [-1.8, 19]), r: 'linie' }, { f: strich([[4, 5], [3.4, 12]], 1.2), r: 'linie' }] };
  const klumpen = (x, y, r, d = 0) => ({ f: lage(eck([1, 0.1], [0.78, 0.55], [0.86, 0.86], [0.3, 0.86], [0, 1.06], [-0.42, 0.84], [-0.9, 0.7], [-0.82, 0.22], [-1.04, -0.2], [-0.7, -0.52], [-0.52, -0.92], [-0.02, -0.8], [0.44, -0.98], [0.72, -0.56], [1.02, -0.42]), x, y, d, r), r: 'dunkelgruen', b: [[-0.36, 0.18], [0.34, 0.3], [0.1, -0.36]].map(([u, v]) => ({ f: strich([[x + (u - 0.16) * r, y + (v + 0.14) * r], [x + u * r, y + v * r], [x + (u + 0.18) * r, y + (v + 0.1) * r]], 1.25), r: 'linie' })) });
  const K = [[-22, 47, 13.4, 8], [22, 48, 13.4, 160], [0, 50, 13, 40], [-15, 63, 14, 70], [15, 64, 13.6, 200]].map((a) => klumpen(...a));
  return [st, ...K, ...(oben ? [klumpen(0, 76, 14.4, 15)] : [])];
};
const toter = (oben) => {
  const ast = (...p) => eck(...p);
  const s = zus(ast([-14, 0], [-6, 2.4], [0, 0], [7, 2.4], [14, 0], [7.4, 12], [6, 34], [7, 52], [3, 66], [-3, 66], [-6, 48], [-7, 30], [-8, 11]), ast([5, 40], [16, 52], [18.6, 66], [21.6, 65], [21, 55], [31, 62], [32.4, 58.6], [20.4, 47.6], [7, 33]), ast([-5, 32], [-17, 41], [-29, 40.6], [-29.6, 44.4], [-20, 46.6], [-24, 58], [-20.4, 59.6], [-13.6, 47.6], [-3, 42]));
  const krone = zus(ast([-3, 64], [-11, 78], [-10, 92], [-6.6, 92], [-6.6, 80], [0.6, 70]), ast([3, 63], [9, 76], [18, 84], [20.4, 81], [13, 72.4], [5.6, 58]), ast([-1.6, 64], [0.6, 84], [4, 98], [7, 97], [4.4, 82], [3.4, 64]));
  return [{ f: oben ? zus(s, krone) : s, r: 'grau', b: [{ f: eck([-2.4, 24], [1.6, 23], [3, 28.4], [0.4, 33], [-2.6, 31]), r: 'linie' }, { f: strich([[3.6, 6], [3, 17]], 1.25), r: 'linie' }, { f: strich([[-3.4, 9], [-3, 17]], 1.25), r: 'linie' }, { f: strich([[0.6, 40], [0.2, 54]], 1.25), r: 'linie' }] }];
};
/** Steckbaum: zwei gekreuzte Platten auf runder Base. Platte 1 hat den Schlitz unten, Platte 2 (ohne Wipfel) oben. */
function baum(name, zeichnung, o) {
  const w = 1.15, k = massstabFuer(w), u = (t) => t.map((q) => ({ f: { a: q.f.a.map((c) => c.map(([x, y]) => [x / k, y / k])), s: [] }, r: q.r })), zug = vieleck([-11, 1], [-11, -ZAPFEN + 0.6], [-10.4, -ZAPFEN], [10.4, -ZAPFEN], [11, -ZAPFEN + 0.6], [11, 1]), teile = [];
  for (const oben of [true, false]) {
    const t = zeichnung(oben), sil0 = figurUmriss(u(t), k), sp = (x) => (oben ? x : x.map((q) => ({ ...q, f: lage(q.f, 0, 0, 0, -0.94, 1), b: (q.b || []).map((d) => ({ ...d, f: lage(d.f, 0, 0, 0, -0.94, 1) })) })));
    const sil1 = oben ? sil0 : figurUmriss(u(sp(t)), k), sil = G.diff2(G.union2([sil1, zug]), oben ? kreuz(0, -5, o.kreuz, 'unten') : kreuz(0, o.kreuz, 130, 'oben'));
    const F = male(sp(t), G.inter2(sil, rechteck(-80, 0, 80, 200)), w, 4), p = platte(`${name}, Platte ${oben ? 1 : 2}`, { sil, vorn: F, hinten: F });
    p.bei(STEHT, vers(0, -T / 2, 0), ...(oben ? [] : [drehZ(90)])); teile.push(p);
  }
  const b = base(`${name}, Base`, { D: o.D, boden: o.boden, schlitze: [[0, 0, 22, 0], [0, 0, 22, 1]], stempel: stempel(0, 0, 4.2) }, rng(o.saat));
  b.bei(vers(0, 0, -T - SOCKEL)); teile.push(b);
  return teile;
}
export function baeume() {
  const L = [['Tanne', tanne, { kreuz: 46, D: 50, boden: 'wiese', saat: 3 }], ['Eiche', eiche, { kreuz: 34, D: 50, boden: 'wiese', saat: 8 }], ['Toter Baum', toter, { kreuz: 30, D: 50, boden: 'erde', saat: 5 }]].map(([n, z, o]) => baum(n, z, o));
  return { id: 'baeume', titel: 'Steckbäume', gruppe: 'gelaende', teile: L.flat(), gruppen: L };
}

// ---------------------------------------------------------------- Aufsteller (Deckung)
const fassform = (x, y, s = 1) => ({ f: lage(eck([-9, 0], [9, 0], [11.4, 6.4], [12.2, 13], [11.4, 19.6], [9, 26], [-9, 26], [-11.4, 19.6], [-12.2, 13], [-11.4, 6.4]), x, y, 0, s), r: 'braun', b: [{ f: lage(zus(eck([-13, 4.6], [13, 4.6], [13, 7.6], [-13, 7.6]), eck([-13, 18.4], [13, 18.4], [13, 21.4], [-13, 21.4]), strich([[-4, -1], [-4.6, 27]], 1.3 / s), strich([[4, -1], [4.6, 27]], 1.3 / s)), x, y, 0, s), r: 'linie' }] });
const kiste = (x, y, b, h, d = 0) => ({ f: lage(eck([-b / 2, 0], [b / 2, 0], [b / 2, h], [-b / 2, h]), x, y, d), r: 'braun', b: [{ f: lage(zus(strich([[-b / 2 - 1, 4.4], [b / 2 + 1, 4.4]], 1.3), strich([[-b / 2 - 1, h - 4.4], [b / 2 + 1, h - 4.4]], 1.3), strich([[-b / 2 + 4.4, 4], [-b / 2 + 4.4, h - 4]], 1.3), strich([[b / 2 - 4.4, 4], [b / 2 - 4.4, h - 4]], 1.3), strich([[-b / 2 + 4.4, 7.4], [b / 2 - 7.4, h - 4.4]], 1.3), strich([[-b / 2 + 7.4, 4.4], [b / 2 - 4.4, h - 7.4]], 1.3)), x, y, d), r: 'linie' }] });
const AUFSTELLER = {
  faesser: { name: 'Fässer', L: 62, boden: 'erde', teile: () => [fassform(-14, 0), fassform(13, 0, 0.92), { f: lage(eck(...Array.from({ length: 10 }, (_, i) => [11.4 * Math.cos((i * Math.PI) / 5 + 0.31), 11.4 * Math.sin((i * Math.PI) / 5 + 0.31)])), 0, 35.6), r: 'braun', b: [{ f: zus(strich([[-3.8, 24], [-3.8, 47]], 1.3), strich([[3.8, 24], [3.8, 47]], 1.3)), r: 'linie' }, { f: eck([-2, 28.6], [2, 28.6], [2, 32.4], [-2, 32.4]), r: 'linie' }] }] },
  kisten: { name: 'Kisten', L: 62, boden: 'erde', teile: () => [kiste(-13.4, 0, 26, 24), kiste(13.6, 0, 22, 19), kiste(-7, 24.6, 20, 18, 4)] },
  truhe: { name: 'Schatztruhe', L: 54, boden: 'erde', teile: () => [
    { f: eck([-18, 22], [18, 22], [20, 34], [15, 40], [-15, 40], [-20, 34]), r: 'braun', b: [{ f: zus(strich([[-11, 20], [-11.6, 42]], 2.6), strich([[11, 20], [11.6, 42]], 2.6), strich([[-21, 32], [21, 32]], 1.3)), r: 'linie' }] },
    { f: eck([-17, 15], [17, 15], [16, 21], [11, 24], [7, 28.6], [1, 26], [-4, 29.6], [-9, 25], [-15, 22.6]), r: 'gelb', b: [{ f: zus(strich([[-9, 21], [-5, 24.4]], 1.3), strich([[1, 20.4], [5, 24]], 1.3), strich([[-3, 18.4], [-1, 20.4]], 1.3), strich([[9, 18.6], [12, 20.6]], 1.3)), r: 'linie' }] },
    { f: eck([-19, 0], [19, 0], [19, 17], [-19, 17]), r: 'braun', b: [{ f: zus(strich([[-11.4, -1], [-11.4, 18]], 2.6), strich([[11.4, -1], [11.4, 18]], 2.6), strich([[-20, 8], [20, 8]], 1.3)), r: 'linie' }] },
    { f: eck([-4, 6], [4, 6], [4.6, 16], [-4.6, 16]), r: 'gelb', b: [{ f: eck([-1.1, 8.4], [1.1, 8.4], [1.1, 13], [-1.1, 13]), r: 'linie' }] }] },
  palisade: { name: 'Palisade', L: 88, boden: 'erde', teile: () => { const z = rng(12), P = []; for (let i = 0; i < 8; i++) { const x = -33.6 + i * 9.6, h = 34 + z() * 9; P.push({ f: eck([x - 4.6, 0], [x + 4.6, 0], [x + 4.6, h - 8], [x + 0.6, h], [x - 0.6, h], [x - 4.6, h - 8]), r: 'braun', b: [{ f: strich([[x + 1.4, 4], [x + 1, 10.4]], 1.3), r: 'linie' }] }); } const q = (y) => ({ f: eck([-40, y], [40, y], [40, y + 5.6], [-40, y + 5.6]), r: 'braun', b: [-24, 0, 24].map((x) => ({ f: strich([[x - 2.4, y - 1], [x + 2.4, y + 7]], 2.2), r: 'linie' })) }); return [...P, q(12), q(24.4)]; } },
  feuer: { name: 'Lagerfeuer', L: 54, boden: 'erde', teile: () => [
    { f: lage(eck([1, 42], [6, 33], [9.6, 35.4], [13.4, 24], [16, 14], [13, 5], [-13, 5], [-16, 13], [-13.6, 23], [-9.4, 21], [-8.6, 31], [-4, 30]), 0, 0), r: 'rotbasic', b: [{ f: eck([0.6, 29.6], [4.6, 21.4], [7.4, 22.4], [9.4, 13.6], [7.6, 6], [-7.6, 6], [-9.4, 12.4], [-6.6, 18.6], [-3.6, 17.4]), r: 'gelb', l: 0.9 }] },
    { f: strich([[-19, 9.4], [15, 2.6]], 6.6), r: 'braun', b: [{ f: strich([[-13, 8.2], [4, 4.8]], 1.3), r: 'linie' }] }, { f: strich([[19, 9.4], [-15, 2.6]], 6.6), r: 'braun', b: [{ f: strich([[13, 8.2], [2, 6]], 1.3), r: 'linie' }] }] },
  wegweiser: { name: 'Wegweiser', L: 46, boden: 'erde', teile: () => { const s = (x0, x1, y, d) => { const v = d > 0; return { f: eck([x0, y], [x1, y], ...(v ? [[x1 + 5.6, y + 4.8]] : []), [x1, y + 9.6], [x0, y + 9.6], ...(v ? [] : [[x0 - 5.6, y + 4.8]])), r: 'braun', b: [{ f: strich([[x0 + 5, y + 4.8], [x1 - 5, y + 4.8]], 1.6), r: 'linie' }] }; }; return [{ f: eck([-3.6, 0], [3.6, 0], [3.2, 50], [0, 54], [-3.2, 50]), r: 'braun' }, s(-10, 16, 37, 1), s(-17, 9, 25, -1), s(-8, 13, 13, 1)]; } },
  grab: { name: 'Grabsteine', L: 86, boden: 'wiese', teile: () => {
    const sk = lage(EMBLEME.totenkopf.f, 0, 20.4, 0, 0.74), st = (x, b, h, d, t = []) => ({ f: lage(eck([-b / 2, 0], [b / 2, 0], [b / 2, h - 6], [b / 2 - 4.6, h], [-b / 2 + 4.6, h], [-b / 2, h - 6]), x, 0, d), r: 'grau', b: t });
    return [st(-23, 17, 26, 6, [{ f: strich([[-27, 16], [-20, 16.8]], 1.4), r: 'linie' }, { f: strich([[-27.6, 11.4], [-19.6, 12.2]], 1.4), r: 'linie' }]), st(23, 16, 22, -7, [{ f: strich([[27.6, 20], [22.6, 14], [25, 9], [21, 4]], 1.3), r: 'linie' }]), st(0, 23, 34, 0, [{ f: sk, r: 'linie' }, { f: strich([[-6, 8.4], [6, 8.4]], 1.5), r: 'linie' }]),
      ...[-33, -12.4, 12.6, 33].map((x, i) => ({ f: lage(eck([-4.4, 0], [4.4, 0], [5.4, 7.4], [2, 4.6], [0.4, 10], [-1.8, 4.8], [-5.2, 8]), x, 0, 0, i % 2 ? 1 : -1, 1), r: 'dunkelgruen' }))]; } },
  saeulen: { name: 'Säulen', L: 72, boden: 'stein', teile: () => {
    const sa = (x, h, bruch) => [{ f: eck([x - 9, 0], [x + 9, 0], [x + 9, 4.6], [x - 9, 4.6]), r: 'grau' }, { f: eck([x - 6.4, 4.6], [x + 6.4, 4.6], [x + 6.4, h - (bruch ? 6 : 0)], ...(bruch ? [[x + 2.6, h - 2.4], [x - 1, h - 7], [x - 4, h]] : []), [x - 6.4, h]), r: 'grau', b: [{ f: zus(strich([[x - 2.1, 8], [x - 2.1, h - (bruch ? 10 : 3.4)]], 1.3), strich([[x + 2.1, 8], [x + 2.1, h - (bruch ? 10 : 3.4)]], 1.3)), r: 'linie' }] }, ...(bruch ? [] : [{ f: eck([x - 7, h], [x + 7, h], [x + 9.6, h + 5], [x - 9.6, h + 5]), r: 'grau' }])];
    return [...sa(-21, 48), ...sa(21, 30, 1), { f: eck([-6, 0], [9, 0], [10.4, 6], [6, 10.6], [-3, 9.4], [-8, 5]), r: 'grau', b: [{ f: strich([[-1, 1], [1.6, 9]], 1.3), r: 'linie' }] }, ...efeu([[-27, 6], [-23, 16], [-27, 27]], rng(4), { s: 0.8 })]; } },
  kristalle: { name: 'Kristalle', L: 60, boden: 'stein', teile: () => {
    const kr = (x, y, b, h, d) => [{ f: lage(eck([-b, 0], [b, 0], [b, h * 0.7], [0, h], [-b, h * 0.7]), x, y, d), r: 'tuerkis', b: [{ f: lage(eck([b * 0.3, -1], [b + 1, -1], [b + 1, h * 0.7 + 1], [0, h + 1.4], [b * 0.3, h * 0.72]), x, y, d), r: 'grau', l: 0.9 }] }];
    return [...kr(-11, 4, 5.6, 30, 17), ...kr(12, 4, 5.4, 27, -19), ...kr(0, 3, 7.4, 50, 0), ...kr(-19, 2, 4.4, 17, 30), ...kr(20, 2, 4.4, 15, -34), { f: eck([-26, 0], [26, 0], [23, 5.6], [14, 5], [9, 10], [2, 7], [-5, 10.4], [-12, 6], [-22, 6.6]), r: 'grau', b: [{ f: strich([[-8, 1], [-5, 6]], 1.3), r: 'linie' }, { f: strich([[10, 1], [11.6, 5]], 1.3), r: 'linie' }] }]; } },
  brunnen: { name: 'Brunnen', L: 58, boden: 'stein', teile: () => [
    { f: zus(eck([-17.6, 16], [-13, 16], [-13, 42], [-17.6, 42]), eck([13, 16], [17.6, 16], [17.6, 42], [13, 42])), r: 'grau' }, { f: strich([[0, 44], [0, 32]], 2), r: 'linie', l: 0 },
    { f: eck([-4.6, 22], [4.6, 22], [5.6, 31.4], [-5.6, 31.4]), r: 'grau', b: [{ f: strich([[-6, 27.6], [6, 27.6]], 1.3), r: 'linie' }] },
    { f: eck([-24, 40], [24, 40], [14, 56], [-14, 56]), r: 'dunkelgruen', b: [{ f: zus(strich([[-21, 47.4], [21, 47.4]], 1.4), ...[-14, -5, 5, 14].map((x) => strich([[x, 39], [x * 0.9, 47.4]], 1.4)), ...[-9, 0, 9].map((x) => strich([[x, 47.4], [x * 0.86, 57]], 1.4))), r: 'linie' }] },
    { f: eck([-21, 0], [21, 0], [21, 17], [-21, 17]), r: 'linie', l: 0.4 }, { f: quader([-21, 0.4, 21, 17], rng(6), { reihe: 8.2, lang: [8, 13], fuge: 1.4 }), r: 'grau', l: 0 }, { f: eck([-23, 16.6], [23, 16.6], [23, 21], [-23, 21]), r: 'grau' }] },
};
function aufsteller(id) {
  const A = AUFSTELLER[id], w = 1.15, k = massstabFuer(w), t = A.teile(), teile = [];
  // Quader des Brunnens liegen im schwarzen Feld – für den Umriss zählt nur die Hülle
  const u = t.map((q) => ({ f: { a: q.f.a.map((c) => c.map(([x, y]) => [x / k, y / k])), s: [] }, r: q.r })), sil0 = figurUmriss(u, k), b = G.bounds2(sil0), steg = Math.min(b[2] - b[0] - 4, A.L - 12), h = steg / 2;
  const fuss = vieleck([-h, 1.4], [-h, -ZAPFEN + 0.6], [-h + 0.6, -ZAPFEN], [h - 0.6, -ZAPFEN], [h, -ZAPFEN + 0.6], [h, 1.4]), sil = G.union2([sil0, fuss]), F = male(t, G.inter2(sil, rechteck(-80, 0, 80, 200)), w, 4);
  const p = platte(A.name, { sil, vorn: F, hinten: F }); p.bei(STEHT, vers(0, -T / 2, 0)); teile.push(p);
  const bs = base(`${A.name}, Base`, { L: A.L, B: 24, boden: A.boden, schlitze: [[0, 0, steg, 0]], stempel: stempel(0, 0, Math.min(4.2, (A.L - 8) / 11.4)) }, rng(id.length * 7 + 3)); bs.bei(vers(0, 0, -T - SOCKEL)); teile.push(bs);
  return teile;
}
export function lagerset() { const g = ['faesser', 'kisten', 'truhe', 'palisade', 'feuer', 'wegweiser'].map(aufsteller); return { id: 'lagerset', titel: 'Deckung „Lager“', gruppe: 'gelaende', teile: g.flat(), gruppen: g }; }
export function ruinenset() { const g = ['grab', 'saeulen', 'kristalle', 'brunnen'].map(aufsteller); return { id: 'ruinenset', titel: 'Deckung „Alte Ruinen“', gruppe: 'gelaende', teile: g.flat(), gruppen: g }; }

// ---------------------------------------------------------------- Bodenflächen und Hügel
/** Kantiger Fleck: Vieleck mit unregelmäßigem Rand. */
function fleck(a, b, n, zuf, wild = 0.16) { return Array.from({ length: n }, (_, i) => { const w = ((i + (zuf() - 0.5) * 0.5) / n) * 2 * Math.PI, r = 1 - wild + zuf() * wild * 2; return [a * r * Math.cos(w), b * r * Math.sin(w)]; }); }
const formVon = (cs) => { const P = cs.toPolygons(), A = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a; }; return { a: P.filter((p) => A(p) > 0), s: P.filter((p) => A(p) < 0) }; };
function flach(name, sil, F, st) { // Platte mit angeschrägtem Rand, Farbe oben
  const p = new Teil(name), H = T, U = G.simplify2(G.offset2(G.offset2(G.union2([...F.values()]), 0.004, 'Miter'), -0.004, 'Miter'), 0.001), L = [], n = Math.round(H / 0.2);
  for (let i = 0; i < n; i++) { const c = G.offset2(sil, -1.4 * (i / (n - 1)), 'Miter'); L.push([i * 0.2, (i + 1) * 0.2, i >= n - 3 ? G.diff2(c, U) : c]); }
  p.dazu('schwarz', G.diff3(G.stack3(L), G.slab(st, 0, 0.4)), [0, H]);
  for (const [s, c] of F) p.dazu(s, G.slab(c, H - E, H), [H - E, H]);
  return p;
}
export function flaechen() {
  const teile = [], teich = (() => { const z = rng(14), sil = G.offset2(G.poly2([fleck(64, 45, 15, z)]), 1, 'Miter'), ufer = G.offset2(sil, -2.6, 'Miter'), wasser = G.opened(G.poly2([fleck(50, 32, 13, rng(33), 0.12)]), 3, 8), wf = G.inter2(wasser, G.offset2(sil, -8.5, 'Miter')), W0 = [];
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const x = i * 15 + (j % 2) * 7.5 + (z() - 0.5) * 4, y = j * 8.4, l = 6 + z() * 4; W0.push(strich([[x - l / 2, y - 0.8], [x - l / 6, y + 1], [x + l / 6, y + 1], [x + l / 2, y - 0.8]], 1.4)); }
    const blatt = (x, y, r, d) => ({ f: lage(eck(...[20, 60, 100, 140, 180, 220, 260, 300, 340].map((w) => [r * Math.cos((w * Math.PI) / 180), r * Math.sin((w * Math.PI) / 180)]), [r * 0.2, 0]), x, y, d), r: 'dunkelgruen' }), stein = (x, y, r, d) => ({ f: lage(eck([-r, -r * 0.4], [-r * 0.3, -r * 0.8], [r * 0.7, -r * 0.6], [r, 0.1 * r], [r * 0.4, r * 0.7], [-r * 0.6, r * 0.6]), x, y, d), r: 'grau' });
    const wiese = bodenmuster('wiese', G.diff2(ufer, G.offset2(wf, 1.4, 'Miter')), rng(2), { dicht: 0.02 });
    const F = male([{ f: formVon(wf), r: 'marineblau', l: 0, b: W0.map((f) => ({ f, r: 'linie' })) }, blatt(-22, 9, 5.4, 30), blatt(-12, 14, 4, 200), blatt(24, -10, 5, 110), stein(33, 13, 6.4, 0), stein(-36, -13, 5.6, 50), stein(6, -20, 4.8, 160)], ufer, 1.3, 5);
    F.set('dunkelgruen', G.union2([F.get('dunkelgruen') || G.empty2(), G.diff2(wiese.get('dunkelgruen'), G.offset2(G.union2([...F.values()]), 1.2, 'Miter'))]));
    return flach('Teich', sil, F, stempel(0, 0, 5)); })();
  const lava = (() => { const z = rng(27), sil = G.offset2(G.poly2([fleck(62, 44, 15, z)]), 1, 'Miter'), innen = G.offset2(sil, -3, 'Miter'), P = pflaster(70, 21, z, 0.7, 3.4), schollen = P.filter(() => z() > 0.14), kern = P.filter((p) => !schollen.includes(p));
    const F = male([{ f: formVon(innen), r: 'rotbasic', l: 0 }, ...schollen.map((p) => ({ f: form(p), r: 'linie', l: 0.9, b: [{ f: lage(form(p.map(([x, y]) => { const c = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]); return [c[0] + (x - c[0]) * 0.5, c[1] + (y - c[1]) * 0.5]; }))), r: 'grau', l: 0 }] })), ...kern.map((p) => ({ f: form(p), r: 'rotbasic', l: 0 }))], innen, 1.3, 5);
    return flach('Lavafeld', sil, F, stempel(0, 0, 5)); })();
  const wald = (() => { const z = rng(41), sil = G.offset2(G.poly2([fleck(60, 43, 15, z)]), 1, 'Miter'), feld = G.offset2(sil, -2.6, 'Miter'), wurzel = [strich([[-30, -6], [-14, 2], [4, -2], [18, 8]], 4.4), strich([[-14, 2], [-10, 16]], 3.8), strich([[4, -2], [14, -14], [28, -16]], 3.8)], stand = [[-34, 14], [30, 20]];
    const st = (x, y, r, d) => ({ f: lage(eck([-r, -r * 0.4], [-r * 0.3, -r * 0.8], [r * 0.7, -r * 0.6], [r, 0.1 * r], [r * 0.4, r * 0.7], [-r * 0.6, r * 0.6]), x, y, d), r: 'grau' }), dinge = [st(-34, 12, 6.4, 20), st(32, 6, 5.4, 80), st(-6, -24, 6, 140), st(12, 24, 5, 200)];
    const sperre = G.offset2(G.union2([...wurzel.map(flaecheVon), ...dinge.map((q) => flaecheVon(q.f))]), 1.6, 'Miter'), wiese = bodenmuster('wiese', G.diff2(feld, sperre), rng(5), { dicht: 0.02 });
    const F = male(dinge, feld, 1.3, 5); F.set('dunkelgruen', wiese.get('dunkelgruen'));
    return flach('Waldboden', sil, F, stempel(0, 0, 5)); })();
  teile.push(teich, lava, wald);
  return { id: 'flaechen', titel: 'Geländeflächen', gruppe: 'gelaende', teile };
}
/** Hügel aus stapelbaren Stufen: Fels in drei Bänken mit schwarzen Fugen, oben Wiese. Jede Stufe 12,8 mm, zwei Stufen rund ein Zoll. */
export function huegel() {
  const teile = [], bank = 4.2, S0 = [['Hügel, Stufe 1', 80, 60, 17, 52], ['Hügel, Stufe 2', 51, 38, 14, 77], ['Hügel, Stufe 3', 27, 22.5, 11, 18]];
  for (const [name, a, b, n, saat] of S0) {
    const z = rng(saat), P0 = fleck(a, b, n, z, 0.11), p = new Teil(name), L = { grau: [], schwarz: [] }, H = 12.8; let cs = G.poly2([P0]);
    // Risse im Fels: schmale Dreieckskerben an zufälligen Stellen des Randes
    const kerbe = (c, k) => {
      const P = c.toPolygons().sort((p1, p2) => p2.length - p1.length)[0], S = [0]; for (let i = 0; i < P.length; i++) { const q = P[(i + 1) % P.length]; S.push(S[i] + Math.hypot(q[0] - P[i][0], q[1] - P[i][1])); }
      const K = []; for (let j = 0; j < k; j++) { const s = ((j + 0.2 + z() * 0.6) / k) * S[P.length]; let i = 0; while (i < P.length - 1 && s > S[i + 1]) i++; const p = P[i], q = P[(i + 1) % P.length], l = S[i + 1] - S[i], t = (s - S[i]) / l, d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], N = [d[1], -d[0]], m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], w = 1 + z() * 0.9, tf = 1.6 + z() * 1.4; K.push([[m[0] - d[0] * w + N[0] * 0.6, m[1] - d[1] * w + N[1] * 0.6], [m[0] + d[0] * w + N[0] * 0.6, m[1] + d[1] * w + N[1] * 0.6], [m[0] - N[0] * tf, m[1] - N[1] * tf]]); }
      return G.diff2(c, G.union2(K.map((t) => G.poly2([t]))));
    };
    for (let i = 0; i < 3; i++) { const u = i * bank, o = i === 2 ? H - E : u + bank - 0.6, c = kerbe(cs, Math.round(n * 1.5)); L.grau.push([u, o, c]); if (i < 2) L.schwarz.push([o, u + bank, G.offset2(c, 0.4, 'Miter')]); else L.oben = c; cs = G.offset2(G.poly2([cs.toPolygons().sort((p1, p2) => p2.length - p1.length)[0].map(([x, y]) => [x * (1 - (0.6 + z()) / a), y * (1 - (0.6 + z()) / b)])], 'NonZero'), -1.7, 'Miter'); }
    const feld = G.offset2(L.oben, -1.2, 'Miter'), F = bodenmuster('wiese', feld, z, { dicht: 0.012 });
    bodenfarbe({ dazu: (f, m, r) => p.dazu(f, G.translate3(m, 0, 0, H - E), [H - E, H]) }, L.oben, E, F, 'schwarz');
    p.dazu('grau', G.diff3(G.stack3(L.grau), G.slab(stempel(0, 0, Math.min(5, a / 6.6)), 0, 0.4)), ...L.grau.map(([u, o]) => [u, o]));
    p.dazu('schwarz', G.stack3(L.schwarz), ...L.schwarz.map(([u, o]) => [u, o]));
    teile.push(p);
  }
  return { id: 'huegel', titel: 'Stapelhügel', gruppe: 'gelaende', teile };
}
