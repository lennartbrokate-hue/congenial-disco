// helfer.js – Spielhilfen, die genau zu den flachen Figuren passen: Zustandsringe, Marschblock, Messschwert und Messdolch.
import * as G from '../lib/geo.js';
import { T, E, SPIEL, STEHT, Teil, platte, male, vonHinten, rechteck, vieleck, flaecheVon, vers, rng } from './bau.js';
import { strich, form, eck, lage, zus, abb, pflaster } from './muster.js';
import { stempel, bodenfarbe } from './koerper3d.js';
import { bodenmuster } from './gelaende.js';
import { schrift } from './behaelter.js';
import { EMBLEME } from '../figur/embleme.js';
import { baseBreite } from '../params.js';

const tropfen = eck([0, 11.4], [5, 3.4], [8, -3], [6.6, -8.4], [2.6, -11], [-2.6, -11], [-6.6, -8.4], [-8, -3], [-5, 3.4]);
const schild = eck([-9, 10], [0, 11.6], [9, 10], [9, 0], [5.6, -7], [0, -11.6], [-5.6, -7], [-9, 0]);
/** Zustände: Zeichen, Farbe, Bedeutung. Bewusst kein Blitz – er ist der verbotenen Sigrune zu nah. */
export const ZUSTAENDE = [
  ['brennt', EMBLEME.flamme.f, 'rotbasic'], ['verflucht', EMBLEME.totenkopf.f, 'rotbasic'], ['markiert', EMBLEME.auge.f, 'rotbasic'],
  ['vergiftet', tropfen, 'gruen'], ['geheilt', EMBLEME.herz.f, 'gruen'], ['geschützt', schild, 'marineblau'], ['betäubt', EMBLEME.stern.f, 'marineblau'], ['schläft', EMBLEME.mond.f, 'marineblau'],
];
/** Ring um eine Base (D: Durchmesser oder Länge unten, form: rund oder oval), vorn eine Lasche mit dem Zeichen. */
export function zustandsringe(D = 32, form = 'rund') {
  const base = form === 'oval' ? G.scale2(G.circle2(D / 2, 128), 1, baseBreite('oval', D) / D) : G.circle2(D / 2, 96), um = (d) => G.offset2(base, d, 'Round', 96), tief = baseBreite(form, D) / 2;
  const teile = ZUSTAENDE.map(([name, z, farbe]) => {
    const y = -(tief + 0.35 + 4.4) - 5.4, p = new Teil(`Ring „${name}“`), lasche = flaecheVon(eck([-8.8, y + 9], [8.8, y + 9], [8.8, y - 4.4], [0, y - 11], [-8.8, y - 4.4]));
    const voll = G.union2([um(4.75), lasche]), sil = G.diff2(voll, um(0.35)), b = Math.max(...z.a.flat().map((q) => Math.hypot(q[0], q[1])));
    const band = G.diff2(G.offset2(voll, -1.1, 'Round', 32), um(1.45)), P = band.toPolygons(), A = (c) => { let a = 0; for (let i = 0; i < c.length; i++) { const q = c[(i + 1) % c.length]; a += c[i][0] * q[1] - q[0] * c[i][1]; } return a; };
    const F = male([{ f: { a: P.filter((c) => A(c) > 0), s: P.filter((c) => A(c) < 0) }, r: farbe, l: 0, b: [{ f: lage(z, 0, y + 0.6, 0, 6.6 / b), r: 'linie' }] }], sil, 1.1, 2.5);
    bodenfarbe(p, sil, T, F, 'schwarz');
    return p;
  });
  return { id: 'zustandsringe', titel: 'Zustandsringe', gruppe: 'helfer', teile, D };
}

