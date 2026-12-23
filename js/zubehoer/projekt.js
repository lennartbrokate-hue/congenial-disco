// projekt.js – Druckplatten fürs Zubehör: Teile verteilen (auch gedreht), Farbwechsel, Reinigungsturm, Bambu-Projekt, STL.
// Rechnet nur noch mit fertigen Netzen, nicht mehr mit dem Geometriekern (außer der Prüfung schräg liegender Teile).
import * as G from '../lib/geo.js';
import { zipSync } from '../vendor.js';
import { BED, EXCLUDE, TOWER, layerFilaments, swapEstimate, flushMatrix, towerEstimate, primeVolume } from '../lib/checks.js';
import { writeProject } from '../lib/b3mf.js';
import { writeSTL } from '../lib/stl.js';
import { farbeVon, safeName } from '../params.js';

/** Druckeinstellungen je Teil: massiv für beidseitig farbige Platten, sonst volle Schichten unter und über der Farbe und wenig Füllung. */
export const MASSIV = { sparse_infill_density: '100%', sparse_infill_pattern: 'zig-zag' };
export const PLATTE = { sparse_infill_density: '15%', sparse_infill_pattern: 'grid', bottom_shell_layers: '5', top_shell_layers: '4' };
export const KASTEN = { sparse_infill_density: '15%', sparse_infill_pattern: 'grid', bottom_shell_layers: '4', top_shell_layers: '5' };

const LUECKE = 3, SPERREN = [[0, 0, EXCLUDE[0] + 1, EXCLUDE[1] + 1], [0, 0, BED, 5], [236, 0, 244, 13]];
const trifft = (a, b, l = 0) => a[0] < b[2] + l && b[0] < a[2] + l && a[1] < b[3] + l && b[1] < a[3] + l;

