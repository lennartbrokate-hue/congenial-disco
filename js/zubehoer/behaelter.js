// behaelter.js – Würfelbehälter: Wappenbox (Set aus sieben Würfeln), Würfelfass (Schraubdeckel), Würfelarena (Schale), Würfelkerker.
//
// Die Wappenbox hat bewusst keine sechseckige Grundform mit sieben Waben: Für das Innere einer solchen Box gibt es in den USA eine
// Markenanmeldung (Nr. 88125640), und auch 3D-Druck-Entwürfe wurden deswegen schon gemeldet. Schildform und Aufteilung 3-3-1 sind eigen.
import * as G from '../lib/geo.js';
import { textStraight } from '../lib/text.js';
import { T, E, STEHT, Teil, platte, male, rechteck, vieleck, flaecheVon, vers, drehX, drehY, drehZ, rng } from './bau.js';
import { quader, strich, w20, w20klein, pflaster, bretter, form, eck, lage, zus, abb } from './muster.js';
import { stempel, bodenfarbe, mauerkranz, rille } from './koerper3d.js';
import { emblem } from '../figur/embleme.js';

const ecken8 = (r, x = 0, y = 0, f = 0.4142) => G.poly2([[[r, r * f], [r * f, r], [-r * f, r], [-r, r * f], [-r, -r * f], [-r * f, -r], [r * f, -r], [r, -r * f]].map(([a, b]) => [a + x, b + y])]);
export const WAPPEN = [[-45.4, 45.4], [-45.4, -10], [-38.4, -28], [-22.4, -45], [0, -58], [22.4, -45], [38.4, -28], [45.4, -10], [45.4, 45.4]];

/** Schrift als Teil-Form (mm) für male(): Fläche der Buchstaben in Polygonen. */
export function schrift(t, cap, x, y, luft = 0.5) { const p = textStraight(t, 'fira-xb', cap, x, y, luft).cs.toPolygons(), fl = (c) => { let a = 0; for (let i = 0; i < c.length; i++) { const q = c[(i + 1) % c.length]; a += c[i][0] * q[1] - q[0] * c[i][1]; } return a; }; return { a: p.filter((c) => fl(c) > 0), s: p.filter((c) => fl(c) < 0) }; }

/** Größte Schrifthöhe bis cap, mit der t in die Breite b passt; 0, wenn die Buchstaben dünner als 1 mm würden. */
export function schriftHoehe(t, cap, b, luft = 0.4) { for (let c = cap; c >= 4.6 - 1e-6; c -= 0.2) if (textStraight(t, 'fira-xb', c, 0, 0, luft).width <= b) return c; return 0; }
/** Wappen als Teil-Form in einen Kreis mit Radius r; null, wenn der W20 gewählt ist. */
export const wappen = (o, r, x = 0, y = 0) => (!o.zeichen || o.zeichen === 'w20' ? null : emblem(o.zeichen, x, y, r));

