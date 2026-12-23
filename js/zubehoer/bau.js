// bau.js – Grundlagen fürs Zubehör: farbige Platten im Stil der Figuren, Lage im Zusammenbau, Netze.
// Wie im Rest des Generators rechnet der Geometriekern in Z in Schichten (1 = 0,2 mm); Lagen werden in mm angegeben.
import * as G from '../lib/geo.js';
import { flaechen } from '../umriss.js';
import { PALETTE } from '../params.js';

export const T = 3; // Dicke aller Platten, wie bei den Figuren
export const E = 0.6; // Farbtiefe: 3 Schichten
export const SPIEL = 0.2; // Luft je Seite in Schlitzen und Nuten
/** Farben sind hier die Kennungen der Standardpalette selbst; Schwarz ist Kontur und Kern. */
export const FARBE = Object.fromEntries([['linie', 'schwarz'], ...PALETTE.map((f) => [f.id, f.id])]);

// ---------------------------------------------------------------- Zufall
export function rng(a) {
  a = (a * 2654435761) >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------------------------------------------------------------- Lagen (4×4, spaltenweise, mm)
export const EINS = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
export function mal(A, B) { // A · B
  const C = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) C[c * 4 + r] += A[k * 4 + r] * B[c * 4 + k];
  return C;
}
export const folge = (...Ms) => Ms.reduce((A, B) => mal(B, A), EINS); // erst die erste, dann die zweite … Lage
export const vers = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
const cs = (g) => [Math.cos((g * Math.PI) / 180), Math.sin((g * Math.PI) / 180)];
export const drehX = (g) => { const [c, s] = cs(g); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
export const drehY = (g) => { const [c, s] = cs(g); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
export const drehZ = (g) => { const [c, s] = cs(g); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
/** Platte aufstellen: gedruckt liegt sie auf dem Gesicht (Ansicht gespiegelt), stehend schaut sie nach −Y, Zeichnungs-Y zeigt nach oben. */
export const STEHT = [-1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1];
/** Lage in mm auf einen Körper anwenden, der in Z in Schichten rechnet. */
export function lege(m, M) {
  const s = [1, 1, G.ZU, 1], K = new Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) K[c * 4 + r] = (M[c * 4 + r] * s[c]) / s[r];
  return G.track(m.transform(K));
}

// ---------------------------------------------------------------- Formen in mm
/** Form (mm) in Zeichen-Einheiten umrechnen. k: mm je Einheit. */
const einheiten = (f, k) => ({ a: f.a.map((c) => c.map(([x, y]) => [x / k, y / k])), s: f.s.map((c) => c.map(([x, y]) => [x / k, y / k])) });
/** Konturbreite w (mm) → Zeichenmaßstab k (Umkehrung von konturBreite in umriss.js). */
export const massstabFuer = (w) => (w - 0.42) / 1.8;

/**
 * Farbflächen einer Plattenseite. teile: [{ f, r, l?, b?: [{ f, r, l? }] }] in mm, r = Farbe der Palette oder 'linie'.
 * sil: Umriss (Fläche in mm), w: Konturbreite in mm, fleck: kleinster Farbfleck in mm². Ergebnis: Map Farbe → Fläche.
 */
export function male(teile, sil, w = 1.2, fleck = 4) {
  const k = massstabFuer(w), u = (t) => ({ ...t, f: einheiten(t.f, k), b: (t.b || []).map((d) => ({ ...d, f: einheiten(d.f, k) })) });
  const F = flaechen(teile.map(u), k, FARBE, false, { umriss: sil });
  for (const [s, a] of F) { const c = G.clean2(a, fleck); if (c.isEmpty()) F.delete(s); else F.set(s, c); }
  return F;
}

// ---------------------------------------------------------------- Platten
const haarfrei = (sil, farben) => (farben.size ? G.diff2(sil, G.simplify2(G.offset2(G.offset2(G.union2([...farben.values()]), 0.004, 'Miter'), -0.004, 'Miter'), 0.001)) : sil);
const spiegeln = (m) => new Map([...m].map(([s, c]) => [s, G.mirrorX2(c)]));

/** Sammelt Körper je Filament. */
export class Teil {
  constructor(name) { this.name = name; this.je = new Map(); this.lagen = []; this.menge = 1; this.info = {}; }
  dazu(farbe, mesh, ...ranges) {
    if (!mesh || mesh.isEmpty()) return this;
    const q = this.je.get(farbe) || { m: [], r: [] };
    q.m.push(mesh); q.r.push(...ranges); this.je.set(farbe, q);
    return this;
  }
  /** Körper dieses Teils in einer Farbe. */
  koerper() { return [...this.je].map(([farbe, q]) => ({ farbe, mesh: G.clean3(G.union3(q.m)), ranges: q.r })); }
  ganz() { return G.union3([...this.je.values()].flatMap((q) => q.m)); }
  /** Lage im Zusammenbau (mm), mehrfach möglich. */
  bei(...Ms) { this.lagen.push(folge(...Ms)); this.menge = this.lagen.length; return this; }
}

/**
 * Farbige Platte, gedruckt mit der Vorderseite nach unten.
 * o: { sil, vorn: Map, hinten: Map (wie von vorn gesehen), T, kern: Farbe, taschen: [{ f: Fläche, z0, z1 }] in mm ab der Vorderseite }
 */
export function platte(name, o) {
  const D = o.T || T, V = spiegeln(o.vorn || new Map()), H = spiegeln(o.hinten || new Map()), sil = G.mirrorX2(o.sil), kern = o.kern || 'schwarz';
  const taschen = (o.taschen || []).length ? G.union3(o.taschen.map((t) => G.slab(G.mirrorX2(t.f), t.z0, t.z1))) : null;
  const ohne = (m) => (taschen ? G.diff3(m, taschen) : m);
  const lagen = [];
  if (V.size) lagen.push([0, E, haarfrei(sil, V)]);
  lagen.push([V.size ? E : 0, H.size ? D - E : D, sil]);
  if (H.size) lagen.push([D - E, D, haarfrei(sil, H)]);
  const p = new Teil(name);
  p.dazu(kern, ohne(G.stack3(lagen)), [0, D]);
  for (const [s, c] of V) p.dazu(s, ohne(G.slab(c, 0, E)), [0, E]);
  for (const [s, c] of H) p.dazu(s, ohne(G.slab(c, D - E, D)), [D - E, D]);
  p.info.sil = o.sil; p.info.vorn = o.vorn; p.info.hinten = o.hinten; p.info.dicke = D;
  return p;
}
/** Zeichnung der Rückseite (von hinten gesehen) in die Ansicht von vorn umrechnen. */
export const vonHinten = (m) => spiegeln(m);

export const rechteck = (x0, y0, x1, y1) => G.poly2([[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]]);
export const vieleck = (...p) => G.poly2([p]);
export const flaecheVon = (f) => G.poly2([...f.a, ...f.s], 'Positive');
