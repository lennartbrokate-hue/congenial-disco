// model.js – aus den Angaben werden Körper: Figur (flach liegend, Vorderseite unten), Base, Druckplatten.
//
// Lage beim Drucken: Die Figur liegt auf dem Bauch – die Vorderseite bekommt so die Struktur der PEI-Platte,
// Farbkanten werden dort am saubersten. Farben liegen als Einlagen in den ersten und letzten drei Schichten,
// dazwischen und am Rand ist alles Konturfarbe. Keine Überhänge, keine Stützen.
import * as G from './lib/geo.js';
import { BED, EXCLUDE, TOWER, fixDegenerates, layerFilaments, swapEstimate, flushMatrix, towerEstimate, primeVolume } from './lib/checks.js';
import { baueFigur } from './figur/figur.js';
import { umriss, flaechen, konturBreite, pixelRaster, pixelFlaeche } from './umriss.js';
import { baueBase, maxSteg } from './base.js';
import { probeZeichnung } from './stil/stile.js';
import { DRUCK, normalize, mmJeEinheit, dicke, baseGroesse, farbeVon, standardCharge, VERSION } from './params.js';

const hash = (s) => { let h = 7; for (const c of s) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; return h || 1; };

/** Pixelkante in mm: zwei Bahnen breit, bei großen Figuren gröber. */
export const pixelKante = (k) => Math.max(0.84, Math.round(k * 2.6 * 20) / 20);

/** Flächen einer Figur (mm, Ansicht von vorn): Umriss, Farben vorn und hinten. */
export function zeichnung(f, massstab, stil) {
  if (f.probe) return probeZeichnung(f.probe, mmJeEinheit(massstab));
  const k = mmJeEinheit(massstab), fig = baueFigur(f.sp), rollen = f.farben.rollen;
  if (stil === 'pixel') {
    const R = pixelRaster(fig.teile, k, rollen, pixelKante(k), (fig.hals || 0) * k);
    const sil = pixelFlaeche(R, (i) => R.sil[i]), je = (A) => { const m = new Map(); for (const s of [1, 2, 3, 4]) if (s !== rollen.linie) { const c = pixelFlaeche(R, (i) => R.sil[i] && A[i] === s); if (!c.isEmpty()) m.set(s, G.offset2(c, -0.03, 'Miter')); } return m; };
    return { fig, k, sil, vorn: je(R.vorn), hinten: je(R.hinten) };
  }
  const sil = umriss(fig.teile, k);
  return { fig, k, sil, vorn: flaechen(fig.teile, k, rollen, false, { umriss: sil }), hinten: flaechen(fig.teile, k, rollen, true, { umriss: sil }) };
}

/**
 * Umriss ohne die Farbflächen. Wo zwei Farben direkt aneinanderstoßen, bleiben vom Abziehen Haarrisse unter
 * 1 µm stehen – daran klappt das Vernetzen Dreiecke um (fleckige Fläche in der Vorschau). Deshalb die Farben
 * vorher um 4 µm wachsen und wieder schrumpfen lassen. Die Außenkante bleibt genau die des Umrisses, sonst
 * entstünden an den Grenzen der gestapelten Scheiben Tausende Splitterdreiecke.
 */
export const kern = (sil, farben) => G.diff2(sil, G.simplify2(G.offset2(G.offset2(G.union2([...farben.values()]), 0.004, 'Miter'), -0.004, 'Miter'), 0.001));