/** Netze eines Teils, um w Grad gedreht; Rückgabe mit Umrisskasten. */
export function netze(teil, w) {
  const c = Math.round(Math.cos((w * Math.PI) / 180) * 1e9) / 1e9, s = Math.round(Math.sin((w * Math.PI) / 180) * 1e9) / 1e9; let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const K = teil.K.map((k) => { const P = k.a.positions, Q = new Float32Array(P.length); for (let i = 0; i < P.length; i += 3) { const x = P[i] * c - P[i + 1] * s, y = P[i] * s + P[i + 1] * c; Q[i] = x; Q[i + 1] = y; Q[i + 2] = P[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { ...k, arrays: { positions: Q, indices: k.a.indices } }; });
  return { teile: K, bb: [x0, y0, x1, y1], w: x1 - x0, h: y1 - y0, dreh: w };
}

/** Teile auf Platten verteilen: größte zuerst, möglichst weit vorn links, danach in die Mitte gerückt. */
function packen(liste, turm) {
  const fest = [...SPERREN]; let pos = null;
  if (turm) { pos = [BED - TOWER.margin - turm.preW, BED - TOWER.margin - turm.preD]; fest.push([pos[0] + turm.foot[0] - 2, pos[1] + turm.foot[1] - 2, pos[0] + turm.foot[2] + 2, pos[1] + turm.foot[3] + 2]); }
  const rest = [...liste].sort((a, b) => b.gr - a.gr), platten = [];
  while (rest.length) {
    const drauf = [], platte = [], voll = new Set();
    for (let i = 0; i < rest.length;) {
      const it = rest[i]; let best = null, bd = Infinity;
      if (!voll.has(it.nr)) for (const l of it.lagen) for (let y = 5; y + l.h <= BED - 3; y += 2) for (let x = 3; x + l.w <= BED - 3; x += 2) {
        const d = y * 1.02 + x * 0.35 + (l.h > l.w ? 0 : 1); if (d >= bd) continue;
        const r = [x, y, x + l.w, y + l.h];
        if (fest.some((q) => trifft(r, q)) || drauf.some((q) => trifft(r, q, LUECKE))) continue;
        best = { r, l }; bd = d;
      }
      if (best) { drauf.push(best.r); platte.push({ ...it, l: best.l, rect: best.r }); rest.splice(i, 1); } else { voll.add(it.nr); i++; } // gleiche Teile nicht noch einmal versuchen
    }
    if (!platte.length) { const it = rest.shift(), l = it.lagen[0]; platte.push({ ...it, l, rect: [10, 30, 10 + l.w, 30 + l.h], zuGross: true }); }
    // Belegung in die Mitte rücken, soweit nichts im Weg ist
    const bx = [0, 1, 2, 3].map((k) => (k < 2 ? Math.min : Math.max)(...platte.map((p) => p.rect[k])));
    for (const [dx, dy] of [[(BED - bx[0] - bx[2]) / 2, (BED - bx[1] - bx[3]) / 2], [0, (BED - bx[1] - bx[3]) / 2], [(BED - bx[0] - bx[2]) / 2, 0]]) {
      let ok = false;
      for (const f of [1, 0.75, 0.5, 0.25]) { const n = platte.map((p) => [p.rect[0] + dx * f, p.rect[1] + dy * f, p.rect[2] + dx * f, p.rect[3] + dy * f]); if (n.every((r) => r[0] >= 3 && r[1] >= 5 && r[2] <= BED - 3 && r[3] <= BED - 3 && !fest.some((q) => trifft(r, q)))) { platte.forEach((p, i) => { p.rect = n[i]; }); ok = true; break; } }
      if (ok) break;
    }
    platten.push(platte);
  }
  return { platten, turmPos: pos };
}
/** Feste Anordnung (schräg liegende Teile): mitten = [[x, y], …]. Prüft die Umrisse selbst statt der Umrisskästen. */
function festeLage(liste, turm, mitten, probleme, name) {
  const pos = turm ? [BED - TOWER.margin - turm.preW, BED - TOWER.margin - turm.preD] : null, F = [], platte = liste.map((it, i) => {
    const l = it.lagen[0], [x, y] = mitten[i], r = [x - l.w / 2, y - l.h / 2, x + l.w / 2, y + l.h / 2], dx = x - (l.bb[0] + l.bb[2]) / 2, dy = y - (l.bb[1] + l.bb[3]) / 2, tri = [];
    for (const t of l.teile) { const P = t.arrays.positions, I = t.arrays.indices; for (let k = 0; k < I.length; k += 3) { const q = [0, 1, 2].map((m) => [P[I[k + m] * 3] + dx, P[I[k + m] * 3 + 1] + dy]), a = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]); if (Math.abs(a) > 1e-4) tri.push(a < 0 ? [q[0], q[2], q[1]] : q); } }
    F.push(G.poly2(tri, 'NonZero')); if (r[0] < 3 || r[1] < 5 || r[2] > BED - 3 || r[3] > BED - 3) probleme.push(`${name}: ${it.name} liegt zu nah am Rand`);
    return { ...it, l, rect: r };
  });
  const sperr = [...SPERREN]; if (pos) sperr.push([pos[0] + turm.foot[0] - 2, pos[1] + turm.foot[1] - 2, pos[0] + turm.foot[2] + 2, pos[1] + turm.foot[3] + 2]);
  F.forEach((f, i) => { const w = G.offset2(f, 2, 'Round', 16); for (const q of sperr) if (!G.inter2(f, G.poly2([[[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]]])).isEmpty()) probleme.push(`${name}: ${liste[i].name} liegt auf einer gesperrten Stelle`); for (let j = i + 1; j < F.length; j++) if (!G.inter2(w, F[j]).isEmpty()) probleme.push(`${name}: ${liste[i].name} und ${liste[j].name} zu nah`); });
  return { platten: [platte], turmPos: pos };
}
/** Filamente der ersten Schicht, größte Fläche zuerst. */
function ersteSchicht(items) {
  const A = new Map();
  for (const it of items) for (const t of it.l.teile) { const P = t.arrays.positions, I = t.arrays.indices; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3; if (P[a + 2] > 0.001 || P[b + 2] > 0.001 || P[c + 2] > 0.001) continue; A.set(t.slot, (A.get(t.slot) || 0) + Math.abs((P[b] - P[a]) * (P[c + 1] - P[a + 1]) - (P[c] - P[a]) * (P[b + 1] - P[a + 1])) / 2); } }
  return [...A].sort((a, b) => b[1] - a[1]).map((x) => x[0]);
}
/** Teile einer Gruppe so aufteilen, dass jede Platte mit vier Filamenten auskommt: die buntesten zuerst. */
function nachFarben(liste) {
  const L = [];
  for (const it of [...liste].sort((a, b) => b.slots.size - a.slots.size)) {
    const passt = L.map((g) => ({ g, n: new Set([...g.slots, ...it.slots]).size })).filter((q) => q.n <= 4).sort((a, b) => a.n - b.n)[0];
    if (passt) { passt.g.liste.push(it); for (const s of it.slots) passt.g.slots.add(s); } else L.push({ liste: [it], slots: new Set(it.slots) });
  }
  return L.map((g) => g.liste);
}
/**
 * Projekt aus Plattengruppen. gruppen: [{ name, mitten?, teile: [[Teil, Anzahl], …] }], Teil: { nr, name, winkel, prozess, richt,
 * K: [{ rolle, farbe, ranges, vol, a }] }. Rückgabe: { titel, filamente, platten, probleme }.
 */