export function wappenbox(o = {}) {
  const P = G.poly2([WAPPEN]), px = 28.4, r = 13.25, tief = 21, boden = 1.6, H = boden + tief, stufe = 6, wand = 2, luft = 0.2, box = new Teil('Wappenbox'), deckel = new Teil('Deckel');
  const plaetze = [[-px, px], [0, px], [px, px], [-px, 0], [0, 0], [px, 0], [0, -px]], loecher = G.union2(plaetze.map(([x, y]) => ecken8(r, x, y)));
  const innen = G.offset2(P, -(wand + luft), 'Miter');
  const nase = (h, d) => [[0, 45.4], [-45.4, 14], [45.4, 14]].map(([x, y]) => (x ? G.rect2(2 * d + 2 * (wand + luft), 16, x, y) : G.rect2(34, 2 * d + 2 * (wand + luft), x, y))); // Rastnasen an drei geraden Seiten
  let k = G.union3([G.slab(P, 0, H - stufe), G.slab(innen, H - stufe, H)]);
  // Rastnasen 0,35 mm, oben und unten angeschrägt
  const n0 = H - 3.6, prof = [0.1, 0.2, 0.35, 0.35, 0.2, 0.1];
  prof.forEach((d, i) => { k = G.union3([k, G.slab(G.inter2(G.offset2(innen, d, 'Miter'), G.union2(nase(0, 4))), n0 + i * 0.2, n0 + (i + 1) * 0.2)]); });
  k = G.diff3(k, G.union3([G.slab(loecher, boden, H), G.slab(G.offset2(loecher, 0.6, 'Miter'), H - 0.6, H), G.slab(stempel(0, 6, 5), 0, 0.4)]));
  // Griffmulden unter dem Deckel, links und rechts
  for (const s of [-1, 1]) for (let i = 0; i < 25; i++) { const z = H - stufe - 5 + i * 0.2, t = Math.min(1, (i + 1) / 8); k = G.diff3(k, G.slab(G.rect2(2 * 1.5 * t, 22, s * 45.4, -2), z, z + 0.2)); }
  box.dazu('schwarz', k, [0, H]);
  box.bei(vers(0, 0, 0));
  // Deckel: gedruckt mit dem Wappen nach unten
  const D = 2.4, tiefD = stufe + D, z20 = w20(25, 1.7), cap = o.text ? schriftHoehe(o.text, 6.2, 72) : 0, my = cap ? -4 : 2, wa = wappen(o, cap ? 25 : 27, 0, my - 3); // mit Namensband rückt das Zeichen nach unten
  const motiv = [
    { f: form(WAPPEN), r: 'grau', l: 0 },
    { f: form(WAPPEN.map(([x, y]) => [x * 0.905, (y + 1) * 0.905 - 1])), r: 'linie', l: 0 },
    { f: eck([-39, 39.4], [-1, 39.4], [-1, -49.4], [-19.6, -38.6], [-33, -24.4], [-39, -9]), r: 'rotbasic', l: 0 }, { f: eck([39, 39.4], [1, 39.4], [1, -49.4], [19.6, -38.6], [33, -24.4], [39, -9]), r: 'grau', l: 0 },
    ...(wa ? [{ f: wa, r: 'beige' }] : [
      { f: lage(z20.umriss, 0, my, 0, 1.075), r: 'linie', l: 0 },
      { f: lage(z20.mitte, 0, my), r: 'beige', l: 0, b: [{ f: schrift('20', 8.6, 0, my - 1.4, 0.7), r: 'linie' }] }, ...z20.kante.map((f) => ({ f: lage(f, 0, my), r: 'beige', l: 0 })), ...z20.rand.map((f) => ({ f: lage(f, 0, my), r: 'rotbasic', l: 0 }))]),
    ...(cap ? [{ f: eck([-39, 28.4], [39, 28.4], [39, 39.4], [-39, 39.4]), r: 'linie', l: 0 }, { f: eck([-39, 30], [39, 30], [39, 39.4], [-39, 39.4]), r: 'beige', l: 0, b: [{ f: schrift(o.text, cap, 0, 34.7, 0.4), r: 'linie' }] }] : []),
  ];
  const vorn = male(motiv, P, 1.5, 5), spiegel = new Map([...vorn].map(([s, c]) => [s, G.mirrorX2(c)])), PS = G.mirrorX2(P), IS = G.mirrorX2(G.offset2(P, -wand, 'Miter'));
  const U = G.simplify2(G.offset2(G.offset2(G.union2([...spiegel.values()]), 0.004, 'Miter'), -0.004, 'Miter'), 0.001);
  let d = G.stack3([[0, E, G.diff2(PS, U)], [E, D, PS], [D, tiefD, G.diff2(PS, IS)]]);
  // Rillen für die Rastnasen (im Deckel liegt die Rille 0,35 mm tief, dieselbe Höhe über der Stufe)
  const zr = tiefD - (n0 - (H - stufe)) - 1.2;
  prof.forEach((q, i) => { d = G.diff3(d, G.slab(G.inter2(G.offset2(IS, q, 'Miter'), G.union2(nase(0, 4.6))), zr - 0.2 + i * 0.28 - (i * 0.28) % 0.2, zr + 0.2 + i * 0.28 - (i * 0.28) % 0.2)); });
  d = G.diff3(d, G.slab(G.offset2(IS, 0.4, 'Miter'), tiefD - 0.4, tiefD)); // Einführfase
  deckel.dazu('schwarz', d, [0, tiefD]);
  for (const [s, c] of spiegel) deckel.dazu(s, G.slab(c, 0, E), [0, E]);
  deckel.bei(drehY(180), vers(0, 0, H - stufe + tiefD));
  return { id: 'wappenbox', titel: 'Wappenbox', gruppe: 'behaelter', teile: [box, deckel], maße: [90.8, 103.4, H - stufe + tiefD], hinweise: o.text && !cap ? ['Der Name ist zu lang für das Band auf dem Deckel – kürzer passt er.'] : [] };
}