/** Eine Figur als Druckteile: je Filament (1 … 4 der Figur) ein Körper. */
export function baueKoerper(f, massstab, stil, T) {
  const Z = zeichnung(f, massstab, stil), E = DRUCK.farbtiefe, linie = f.farben.rollen.linie, hinweise = [...Z.fig.hinweise];
  const b = G.bounds2(Z.sil), stand = 2 * Math.max(Math.abs(Z.fig.fuss[0]), Z.fig.fuss[1]) * Z.k;
  const D = baseGroesse(f, massstab), platz = maxSteg(f.base.form, D, T);
  const steg = Math.max(6, Math.min(stand, platz));
  if (stand > platz + 2) hinweise.push(`Die Figur steht breiter als der Schlitz einer ${D}-mm-Base – die Füße ragen seitlich etwas über den Fels.`);
  const tief = T + DRUCK.huegel - DRUCK.boden - 0.2, c = 0.6, h = steg / 2;
  const fuss = G.poly2([[[-h, 0.8], [-h, -tief + c], [-h + c, -tief], [h - c, -tief], [h, -tief + c], [h, 0.8]]]);
  // Der Steg braucht über seine ganze Länge Verbindung zur Figur: Lücken zwischen den Füßen bis 0,8 mm Höhe füllen
  const sil = G.mirrorX2(G.union2([Z.sil, fuss])), sp = (m) => new Map([...m].map(([s, cs]) => [s, G.mirrorX2(cs)]));
  const V = sp(Z.vorn), H = sp(Z.hinten);
  const koerper = G.stack3([[0, E, kern(sil, V)], [E, T - E, sil], [T - E, T, kern(sil, H)]]);
  const teile = [{ slot: linie, mesh: G.clean3(koerper), ranges: [[0, T]] }];
  for (const s of new Set([...V.keys(), ...H.keys()])) {
    const r = [];
    if (V.has(s)) r.push([0, E]);
    if (H.has(s)) r.push([T - E, T]);
    teile.push({ slot: s, mesh: G.union3([V.has(s) ? G.slab(V.get(s), 0, E) : null, H.has(s) ? G.slab(H.get(s), T - E, T) : null]), ranges: r });
  }
  const unten = G.inter2(sil, G.rect2(200, tief + 2, 0, -tief / 2)); // Steg und Sohlen für die Passprobe
  return { teile, D, steg, stand, tief, unten, hinweise, breite: b[2] - b[0], hoehe: b[3], scheitel: Z.fig.hoehe * Z.k, kontur: konturBreite(Z.k), stuecke: Z.sil.toPolygons().filter((p) => flaeche(p) > 0).length };
}
const flaeche = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[i], r = p[(i + 1) % p.length]; a += q[0] * r[1] - r[0] * q[1]; } return a / 2; };

/** Base einer Figur als Druckteile. text: Schrift (Name, Nummer). */
export function baueSockel(f, K, T, text, unten) {
  const r = f.farben.rollen, b = f.base;
  const B = baueBase({ form: b.form, D: K.D, T, steg: K.steg, boden: b.boden, rand: b.rand, text, unten, saat: hash(f.name + f.sp.volk + b.boden + K.D) });
  const lava = b.boden === 'lava', E = DRUCK.farbtiefe, H = B.hoehe, je = new Map();
  const dazu = (slot, mesh, ranges) => { if (mesh.isEmpty()) return; if (!je.has(slot)) je.set(slot, { slot, meshes: [], ranges: [] }); const q = je.get(slot); q.meshes.push(mesh); q.ranges.push(...ranges); };
  dazu(r.sockel, B.koerper, [[0, H]]);
  dazu(r.boden, B.boden, [[H - E, H]]);
  dazu(r.rand, B.rand, [[H - E, H]]);
  dazu(lava ? r.sockel : r.boden, B.huegel, [[H, B.oben]]);
  const teile = [...je.values()].map((q) => ({ slot: q.slot, mesh: G.clean3(G.union3(q.meshes)), ranges: q.ranges }));
  return { teile, B, D: K.D };
}

const kasten3 = (teile) => {
  let b = null;
  for (const t of teile) { const q = G.bbox3(t.mesh); b = b ? [0, 1, 2].map((i) => Math.min(b[i], q[i])).concat([3, 4, 5].map((i) => Math.max(b[i], q[i]))) : q; }
  return b;
};
const drehen = (a) => { const P = a.positions, Q = new Float32Array(P.length); for (let i = 0; i < P.length; i += 3) { Q[i] = -P[i]; Q[i + 1] = -P[i + 1]; Q[i + 2] = P[i + 2]; } return { positions: Q, indices: a.indices }; };
/** Figur aufrichten und in die Base stecken (für die Vorschau): Druckfläche -> stehend, Blick nach -Y. */
export const stellen = (a, T, z) => { const P = a.positions, Q = new Float32Array(P.length); for (let i = 0; i < P.length; i += 3) { Q[i] = -P[i]; Q[i + 1] = P[i + 2] - T / 2; Q[i + 2] = P[i + 1] + z; } return { positions: Q, indices: a.indices }; };
export const schieben = (a, x, y, z = 0) => { const P = a.positions, Q = new Float32Array(P.length); for (let i = 0; i < P.length; i += 3) { Q[i] = P[i] + x; Q[i + 1] = P[i + 1] + y; Q[i + 2] = P[i + 2] + z; } return { positions: Q, indices: a.indices }; };

