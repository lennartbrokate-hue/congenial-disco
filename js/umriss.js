// umriss.js – macht aus den gezeichneten Teilen einer Figur druckbare Flächen je Filament.
// Gezeichnet wird wie mit Papier: Teile liegen von hinten nach vorn übereinander, jedes bekommt eine kräftige
// Kontur. Für die Rückansicht gilt eine eigene Reihenfolge – der Umriss ist dabei von selbst derselbe.
// Alles, was keine Farbe hat, bleibt Konturfarbe (Kern der Figur). So gibt es nie Lücken oder Überlappungen.
import { poly2, union2, diff2, inter2, offset2, simplify2, opened, closed, clean2, empty2, bounds2, rect2 } from './lib/geo.js';

/**
 * Mindestmaße, dieselben wie bei den Untersetzern (Wissensspeicher 09): Linien, Stege und Farbflächen mindestens 1,0 mm
 * breit (zwei volle Bahnen), Farbflecken mindestens 3 mm². Nur unter 32 mm Maßstab werden sie im selben Verhältnis
 * kleiner (28 mm: 0,88 mm und 2,3 mm²), sonst gingen die Gesichter verloren. k = mm je Einheit.
 */
export const minBreite = (k) => Math.min(1, 2.9 * k);
export const minFleck = (k) => Math.min(3, 24.8 * k * k);
/** Spitzen und Kerben dürfen bis auf diese Breite auslaufen (eine Bahn), aber nur auf diese Länge (mm). */
export const SPITZE = 0.55, AUSLAUF = 0.9;

const mm = (f, k) => [...f.a, ...f.s].map((c) => c.map(([x, y]) => [x * k, y * k]));
export const flaeche2 = (f, k) => (f && f.a.length ? poly2(mm(f, k), 'Positive') : empty2());

/** Konturbreite in mm je nach Figurenhöhe (k = mm je Einheit): 0,97 mm bei 28 mm, 1,05 mm bei 32 mm, 1,9 mm bei 75 mm. */
export const konturBreite = (k) => Math.min(2, Math.max(0.95, 0.42 + 1.8 * k));

const ordnung = (teile, hinten) => teile.map((t, i) => ({ t, i, z: (hinten ? t.zb ?? t.z : t.z) || 0 })).filter(({ t }) => !t.nur || (t.nur === 'h') === hinten)
  .sort((a, b) => a.z - b.z || a.i - b.i).map((o) => o.t);

const inhalt = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };
/** Kleine durchgehende Löcher füllen: zwischen Arm und Körper sähen sie aus wie ein Druckfehler. */
function ohneLoecher(cs, bis) {
  const klein = cs.toPolygons().filter((p) => { const a = inhalt(p); return a < 0 && a > -bis; });
  return klein.length ? union2([cs, ...klein.map((p) => poly2([p.slice().reverse()], 'Positive'))]) : cs;
}

/**
 * Umriss der Figur (mm): alle Teile vereinigt und um die halbe Kontur erweitert. Spalten unter 1,4 mm und kleine
 * Löcher werden gefüllt, nichts bleibt schmaler als 1,5 mm; unten auf der Bodenlinie gerade abgeschnitten.
 */
export function umriss(teile, k) {
  const w = konturBreite(k);
  let s = offset2(poly2(teile.flatMap((t) => mm(t.f, k)), 'Positive'), w / 2, 'Miter');
  s = ohneLoecher(opened(closed(s, 1.4, 16), 1.5, 16), 5 * w * w);
  const b = bounds2(s);
  s = inter2(s, rect2(b[2] - b[0] + 4, b[3] + 2, (b[0] + b[2]) / 2, (b[3] + 2) / 2));
  // Was der Boden schräg anschneidet (Ecke einer gesenkten Axt), liefe spitz aus: wieder abrunden, nur die Füße bleiben eckig
  const fuss = teile.filter((t) => t.fuss).flatMap((t) => mm(t.f, k)).flat().filter(([, y]) => y < 1).map(([x]) => x);
  if (fuss.length) { const x0 = Math.min(...fuss) - w, x1 = Math.max(...fuss) + w; s = union2([opened(s, 1.36, 16), inter2(s, rect2(x1 - x0, 1.6, (x0 + x1) / 2, 0.8))]); }
  return clean2(simplify2(s, 0.012), 4);
}

/**
 * Farbflächen einer Seite. farbe: Rolle -> Filament (1 … 4), linie: Filament der Kontur.
 * Teil: { f Umriss, r Rolle (rb hinten), l Kontur-Faktor, b/v/h Einzelheiten beide Seiten/vorn/hinten, g Glanz }.
 * Einzelheit: { f, r, s } – s ist die schmalste Stelle in Einheiten; ist sie zu dünn zum Drucken, wird die Form breiter.
 * g: Formen, die nur auf einem Teil in Konturfarbe erscheinen (Glanz auf schwarzem Haar), dafür entfallen dort die Striche.
 * Ergebnis: Map Filament -> Fläche (mm), ohne die Konturfarbe.
 */
