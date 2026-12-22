// umriss.js – macht aus den gezeichneten Teilen einer Figur druckbare Flächen je Filament.
// Gezeichnet wird wie mit Papier: Teile liegen von hinten nach vorn übereinander, jedes bekommt eine
// Kontur. Für die Rückansicht gilt die umgekehrte Reihenfolge – der Umriss ist dadurch von selbst gleich.
// Alles, was keine Farbe hat, bleibt Konturfarbe (Kern der Figur). So gibt es nie Lücken oder Überlappungen.
import { poly2, union2, diff2, inter2, offset2, simplify2, opened, closed, clean2, empty2, bounds2, rect2 } from './lib/geo.js';

/** Kleinste Breite einer Farbfläche oder Linie (0,4-mm-Düse, Konstruktionsregel „nichts unter 0,5 mm“). */
export const MIN = 0.5;

const mm = (f, k) => [...f.a, ...f.s].map((c) => c.map(([x, y]) => [x * k, y * k]));
export const flaeche2 = (f, k) => (f && f.a.length ? poly2(mm(f, k), 'Positive') : empty2());

/** Konturbreite in mm je nach Figurenhöhe (Mensch = 100 Einheiten, k = mm je Einheit). */
export const konturBreite = (k) => Math.min(1.5, Math.max(0.6, 1.85 * k));

const ordnung = (teile, hinten) => teile.map((t, i) => ({ t, i, z: (hinten ? t.zb ?? t.z : t.z) || 0 })).filter(({ t }) => !t.nur || (t.nur === 'h') === hinten)
  .sort((a, b) => a.z - b.z || (a.i - b.i)).map((o) => o.t);

/**
 * Umriss der Figur (mm): alle Teile vereinigt, um die Kontur erweitert, enge Spalten geschlossen,
 * unten auf der Bodenlinie gerade abgeschnitten.
 */
export function umriss(teile, k, opt = {}) {
  const w = opt.kontur || konturBreite(k), rand = Math.max(w * 0.5, opt.rand ?? 0.45);
  const alle = poly2(teile.flatMap((t) => mm(t.f, k)), 'Positive');
  let s = offset2(alle, rand, 'Round', 20);
  s = closed(s, opt.spalt ?? 1.1, 16);
  s = opened(s, 1.0, 16);
  const b = bounds2(s);
  s = inter2(s, rect2(b[2] - b[0] + 4, b[3] + 2, (b[0] + b[2]) / 2, (b[3] + 2) / 2));
  s = simplify2(s, 0.012);
  return clean2(s, 4);
}

/**
 * Farbflächen einer Seite. farbe: Rolle -> Filament (1 … 4), linie: Filament der Kontur.
 * Ergebnis: Map Filament -> Fläche (mm), ohne die Konturfarbe.
 */
export function flaechen(teile, k, farbe, hinten = false, opt = {}) {
  const sil = opt.umriss || umriss(teile, k, opt);
  const w = opt.kontur || konturBreite(k), linie = farbe.linie;
  const F = new Map();
  const weg = (cs) => { for (const [s, a] of F) F.set(s, diff2(a, cs)); };
  const dazu = (slot, cs) => { if (slot === linie || !slot || cs.isEmpty()) return; F.set(slot, F.has(slot) ? union2([F.get(slot), cs]) : cs); };
  for (const t of ordnung(teile, hinten)) {
    const S = flaeche2(t.f, k);
    if (S.isEmpty()) continue;
    const l = (t.l ?? 1) * w;
    weg(l > 0 ? offset2(S, l / 2, 'Round', 16) : S);
    const innen = l > 0 ? offset2(S, -l / 2, 'Round', 16) : S;
    const r = hinten ? t.rb ?? t.r : t.r;
    const dunkel = (farbe[r] ?? linie) === linie; // Teil in Konturfarbe: Striche darauf hell, sonst wären sie unsichtbar
    dazu(farbe[r] ?? linie, innen);
    for (const d of [...(t.b || []), ...((hinten ? t.h : t.v) || [])]) {
      if (d.min && d.min * k < MIN) continue; // Feinheit, die in dieser Größe nicht druckbar wäre
      if (opt.ohneStriche && dunkel && d.r === 'linie') continue;
      let D = flaeche2(d.f, k);
      if (D.isEmpty()) continue;
      const dl = d.l ? Math.max(0.55, d.l * w) : 0; // Kontur innerer Teile: nie dünner als druckbar
      const grenze = d.frei ? null : innen;
      const clip = (cs) => (grenze ? inter2(cs, grenze) : cs);
      if (dl > 0) { weg(clip(offset2(D, dl / 2, 'Round', 16))); D = offset2(D, -dl / 2, 'Round', 16); } else weg(clip(D));
      dazu(dunkel && d.r === 'linie' && d.min ? farbe.hell : farbe[d.r] ?? linie, clip(D));
    }
  }
  // Farbe nie über den Umriss hinaus und nie bis an die Außenkante (unten stünde sonst Farbe auf der Bodenlinie)
  const innen = offset2(sil, -Math.max(0.45, w * 0.7), 'Round', 16);
  for (const [s, a] of F) F.set(s, inter2(a, innen));
  return saeubern(F, opt);
}