// ---------------------------------------------------------------------------
// Druckplatten
// ---------------------------------------------------------------------------
const LUECKE = 3; // Abstand zwischen den Teilen
const SPERREN = [[0, 0, EXCLUDE[0] + 1, EXCLUDE[1] + 1], [0, 0, BED, 4], [236, 0, 244, 13]]; // gesperrte Ecke und Reinigungslinie des P1S
const trifft = (a, b, l = 0) => a[0] < b[2] + l && b[0] < a[2] + l && a[1] < b[3] + l && b[1] < a[3] + l;

/**
 * Teile auf Platten verteilen: große zuerst, dicht um die Mitte; der Reinigungsturm steht hinten rechts.
 * Braucht das mehr als eine Platte, wird auch dicht an den Rand gepackt und die sparsamere Lösung genommen.
 */
export function packe(items, turm) {
  let best = null;
  for (const m of [turm ? [112, 112] : [BED / 2, BED / 2], [0, 0], [0, BED], [BED / 2, 0]]) {
    const r = packeUm(items, turm, m);
    if (!best || r.platten.length < best.platten.length) best = r;
    if (best.platten.length === 1) break;
  }
  return best;
}
function packeUm(items, turm, [cx, cy]) {
  const fest = [...SPERREN];
  let pos = null;
  if (turm) { pos = [BED - TOWER.margin - turm.preW, BED - TOWER.margin - turm.preD]; fest.push([pos[0] + turm.foot[0] - 2, pos[1] + turm.foot[1] - 2, pos[0] + turm.foot[2] + 2, pos[1] + turm.foot[3] + 2]); }
  const orte = [];
  for (let y = 5; y < BED - 5; y += 3) for (let x = 3; x < BED - 3; x += 3) orte.push([x, y]);
  const platten = [];
  const rest = [...items].sort((a, b) => b.w * b.h - a.w * a.h);
  while (rest.length) {
    const drauf = [], platte = [];
    for (let i = 0; i < rest.length;) {
      const it = rest[i];
      let best = null, bd = Infinity;
      for (const [x, y] of orte) {
        const d = (x + it.w / 2 - cx) ** 2 + (y + it.h / 2 - cy) ** 2;
        if (d >= bd) continue;
        const r = [x, y, x + it.w, y + it.h];
        if (r[2] > BED - 3 || r[3] > BED - 3) continue;
        if (fest.some((q) => trifft(r, q)) || drauf.some((q) => trifft(r, q, LUECKE))) continue;
        best = r; bd = d;
      }
      if (best) { drauf.push(best); platte.push({ ...it, rect: best }); rest.splice(i, 1); } else i++;
    }
    if (!platte.length) { platte.push({ ...rest[0], rect: [10, 30, 10 + rest[0].w, 30 + rest[0].h], zuGross: true }); rest.shift(); }
    platten.push(platte);
  }
  return { platten, turmPos: pos };
}

/** Figuren so auf Gruppen verteilen, dass keine Platte mehr als vier Filamente braucht (ein AMS). */
function gruppen(figuren) {
  const g = [];
  for (const f of figuren) {
    const q = g.find((x) => new Set([...x.ids, ...f.ids]).size <= 4);
    if (q) { for (const i of f.ids) q.ids.add(i); q.figuren.push(f); } else g.push({ ids: new Set(f.ids), figuren: [f] });
  }
  return g;
}

/**
 * Ganzes Projekt bauen. Ergebnis: figuren (mit Teilen für Vorschau und Export), platten, filamente, Hinweise.
 * merker: Map, in der fertig gerechnete Figuren zwischen zwei Läufen liegen bleiben.
 */