// ---------------------------------------------------------------- Würfelfass
/** Mehrgängiges Gewinde als gedrehter Querschnitt. r: Kernradius, Zahn 1,2 mm tief, 4 mm Teilung, Flanken 45° (Maße der probegedruckten Schraubdose, Modell 08). */
function gewinde(r, hoch, gaenge, weiter = 0) {
  const teilung = 4, tiefe = 1.2, steig = teilung * gaenge, N = 360, P = [];
  for (let i = 0; i < N; i++) {
    const s = (((i / N) * steig) % teilung + teilung) % teilung, h = s < 0.8 ? tiefe : s < 0.8 + tiefe ? tiefe - (s - 0.8) : s < 1.6 + tiefe ? 0 : s - 1.6 - tiefe, R = r + h + weiter, w = (i / N) * 2 * Math.PI;
    P.push([R * Math.cos(w), R * Math.sin(w)]);
  }
  const n = G.zUnits(hoch);
  return G.track(G.poly2([P]).extrude(n, Math.max(8, Math.round(n / 2)), (360 * hoch) / steig));
}
export function wuerfelfass(o = {}) {
  const HG = 72, TR = 46, rz = (z) => 33.4 - 0.0042 * (z - 36) ** 2, dauben = 16, S = 96, w = 2.6;
  const ring = (z, extra = 0) => { const R = rz(z) + extra, P = []; for (let i = 0; i < S; i++) { const a = (i / S) * 2 * Math.PI; P.push([R * Math.cos(a), R * Math.sin(a)]); } return P; };
  // Dauben: schmale Rillen, dazwischen leicht abgeflacht
  const daube = (z) => { const R = rz(z), P = []; for (let i = 0; i < dauben; i++) { const a = (i / dauben) * 2 * Math.PI, b = ((i + 1) / dauben) * 2 * Math.PI, d = 0.5 / R; const q = (w, r) => [r * Math.cos(w), r * Math.sin(w)]; P.push(q(a - d, R - 0.7), q(a + d, R - 0.7)); for (let k = 0; k <= 4; k++) { const t = a + d * 1.7 + ((b - a - d * 3.4) * k) / 4; P.push(q(t, R)); } } return G.poly2([P]); };
  const reifen = [[6, 11], [19, 24], [HG - 24, HG - 19], [HG - 11, HG - 6]], istReif = (z) => reifen.find(([a, b]) => z >= a - 1e-6 && z < b - 1e-6);
  const aussen = (z) => { const q = istReif(z + 0.1); if (!q) return daube(z + 0.1); const e = Math.min(0.9, Math.min(z - q[0], q[1] - z - 0.2) + 0.3); return G.poly2([ring(z + 0.1, e)]); };
  const fass = new Teil('Fass'), deckel = new Teil('Deckel'), halsR = 26.6, halsH = 9;
  const schicht = (T0, z0, z1, innen, ab = (z) => z) => { // je Farbe zusammenhängende Schichten
    let i = z0; const L = { braun: [], schwarz: [] };
    for (; i < z1 - 1e-6; i = Math.round((i + 0.2) * 5) / 5) { const f = istReif(i + 0.1) ? 'schwarz' : 'braun', c = innen(i); L[f].push([ab(i), ab(i) + 0.2, c ? G.diff2(aussen(i), c) : aussen(i)]); }
    for (const f of ['braun', 'schwarz']) if (L[f].length) { const zs = []; for (const [a, b] of L[f]) { const l = zs[zs.length - 1]; if (l && Math.abs(l[1] - a) < 1e-6) l[1] = b; else zs.push([a, b]); } T0.dazu(f, G.stack3(L[f]), ...zs); }
  };
  const boden = 2.4, hohl = (z) => (z < boden ? null : G.circle2(Math.min(rz(z) - w, halsR - 2.2 + Math.max(0, TR - 1 - z) * 1), 96));
  schicht(fass, 0, TR, hohl);
  // Hals mit Außengewinde, außen oben angefast
  const fase = G.union3([G.slab(G.circle2(halsR + 3, 96), 0, halsH - 1.2), ...[0, 1, 2, 3, 4, 5].map((i) => G.slab(G.circle2(halsR + 1.2 - i * 0.2, 96), halsH - 1.2 + i * 0.2, halsH - 1 + i * 0.2))]);
  const hals = G.diff3(G.inter3(gewinde(halsR, halsH, 2), fase), G.slab(G.circle2(halsR - 2.2, 96), 0, halsH));
  fass.dazu('braun', G.translate3(hals, 0, 0, TR), [TR, TR + halsH]);
  const st = G.slab(stempel(0, 0, 4.6), 0, 0.4);
  fass.je.get('braun').m = [G.diff3(G.union3(fass.je.get('braun').m), st)];
  fass.bei(vers(0, 0, 0));
  // Deckel kopfüber: Fassboden mit Brettern liegt unten
  const DH = HG - TR, kopf = 2.6, R0 = rz(HG), brett = male([{ f: bretter([-32, -32, 32, 32], rng(4), { breit: 9.4, fuge: 1.5 }), r: 'braun', l: 0 }, { f: form(ring(HG).map(([x, y]) => [(x * 15.4) / R0, (y * 15.4) / R0])), r: 'linie', l: 0 }, { f: wappen(o, 12.6) || w20klein(13.6, 1.6).flaechen, r: 'beige', l: 0 }], G.circle2(R0 - 0.7, 96), 1.4, 5);
  const ab = (z) => HG - z - 0.2; // Höhe über der Druckplatte
  const mitF = G.union2([...brett.values()]), glatt = G.simplify2(G.offset2(G.offset2(mitF, 0.004, 'Miter'), -0.004, 'Miter'), 0.001);
  const kopfschicht = G.diff3(G.stack3([0, 1, 2].map((i) => [i * 0.2, (i + 1) * 0.2, G.diff2(aussen(HG - 0.2 - i * 0.2), G.mirrorX2(glatt))])), G.empty3());
  deckel.dazu('schwarz', kopfschicht, [0, E]);
  for (const [s, c] of brett) deckel.dazu(s, G.slab(G.mirrorX2(c), 0, E), [0, E]);
  const lu = 0.4, innenR = halsR - 2.2;
  const L = { braun: [], schwarz: [] };
  for (let i = 3; i < Math.round(DH / 0.2); i++) { const z = HG - 0.2 * (i + 1), f = istReif(z + 0.1) ? 'schwarz' : 'braun'; L[f].push([i * 0.2, (i + 1) * 0.2, aussen(z)]); }
  const muttertief = halsH + 0.8, freiraum = G.union3([G.slab(G.circle2(innenR, 96), kopf, DH), G.translate3(G.transform3(gewinde(halsR, muttertief, 2, lu), [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, -1, 0, 0, 0, G.zUnits(muttertief), 1]), 0, 0, DH - muttertief), G.union3([0, 1, 2, 3, 4, 5].map((i) => G.slab(G.circle2(halsR + 1.2 + lu + 0.3 - i * 0.2, 96), DH - (i + 1) * 0.2, DH - i * 0.2)))]);
  for (const f of ['braun', 'schwarz']) if (L[f].length) { const zs = []; for (const [a, b] of L[f]) { const l = zs[zs.length - 1]; if (l && Math.abs(l[1] - a) < 1e-6) l[1] = b; else zs.push([a, b]); } deckel.dazu(f, G.diff3(G.stack3(L[f]), freiraum), ...zs); }
  deckel.bei(drehY(180), vers(0, 0, HG));
  return { id: 'wuerfelfass', titel: 'Würfelfass', gruppe: 'behaelter', teile: [fass, deckel], maße: [66.8, 66.8, HG], innenR };
}