export function flaechen(teile, k, farbe, hinten = false, opt = {}) {
  const sil = opt.umriss || umriss(teile, k), w = konturBreite(k), M = minBreite(k), linie = farbe.linie, F = new Map();
  const weg = (cs) => { for (const [s, a] of F) F.set(s, diff2(a, cs)); };
  const dazu = (slot, cs) => { if (!slot || slot === linie || cs.isEmpty()) return; F.set(slot, F.has(slot) ? union2([F.get(slot), cs]) : cs); };
  for (const t of ordnung(teile, hinten)) {
    const S = flaeche2(t.f, k);
    if (S.isEmpty()) continue;
    const l = (t.l ?? 1) * w, r = (hinten ? t.rb : null) ?? t.r, slot = farbe[r] ?? linie, dunkel = slot === linie;
    weg(l > 0 ? offset2(S, l / 2, 'Miter') : S);
    const innen = l > 0 ? offset2(S, -l / 2, 'Miter') : S;
    dazu(slot, innen);
    const liste = [...(t.b || []), ...((hinten ? t.h : t.v) || []), ...(dunkel ? (t.g || []).filter((d) => !d.nur || (d.nur === 'h') === hinten).map((d) => ({ ...d, r: d.r || (farbe.metall === linie ? 'hell' : 'metall') })) : [])];
    for (const d of liste) {
      const rolle = d.r === 'zeichen' ? (farbe.hell !== slot ? 'hell' : 'linie') : d.r; // ein Zeichen hebt sich immer vom Stoff ab
      if (dunkel && rolle === 'linie') continue;
      let D = flaeche2(d.f, k);
      if (D.isEmpty()) continue;
      const fehlt = d.s ? (M * 1.02 - d.s * k) / 2 : 0;
      if (fehlt > 0) D = offset2(D, fehlt, 'Miter');
      D = inter2(D, rolle === 'linie' || d.frei ? S : innen);
      const dl = (d.l || 0) * w;
      if (dl > 0) { weg(inter2(offset2(D, dl / 2, 'Miter'), innen)); D = offset2(D, -dl / 2, 'Miter'); } else weg(D);
      dazu(farbe[rolle] ?? linie, D);
    }
  }
  // Farbe nie bis an die Außenkante: rundum bleibt die Mindestbreite in Konturfarbe stehen
  const rand = offset2(sil, -Math.max(M * 0.96, w * 0.8), 'Round', 16);
  for (const [s, a] of F) F.set(s, inter2(a, rand));
  return saeubern(F, M, minFleck(k));
}

/** Zu schmale Stellen entfernen; Spitzen laufen kurz bis auf eine Bahn aus und enden dort rund. */
function oeffne(a, M) {
  const breit = opened(a, M, 14);
  return breit.isEmpty() ? breit : union2([breit, inter2(opened(a, SPITZE, 10), offset2(breit, AUSLAUF, 'Round', 10))]);
}
/** Zu schmale Lücken schließen, Kerben dürfen genauso auslaufen. */
function schliesse(a, M) {
  if (a.isEmpty()) return a;
  const b = bounds2(a), feld = rect2(b[2] - b[0] + 8, b[3] - b[1] + 8, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2);
  return diff2(feld, oeffne(diff2(feld, a), M));
}

/** Druckgerecht: keine Farbe schmaler als M (mm), keine Flecken unter fleck (mm²), keine zu schmalen schwarzen Stege. */
function saeubern(F, M, fleck) {
  const out = new Map(), vorher = union2([...F.values()]);
  for (const [s, a] of F) out.set(s, clean2(oeffne(a, M), fleck));
  const slots = [...out.keys()].sort((a, b) => out.get(b).area() - out.get(a).area());
  const ohne = (z, s) => { for (const q of slots) if (q !== s) z = diff2(z, out.get(q)); return z; };
  // Zu schmale Spitzen einer Farbe bekommt die Farbe, die ohne Linie daran stößt (Zeichen auf Stoff) – sonst blieben dort Krümel
  for (let n = 0; n < 2; n++) for (const s of slots) {
    const fremd = diff2(union2(slots.filter((q) => q !== s).map((q) => F.get(q))), union2([...out.values()]));
    if (fremd.isEmpty()) continue;
    const dazu = inter2(fremd, offset2(out.get(s), M * 1.1, 'Round', 10));
    if (!dazu.isEmpty()) out.set(s, clean2(oeffne(ohne(closed(union2([out.get(s), dazu]), 0.12, 8), s), M * 0.98), fleck));
  }
  // Steg zwischen zwei Flächen derselben Farbe: schließen
  for (const s of slots) out.set(s, ohne(schliesse(out.get(s), M * 0.95), s));
  // Steg zwischen verschiedenen Farben: Reste ehemals farbiger Flächen füllen, gezeichnete Linien verbreitern
  const alle = union2([...out.values()]), duenn = diff2(schliesse(alle, M * 0.95), alle);
  if (!duenn.isEmpty()) {
    const rest = inter2(duenn, vorher), linie = opened(diff2(duenn, offset2(rest, 0.02, 'Miter')), 0.12, 8), breiter = linie.isEmpty() ? null : offset2(linie, 0.2, 'Round', 10);
    for (const s of slots) out.set(s, ohne(closed(union2([out.get(s), inter2(rest, offset2(out.get(s), 0.6, 'Round', 10))]), 0.12, 8), s));
    if (breiter) for (const s of slots) out.set(s, diff2(out.get(s), breiter));
  }
  for (const s of slots) {
    let z = simplify2(clean2(oeffne(out.get(s), M * 0.98), fleck), 0.012);
    for (const q of slots) if (q !== s && slots.indexOf(q) < slots.indexOf(s)) z = diff2(z, out.get(q));
    out.set(s, z);
  }
  for (const [s, a] of out) if (a.isEmpty()) out.delete(s);
  return out;
}