export function buildModel(p0, onStep = () => {}, merker = null) {
  const p = normalize(p0), T = dicke(p), charge = p.charge || standardCharge(), unten = { hersteller: p.hersteller, charge };
  const figuren = [], warnungen = [];
  const lauf = {}; // laufende Nummer je gleicher Bezeichnung
  p.figuren.forEach((f, i) => {
    onStep(p.figuren.length > 1 ? `Figur ${i + 1} von ${p.figuren.length}` : 'Figur', 0.05 + (0.75 * i) / p.figuren.length);
    const key = JSON.stringify([VERSION, p.massstab, p.stil, T, f.sp, f.farben.rollen, f.base, f.name, unten, p.nummern && [f.anzahl, lauf[f.base.text || f.name] || 0]]);
    let r = merker && merker.get(key);
    if (!r) {
      const K = baueKoerper(f, p.massstab, p.stil, T);
      const nr = (n) => [f.base.text, p.nummern ? String(n) : ''].filter(Boolean).join(' ');
      const start = lauf[f.base.text || f.name] || 0, texte = p.nummern ? Array.from({ length: f.anzahl }, (_, n) => nr(start + n + 1)) : [f.base.text];
      const sockel = texte.map((t) => ({ text: t, ...baueSockel(f, K, T, t, unten) }));
      const fertig = (teile) => teile.filter((t) => !t.mesh.isEmpty()).map((t) => ({ slot: t.slot, ranges: t.ranges, vol: G.vol3(t.mesh), arrays: G.meshArrays(t.mesh), bb: G.bbox3(t.mesh) }));
      // Passprobe: Figur in der ersten Base, Schnittvolumen ohne die gewollten Klemmrippen
      const steht = G.transform3(G.slab(K.unten, 0, T), [-1, 0, 0, 0, 0, 0, 1 / 0.2, 0, 0, 0.2, 0, 0, 0, -T / 2, sockel[0].B.oben / 0.2, 1]);
      const S0 = sockel[0], schnitt = S0.teile.map((t) => G.inter3(steht, t.mesh));
      r = {
        figur: fertig(K.teile), sockel: sockel.map((s) => ({ text: s.text, teile: fertig(s.teile), hinweise: s.B.hinweise })), oben: S0.B.oben, passt: schnitt.reduce((s, m) => s + G.vol3(G.diff3(m, S0.B.rippen)), 0), klemm: schnitt.reduce((s, m) => s + G.vol3(m), 0),
        meta: { D: K.D, steg: K.steg, tief: K.tief, breite: K.breite, hoehe: K.hoehe, scheitel: K.scheitel, kontur: K.kontur, stuecke: K.stuecke }, hinweise: K.hinweise,
      };
      G.freeAll();
      if (merker) { if (merker.size > 60) merker.clear(); merker.set(key, r); }
    }
    lauf[f.base.text || f.name] = (lauf[f.base.text || f.name] || 0) + f.anzahl;
    const ids = new Set([...r.figur, ...r.sockel.flatMap((s) => s.teile)].map((t) => f.farben.fil[t.slot - 1]));
    figuren.push({ ...r, f, ids, nr: i });
    const wer = p.figuren.length > 1 ? `${f.name}: ` : '';
    for (const h of new Set([...r.hinweise, ...r.sockel.flatMap((s) => s.hinweise)])) warnungen.push(wer + h);
  });

  onStep('Druckplatten', 0.85);
  // Filamente des Projekts: dunkelste zuerst nicht nötig – Reihenfolge wie in den Figuren
  const reihe = [];
  for (const g of figuren) for (const id of g.f.farben.fil) if (g.ids.has(id) && !reihe.includes(id)) reihe.push(id);
  const filamente = reihe.map((id) => { const c = farbeVon(id); return { id, color: c.color, label: c.label, kind: c.kind }; });
  const slotVon = (g, slot) => reihe.indexOf(g.f.farben.fil[slot - 1]) + 1;
  const flush = flushMatrix(filamente.map((f) => f.color)), platten = [];
  gruppen(figuren).forEach((gr) => {
    const items = [];
    for (const g of gr.figuren) {
      const fig = zusammen(g.figur.map((t) => ({ ...t, slot: slotVon(g, t.slot) })), true);
      for (let n = 0; n < g.f.anzahl; n++) {
        const s = g.sockel[Math.min(n, g.sockel.length - 1)];
        items.push({ art: 'figur', name: `${g.f.name}${g.f.anzahl > 1 ? ` ${n + 1}` : ''}`, fig: g.nr, teile: fig, ...groesse(fig) });
        const so = zusammen(s.teile.map((t) => ({ ...t, slot: slotVon(g, t.slot) })), false);
        items.push({ art: 'base', name: `Base ${g.meta.D} mm${s.text ? ` „${s.text}“` : ''}`, fig: g.nr, teile: so, ...groesse(so) });
      }
    }
    const lagen = layerFilaments(items.flatMap((it) => it.teile)), nUsed = gr.ids.size, w = swapEstimate(lagen, flush, filamente.length);
    const turmAn = w.maxColorsInLayer > 1;
    const turm = turmAn ? towerEstimate(w.perLayer, { prime: primeVolume(filamente.filter((f) => gr.ids.has(f.id))), nUsed, height: T + DRUCK.huegel, maxColors: w.maxColorsInLayer }) : null;
    const { platten: P, turmPos } = packe(items, turm);
    for (const pl of P) {
      if (pl.some((it) => it.zuGross)) warnungen.push('Eine Figur ist zu groß für die Druckplatte – einen kleineren Maßstab wählen.');
      const lg = layerFilaments(pl.flatMap((it) => it.teile)), sw = swapEstimate(lg, flush, filamente.length);
      const slots = [...new Set(pl.flatMap((it) => it.teile.map((t) => t.slot)))].sort((a, b) => a - b);
      platten.push({ items: pl, slots, swaps: sw.swaps, purge: sw.purgeMM3, lagen: lg.length, turm, turmPos, erste: ersteSchicht(pl) });
    }
  });
  onStep('Fertig', 1);
  return { params: p, T, charge, figuren, platten, filamente, warnungen: [...new Set(warnungen)] };
}