/** Druckgerecht: nichts schmaler als MIN, keine Krümel, zu dünne Konturreste an die Nachbarfarbe geben. */
function saeubern(F, opt) {
  const w = opt.min ?? MIN, out = new Map();
  // erst alles unter der Mindestbreite weg, dann nur feine Risse schließen: Linien ab 0,5 mm bleiben stehen
  for (const [s, a] of F) out.set(s, clean2(opened(a, w, 12), 0.3));
  const slots = [...out.keys()].sort((a, b) => out.get(b).area() - out.get(a).area());
  for (const s of slots) {
    let z = closed(out.get(s), 0.36, 12);
    for (const q of slots) if (q !== s) z = diff2(z, out.get(q));
    z = simplify2(clean2(z, 0.3), 0.012);
    for (const q of slots) if (q !== s && slots.indexOf(q) < slots.indexOf(s)) z = diff2(z, out.get(q));
    out.set(s, z);
  }
  for (const [s, a] of out) if (a.isEmpty()) out.delete(s);
  return out;
}

// ---------------------------------------------------------------------------
// Pixel-Stil: dieselbe Zeichnung auf ein Raster gerundet (Pixelkante p in mm, mindestens zwei Bahnen breit)
// ---------------------------------------------------------------------------
/** Punkt in Fläche (gerade/ungerade über alle Konturen). */
function trifft(polys, x, y) {
  let inn = false;
  for (const c of polys) {
    for (let i = 0, j = c.length - 1; i < c.length; j = i++) {
      const [xi, yi] = c[i], [xj, yj] = c[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inn = !inn;
    }
  }
  return inn;
}

/** Raster einer Figur (hals: Höhe in mm, darunter werden einzelne verirrte Pixel getilgt): { p, x0, nx, ny, vorn: [slot …], hinten: […], sil: [bool …] }; Zeile 0 steht auf dem Boden. */
export function pixelRaster(teile, k, farbe, p, hals = 0) {
  const linie = farbe.linie, opt = { kontur: p * 0.95, min: 0.2, rand: p * 0.5, spalt: p * 0.9, ohneStriche: true };
  const sil = umriss(teile, k, opt), b = bounds2(sil);
  const nx = Math.ceil((Math.max(-b[0], b[2]) + p) / p) * 2, ny = Math.ceil((b[3] + p) / p), x0 = (-nx / 2) * p;
  const N = 4, S = [];
  const zaehle = (F) => {
    const polys = [...F].map(([s, cs]) => [s, cs.toPolygons()]);
    const out = new Uint8Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      if (!S[j * nx + i]) continue;
      const z = {};
      for (let u = 0; u < N; u++) for (let v = 0; v < N; v++) {
        const x = x0 + (i + (u + 0.5) / N) * p, y = (j + (v + 0.5) / N) * p;
        let q = linie;
        for (const [s, pl] of polys) if (trifft(pl, x, y)) { q = s; break; }
        z[q] = (z[q] || 0) + (q === linie ? 1.18 : 1);
      }
      out[j * nx + i] = +Object.entries(z).sort((a, c) => c[1] - a[1])[0][0];
    }
    return out;
  };
  const sp = sil.toPolygons();
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    let z = 0;
    for (let u = 0; u < N; u++) for (let v = 0; v < N; v++) if (trifft(sp, x0 + (i + (u + 0.5) / N) * p, (j + (v + 0.5) / N) * p)) z++;
    S.push(z >= (N * N) / 2);
  }
  const V = zaehle(flaechen(teile, k, farbe, false, { ...opt, umriss: sil })), H = zaehle(flaechen(teile, k, farbe, true, { ...opt, umriss: sil }));
  // Außenrand immer in Konturfarbe
  const an = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && S[j * nx + i];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (S[j * nx + i] && (!an(i - 1, j) || !an(i + 1, j) || !an(i, j + 1) || !an(i, j - 1))) { V[j * nx + i] = linie; H[j * nx + i] = linie; }
  // einzelne Farbpixel am Körper an den häufigsten Nachbarn geben (im Gesicht bleiben sie: Augen, Zähne)
  for (const A of [V, H]) for (let j = 0; j < Math.min(ny, Math.floor(hals / p)); j++) for (let i = 0; i < nx; i++) {
    const q = A[j * nx + i];
    if (!S[j * nx + i] || q === linie) continue;
    const z = {}; let gleich = 0;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (an(i + a, j + b)) { const s = A[(j + b) * nx + i + a]; if (s === q) gleich++; z[s] = (z[s] || 0) + 1; }
    if (!gleich) A[j * nx + i] = +(Object.entries(z).sort((a, b) => b[1] - a[1])[0] || [linie])[0];
  }
  return { p, x0, nx, ny, sil: S, vorn: V, hinten: H };
}

/** Fläche aus Pixeln, zeilenweise zu Streifen zusammengefasst. test(Index) -> gehört dazu. */
export function pixelFlaeche(R, test) {
  const { p, x0, nx, ny } = R, cs = [];
  for (let j = 0; j < ny; j++) {
    let a = -1;
    for (let i = 0; i <= nx; i++) {
      const an = i < nx && test(j * nx + i);
      if (an && a < 0) a = i;
      if (!an && a >= 0) { cs.push([[x0 + a * p, j * p], [x0 + i * p, j * p], [x0 + i * p, (j + 1) * p], [x0 + a * p, (j + 1) * p]]); a = -1; }
    }
  }
  return cs.length ? poly2(cs, 'NonZero') : empty2();
}