export function baueProjekt(titel, gruppen) {
  const reihe = [], probleme = [];
  for (const g of gruppen) for (const [t] of g.teile) for (const k of t.K) if (!reihe.includes(k.farbe)) reihe.push(k.farbe);
  const filamente = reihe.map((id) => { const c = farbeVon(id); return { id, color: c.color, label: c.label, kind: c.kind }; }), flush = flushMatrix(filamente.map((f) => f.color)), platten = [];
  for (const g of gruppen) {
    const alleTeile = [];
    for (const [t, n] of g.teile) {
      const lagen = (t.winkel || [0, 90]).map((w) => netze(t, w)).map((l) => ({ ...l, teile: l.teile.map((k) => ({ ...k, slot: reihe.indexOf(k.farbe) + 1 })) })), slots = new Set(lagen[0].teile.map((k) => k.slot));
      for (let i = 0; i < n; i++) alleTeile.push({ nr: t.nr, name: n > 1 ? `${t.name} ${i + 1}` : t.name, lagen, slots, prozess: t.prozess, richt: t.richt, gr: Math.max(lagen[0].w, lagen[0].h) * 1000 + lagen[0].w * lagen[0].h });
    }
    const neu = [];
    for (const liste of nachFarben(alleTeile)) {
      const alle = liste.flatMap((q) => q.lagen[0].teile), lg = layerFilaments(alle), sw = swapEstimate(lg, flush, filamente.length), slots = new Set(alle.map((t) => t.slot));
      if (slots.size > 4) probleme.push(`${g.name}: ${slots.size} Filamente auf einer Platte`);
      const turm = sw.maxColorsInLayer > 1 ? towerEstimate(sw.perLayer, { prime: primeVolume(filamente.filter((_, i) => slots.has(i + 1))), nUsed: slots.size, height: lg.length * 0.2, maxColors: sw.maxColorsInLayer }) : null;
      const r = g.mitten ? festeLage(liste, turm, g.mitten, probleme, g.name) : packen(liste, turm);
      for (const pl of r.platten) {
        for (const q of pl) if (q.zuGross) probleme.push(`${q.name} ist zu groß für die Platte`);
        const L = layerFilaments(pl.flatMap((q) => q.l.teile)), S = swapEstimate(L, flush, filamente.length), an = S.maxColorsInLayer > 1;
        neu.push({ items: pl, slots: [...new Set(pl.flatMap((q) => q.l.teile.map((t) => t.slot)))].sort((a, b) => a - b), swaps: S.swaps, purge: S.purgeMM3, turm: an ? turm : null, turmPos: an ? r.turmPos : null, erste: ersteSchicht(pl) });
      }
    }
    neu.forEach((p, i) => { p.name = neu.length > 1 ? `${g.name} ${i + 1}` : g.name; });
    platten.push(...neu);
  }
  return { titel, filamente, platten, probleme };
}
export function projektDatei(pr, thumbs = null, beschreibung = '') {
  const plates = pr.platten.map((pl) => ({ name: pl.name, tower: pl.turmPos, first: pl.erste, objects: pl.items.map((it) => ({ name: it.name, x: (it.rect[0] + it.rect[2]) / 2, y: (it.rect[1] + it.rect[3]) / 2, settings: it.prozess || {}, parts: it.l.teile.map((t) => ({ name: `${t.rolle} – ${pr.filamente[t.slot - 1].label}`, slot: t.slot, positions: t.arrays.positions, indices: t.arrays.indices })) })) }));
  return writeProject({ title: pr.titel, plates, thumbs: thumbs ? plates.map((_, i) => (i ? null : thumbs)) : null, description: beschreibung, filaments: pr.filamente.map((f) => ({ color: f.color, label: f.label, kind: f.kind })), process: { enable_prime_tower: pr.platten.some((p) => p.turm) ? '1' : '0', wall_generator: 'arachne', seam_position: 'back' } });
}
/** STL: je Teil ein Ordner, darin jede Farbe einzeln, alle am selben Ursprung. teile: [[Teil, Anzahl], …] */
export function stlZip(teile) {
  const out = {};
  for (const [t, n] of teile) {
    const je = new Map(); for (const k of t.K) je.set(k.farbe, [...(je.get(k.farbe) || []), { ...k.a, offset: [0, 0, 0] }]);
    for (const [farbe, L] of je) { const c = farbeVon(farbe); out[`${safeName(t.name)}_${n}x/${safeName(c.label)}${farbe.startsWith('#') ? '_' + farbe.slice(1) : ''}.stl`] = writeSTL(L); }
  }
  return zipSync(out, { level: 6 });
}