/** Teile desselben Filaments zu einem Netz zusammenlegen; Figuren um 180° drehen (Füße nach hinten, Naht am Steg). */
function zusammen(teile, wenden) {
  const je = new Map();
  for (const t of teile) { if (!je.has(t.slot)) je.set(t.slot, []); je.get(t.slot).push(t); }
  return [...je].map(([slot, ts]) => {
    let n = 0, m = 0;
    for (const t of ts) { n += t.arrays.positions.length; m += t.arrays.indices.length; }
    const positions = new Float32Array(n), indices = new Uint32Array(m);
    let a = 0, b = 0;
    for (const t of ts) { positions.set(t.arrays.positions, a); for (let i = 0; i < t.arrays.indices.length; i++) indices[b + i] = t.arrays.indices[i] + a / 3; a += t.arrays.positions.length; b += t.arrays.indices.length; }
    const arr = wenden ? drehen({ positions, indices }) : { positions, indices };
    fixDegenerates(arr.positions, arr.indices); // Dreiecke ohne Fläche umlegen, damit die Projektdatei sauber ist
    return { slot, arrays: arr, vol: ts.reduce((s, t) => s + t.vol, 0), ranges: ts.flatMap((t) => t.ranges) };
  });
}
function groesse(teile) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const t of teile) { const P = t.arrays.positions; for (let i = 0; i < P.length; i += 3) { if (P[i] < x0) x0 = P[i]; if (P[i] > x1) x1 = P[i]; if (P[i + 1] < y0) y0 = P[i + 1]; if (P[i + 1] > y1) y1 = P[i + 1]; } }
  return { bb: [x0, y0, x1, y1], w: x1 - x0, h: y1 - y0 };
}
/** Reihenfolge der Filamente in der ersten Schicht: größte Fläche zuerst (Konstruktionsregel, Dokument 08). */
function ersteSchicht(items) {
  const A = new Map();
  for (const it of items) for (const t of it.teile) {
    const P = t.arrays.positions, I = t.arrays.indices;
    for (let i = 0; i < I.length; i += 3) {
      const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3;
      if (P[a + 2] > 0.001 || P[b + 2] > 0.001 || P[c + 2] > 0.001) continue;
      A.set(t.slot, (A.get(t.slot) || 0) + Math.abs((P[b] - P[a]) * (P[c + 1] - P[a + 1]) - (P[c] - P[a]) * (P[b + 1] - P[a + 1])) / 2);
    }
  }
  return [...A].sort((a, b) => b[1] - a[1]).map((x) => x[0]);
}