// ---------------------------------------------------------------- Würfelarena
export function wuerfelarena(o = {}) {
  const zuf = rng(21), a = 88, P = [[a, a * 0.4142], [a * 0.4142, a], [-a * 0.4142, a], [-a, a * 0.4142], [-a, -a * 0.4142], [-a * 0.4142, -a], [a * 0.4142, -a], [a, -a * 0.4142]], sil = G.poly2([P]), p = new Teil('Würfelarena'), H = 3;
  const tuerme = G.union2(P.map(([x, y]) => G.rotate2(ecken8(8.4), 22.5)).map((t, i) => G.translate2(t, P[i][0] * 0.965, P[i][1] * 0.965))), umriss = G.union2([sil, tuerme]);
  const ring = G.diff2(sil, G.offset2(sil, -4.4, 'Miter')), z = w20(40, 2), stein = G.union2([ring, tuerme]);
  const kreis = (r, n = 8, d = 22.5) => form(Array.from({ length: n }, (_, i) => [r * Math.cos(((d + (i * 360) / n) * Math.PI) / 180), r * Math.sin(((d + (i * 360) / n) * Math.PI) / 180)]));
  const wa = wappen(o, 36), F = male([
    { f: form(...pflaster(96, 12.4, zuf, 0.62, 1.7)), r: 'grau', l: 0 }, { f: kreis(54), r: 'linie', l: 0 },
    { f: kreis(52.4), r: 'rotbasic', l: 0 }, { f: kreis(46.6), r: 'linie', l: 0 },
    ...(wa ? [{ f: kreis(45), r: 'rotbasic', l: 0 }, { f: wa, r: 'beige' }] : [{ f: lage(z.mitte, 0, 0), r: 'beige', l: 0, b: [{ f: schrift('20', 13, 0, -2.4, 1), r: 'linie' }] }, ...z.kante.map((f) => ({ f, r: 'beige', l: 0 })), ...z.rand.map((f) => ({ f, r: 'rotbasic', l: 0 }))]),
  ], G.diff2(sil, G.offset2(stein, 1.5, 'Miter')), 1.6, 8);
  F.set('grau', G.union2([F.get('grau'), stein]));
  bodenfarbe(p, umriss, H, F, 'schwarz', G.slab(stempel(0, 0, 7), 0, 0.4));
  mauerkranz(p, { P, dick: 4.4, z0: H, hoch: 13, zinne: 5, breit: 11, luecke: 8, reihe: 6, zuf });
  // Ecktürme mit schwarzer Kappe
  const tH = 25; let t = G.slab(tuerme, H, tH - E);
  t = G.diff3(t, G.union3([9, 15, 21].map((h) => rille(tuerme, h - 0.6, h + 0.4, 0.6))));
  p.dazu('grau', t, [H, tH - E]); p.dazu('schwarz', G.slab(tuerme, tH - E, tH), [tH - E, tH]);
  p.bei(vers(0, 0, 0));
  return { id: 'wuerfelarena', titel: 'Würfelarena', gruppe: 'behaelter', teile: [p], maße: [2 * a + 12, 2 * a + 12, tH] };
}