/** Marschblock: Standplatte mit durchgehenden Nuten – ganze Trupps ohne Base hineinstecken, zusammen bewegen oder verstauen. */
export function marschblock(o = {}) {
  const L = o.laenge || 126, reihen = o.reihen || 2, ab = 30, B = reihen * ab + 6, H = 4.4, tief = 3.4, sil = G.poly2([[[-L / 2, -B / 2 + 5], [-L / 2 + 5, -B / 2], [L / 2 - 5, -B / 2], [L / 2, -B / 2 + 5], [L / 2, B / 2 - 5], [L / 2 - 5, B / 2], [-L / 2 + 5, B / 2], [-L / 2, B / 2 - 5]]]), p = new Teil('Marschblock');
  const nut = (y) => { const f = rechteck(-L / 2 + 5, y - T / 2 - SPIEL, L / 2 - 5, y + T / 2 + SPIEL), r = []; for (let x = -L / 2 + 10; x < L / 2 - 8; x += 8) r.push(rechteck(x - 0.6, y + T / 2 + SPIEL - 0.3, x + 0.6, y + T / 2 + SPIEL + 0.3)); return G.diff2(f, G.union2(r)); };
  const nuten = G.union2(Array.from({ length: reihen }, (_, i) => nut((i - (reihen - 1) / 2) * ab))), breit = G.offset2(nuten, 0.3, 'Miter');
  const F = bodenmuster('stein', G.diff2(G.offset2(sil, -1.2, 'Miter'), G.offset2(nuten, 1.2, 'Miter')), rng(13), { zelle: 9.4 });
  bodenfarbe(p, sil, H, F, 'schwarz', G.union3([G.slab(nuten, H - tief, H), G.slab(breit, H - 0.4, H), G.slab(stempel(0, 0, 5), 0, 0.4)]));
  return { id: 'marschblock', titel: 'Marschblock', gruppe: 'helfer', teile: [p], hoch: H, reihen, ab };
}

const ZOLL = 25.4;
/** Messschwert: vom Knauf bis zur Spitze genau 12 Zoll, Rückseite in Zentimetern. zoll = 6 ergibt den Messdolch. */
function messklinge(name, zoll) {
  const L = zoll * ZOLL, gross = zoll > 8, g0 = gross ? 58 : 38, g1 = g0 + (gross ? 9 : 7), pb = gross ? 32 : 21, kb = gross ? 12.4 : 11, spitz = gross ? 26 : 20;
  const knauf = eck([-5, 0], [5, 0], [9, 4], [9, 10], [5.4, 14], [-5.4, 14], [-9, 10], [-9, 4]), griff = eck([-5.6, 13], [5.6, 13], [6.6, g0 / 2 + 7], [5.6, g0 + 1], [-5.6, g0 + 1], [-6.6, g0 / 2 + 7]);
  const parier = eck([-pb, g0 + 5], [-pb + 5, g0 - 1.6], [-9, g0 + 0.6], [9, g0 + 0.6], [pb - 5, g0 - 1.6], [pb, g0 + 5], [pb - 6, g1 + 1], [-pb + 6, g1 + 1]), klinge = eck([-kb, g1], [kb, g1], [kb * 0.94, L - spitz], [1.6, L], [-1.6, L], [-kb * 0.94, L - spitz]);
  const sil = G.union2([knauf, griff, parier, klinge].map(flaecheVon));
  const seite = (cm) => {
    const e = cm ? 10 : ZOLL, n = Math.floor(L / e + 1e-6), D = [], G0 = [];
    for (let i = 1; i <= n; i++) {
      const y = i * e; if (y > L - (cm ? 9 : 12)) continue;
      const zahl = cm ? i % 5 === 0 : true;
      if (y < g0 - 2) { G0.push(strich([[-9, y], [9, y]], cm && !zahl ? 1.2 : 1.8)); continue; }
      if (y < g1 + 3.6) continue;
      for (const s of [-1, 1]) D.push(strich([[s * (kb + 1), y], [s * (kb - kb * (!zahl ? 0.34 : i > 9 ? 0.29 : 0.42)), y]], zahl ? 1.6 : 1.2));
      if (zahl && y > g1 + 6) D.push(schrift(String(i), 7.6, 0, y, 0.35));
      if (!cm && y + e / 2 < L - 14) for (const s of [-1, 1]) D.push(strich([[s * (kb + 1), y + e / 2], [s * (kb - 3.4), y + e / 2]], 1.2));
    }
    return [{ f: griff, r: 'braun', b: G0.map((f) => ({ f, r: 'linie' })) }, { f: knauf, r: 'gelb' }, { f: klinge, r: 'grau', b: D.map((f) => ({ f, r: 'linie' })) }, { f: parier, r: 'gelb' }];
  };
  const p = platte(name, { sil, vorn: male(seite(false), sil, 1.3, 2.5), hinten: vonHinten(male(seite(true), G.mirrorX2(sil), 1.3, 2.5)) });
  p.info.laenge = L;
  return p;
}
export function messklingen() { return { id: 'messklingen', titel: 'Messschwert und Messdolch', gruppe: 'helfer', teile: [messklinge('Messschwert 12 Zoll', 12), messklinge('Messdolch 6 Zoll', 6)] }; }