// ---------------------------------------------------------------- Würfelkerker
export function wuerfelkerker(o = {}) {
  const zuf = rng(9), A = 28, H = 3, hoch = 34, rahmen = 5, zelle = new Teil('Zelle'), deckel = new Teil('Kerkerdeckel'), sil = G.rect2(2 * A, 2 * A), innen = G.rect2(2 * A - 13, 2 * A - 13);
  const saeulen = G.union2([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => G.rect2(8, 8, x * (A - 4), y * (A - 4)))), rueck = G.rect2(2 * A, 6, 0, A - 3), stein = G.union2([saeulen, rueck]);
  const F = male([{ f: form(...pflaster(36, 9, zuf, 0.6, 1.5)), r: 'grau', l: 0 }], G.diff2(G.rect2(2 * A - 9, 2 * A - 9), G.offset2(stein, 1.2, 'Miter')), 1.4, 5);
  bodenfarbe(zelle, sil, H, F, 'schwarz', G.slab(stempel(0, 0, 4.6), 0, 0.4));
  const top = H + hoch + rahmen, gitter = [];
  for (const [n, f] of [['v', (t) => [t, -A + 4]], ['l', (t) => [-A + 4, t]], ['r', (t) => [A - 4, t]]]) for (const t of [-11.4, -3.8, 3.8, 11.4]) { const [x, y] = f(t); gitter.push(G.rotate2(G.circle2(1.7, 8), 22.5)); gitter[gitter.length - 1] = G.translate2(gitter[gitter.length - 1], x, y); }
  let st = G.slab(stein, H, H + hoch);
  // Fugen in Säulen und Rückwand
  st = G.diff3(st, G.union3([6.8, 13.6, 20.4, 27.2].map((h) => rille(stein, H + h - 0.4, H + h + 0.6, 0.5))));
  // je Schicht nur eine Farbe: Sockel schwarz (so hoch wie der liegende Deckel), Säulen, Gitter und Rahmen grau
  const zs = 5.6, mitGitter = G.union3([st, G.slab(G.union2(gitter), H, H + hoch)]), halb = (a, b) => G.inter3(mitGitter, G.slab(G.rect2(200, 200), a, b));
  zelle.dazu('schwarz', halb(H, zs), [H, zs]); zelle.dazu('grau', halb(zs, H + hoch), [zs, H + hoch]);
  // Oberer Rahmen: verbindet Säulen und Gitter, innen eine Stufe für den Deckel
  // unten so schmal wie das Gitter, dann mit 45° auf volle Breite – sonst hinge die Vorderkante zwischen den Säulen frei in der Luft
  const stufen = []; for (let i = 0; i < Math.round(rahmen / 0.2); i++) { const a = Math.max(0, 2.2 - i * 0.2), b = Math.max(0, 0.8 - i * 0.2); stufen.push([H + hoch + i * 0.2, H + hoch + (i + 1) * 0.2, G.union2([G.diff2(G.offset2(sil, -a, 'Miter'), G.offset2(innen, b, 'Miter')), G.diff2(stein, G.offset2(innen, b, 'Miter'))])]); }
  let ra = G.stack3(stufen);
  const fr = G.diff2(G.offset2(sil, 1, 'Miter'), G.offset2(sil, -0.5, 'Miter')), sf = []; for (let i = -2; i <= 2; i++) sf.push(G.rect2(1, 200, i * 10.4 + 5.2, 0), G.rect2(200, 1, 0, i * 10.4 + 5.2));
  ra = G.diff3(ra, G.slab(G.inter2(fr, G.union2(sf)), H + hoch + 2.4, top));
  zelle.dazu('grau', ra, [H + hoch, top]);
  zelle.bei(vers(0, 0, 0));
  // Deckel, Schild nach unten gedruckt
  const D = 2.6, B = 30.5, DS = G.rect2(2 * B, 2 * B), t = o.text ?? 'SCHULDIG', cap = t ? schriftHoehe(t, 7.5, 52, 0.45) : 0, z = cap ? w20klein(15, 1.7, 0, -9.6) : w20klein(21, 2), wa = wappen(o, cap ? 14.6 : 21, 0, cap ? -9.6 : 0);
  const vorn = male([{ f: eck([-B, -B], [B, -B], [B, B], [-B, B]), r: 'grau', l: 0 }, ...(cap ? [{ f: eck([-28, 11.4], [28, 11.4], [28, 26.6], [-28, 26.6]), r: 'beige', b: [{ f: schrift(t, cap, 0, 19, 0.45), r: 'linie' }] }] : []),
    ...(wa ? [{ f: wa, r: 'rotbasic' }] : [{ f: lage(z.umriss, 0, 0), r: 'linie', l: 0 }, { f: z.flaechen, r: 'rotbasic', l: 0 }])], DS, 1.4, 4);
  const zap = G.offset2(innen, -0.25, 'Miter'), W = new Map([...vorn].map(([s, c]) => [s, G.mirrorX2(c)])), U = G.simplify2(G.offset2(G.offset2(G.union2([...W.values()]), 0.004, 'Miter'), -0.004, 'Miter'), 0.001);
  deckel.dazu('schwarz', G.stack3([[0, E, G.diff2(DS, U)], [E, D, DS], [D, D + 3, G.diff2(zap, G.offset2(zap, -2.4, 'Miter'))]]), [0, D + 3]);
  for (const [s, c] of W) deckel.dazu(s, G.slab(c, 0, E), [0, E]);
  deckel.bei(drehY(180), vers(0, 0, top + D));
  return { id: 'wuerfelkerker', titel: 'Würfelkerker', gruppe: 'behaelter', teile: [zelle, deckel], maße: [61, 61, top + D], hinweise: t && !cap ? ['Das Wort ist zu lang für das Schild – kürzer passt es.'] : [] };
}
