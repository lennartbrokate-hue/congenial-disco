// formen.js – Zeichenwerkzeug für die Figuren: Kurven, Ellipsen, Gliedmaßen, Bänder.
// Ohne Abhängigkeiten, damit Vorschaubilder (Canvas), Rechenprozess und Tests dieselben Formen nutzen.
//
// Einheiten: 100 = Körperhöhe eines Menschen. X nach rechts (vom Betrachter aus), Y nach oben,
// Y = 0 ist der Boden. Eine Form ist { a: [Konturen], s: [Löcher] }; Konturen laufen gegen den
// Uhrzeigersinn, Löcher im Uhrzeigersinn – so stimmt die Füllregel „NonZero“ in Canvas und Geometriekern.

const RAD = Math.PI / 180;

export function flaeche(c) {
  let a = 0;
  for (let i = 0, n = c.length; i < n; i++) {
    const p = c[i], q = c[(i + 1) % n];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a / 2;
}
const ccw = (c) => (flaeche(c) < 0 ? c.slice().reverse() : c);
const cw = (c) => (flaeche(c) > 0 ? c.slice().reverse() : c);

/** Form aus Konturen (Vereinigung). */
export const form = (...cs) => ({ a: cs.filter((c) => c.length > 2).map(ccw), s: [] });
/** Mehrere Formen zu einer zusammenfassen (Vereinigung; Löcher gelten für alles). */
export function zus(...fs) {
  const o = { a: [], s: [] };
  for (const f of fs) if (f) { o.a.push(...f.a); o.s.push(...f.s); }
  return o;
}
/** Löcher aus einer Form schneiden. */
export function loch(f, ...hs) {
  return { a: f.a, s: [...f.s, ...hs.flatMap((h) => h.a.map(cw))] };
}
/** Punkte einer Form umrechnen; Umlaufsinn bleibt richtig, auch beim Spiegeln. */
export function abb(f, fn) {
  return { a: f.a.map((c) => ccw(c.map(fn))), s: f.s.map((c) => cw(c.map(fn))) };
}
/** Skalieren, drehen (Grad, gegen den Uhrzeigersinn) und verschieben – in dieser Reihenfolge, um den Ursprung. */
export function lage(f, x = 0, y = 0, dreh = 0, sx = 1, sy = Math.abs(sx)) {
  const c = Math.cos(dreh * RAD), s = Math.sin(dreh * RAD);
  return abb(f, ([px, py]) => { const u = px * sx, v = py * sy; return [x + u * c - v * s, y + u * s + v * c]; });
}
/** Spiegeln an der Körperachse. */
export const spiegel = (f) => abb(f, ([x, y]) => [-x, y]);
/** Form und ihr Spiegelbild. */
export const paar = (f) => zus(f, spiegel(f));

// ---------------------------------------------------------------------------
// Kurven
// ---------------------------------------------------------------------------
const SCHRITT = 1.0; // Stützpunktabstand auf Kurven (Einheiten) – bei 32 mm rund 0,35 mm, Sehnenfehler unter 0,02 mm

/** Kurve durch Punkte [x, y, ecke?]; ecke = 1 macht einen Knick. Zwischen zwei Ecken läuft eine Gerade. */
export function kurve(pts, zu = true, t = 0.5) {
  const n = pts.length, out = [];
  const tan = (i) => {
    const p = pts[i];
    if (p[2]) return [0, 0];
    const a = pts[zu ? (i - 1 + n) % n : Math.max(0, i - 1)], b = pts[zu ? (i + 1) % n : Math.min(n - 1, i + 1)];
    return [(b[0] - a[0]) * t, (b[1] - a[1]) * t];
  };
  const m = zu ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    out.push([p[0], p[1]]);
    if (p[2] && q[2]) continue;
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    let a = tan(i), b = tan((i + 1) % n);
    // Tangenten auf die Länge des Abschnitts begrenzen, damit kurze Stücke nicht überschwingen
    const lim = (v) => { const l = Math.hypot(v[0], v[1]); return l > L * 1.1 ? [(v[0] / l) * L * 1.1, (v[1] / l) * L * 1.1] : v; };
    a = lim(a); b = lim(b);
    if (p[2]) a = [(q[0] - p[0]) - b[0] * 0.5, (q[1] - p[1]) - b[1] * 0.5];
    if (q[2]) b = [(q[0] - p[0]) - a[0] * 0.5, (q[1] - p[1]) - a[1] * 0.5];
    const k = Math.max(3, Math.min(24, Math.ceil(L / SCHRITT)));
    for (let j = 1; j < k; j++) {
      const u = j / k, u2 = u * u, u3 = u2 * u;
      const h1 = 2 * u3 - 3 * u2 + 1, h2 = u3 - 2 * u2 + u, h3 = -2 * u3 + 3 * u2, h4 = u3 - u2;
      out.push([h1 * p[0] + h2 * a[0] + h3 * q[0] + h4 * b[0], h1 * p[1] + h2 * a[1] + h3 * q[1] + h4 * b[1]]);
    }
  }
  if (!zu) out.push([pts[n - 1][0], pts[n - 1][1]]);
  return out;
}

/** Geschlossene runde Form durch Punkte. */
export const rund = (...pts) => form(kurve(pts, true));
/** Vieleck mit scharfen Ecken. */
export const eck = (...pts) => form(pts);
/** Spiegelbildliche Form um x = 0: Punkte der rechten Hälfte von oben nach unten. */
export function sym(...pts) {
  const l = pts.slice().reverse().filter((p) => Math.abs(p[0]) > 1e-6).map((p) => [-p[0], p[1], p[2]]);
  return form(kurve([...pts, ...l], true));
}
export function ell(cx, cy, rx, ry = rx, dreh = 0) {
  const n = Math.max(12, Math.min(72, Math.ceil((Math.PI * (rx + ry)) / SCHRITT)));
  const c = Math.cos(dreh * RAD), s = Math.sin(dreh * RAD), o = [];
  for (let i = 0; i < n; i++) {
    const w = (i / n) * 2 * Math.PI, u = rx * Math.cos(w), v = ry * Math.sin(w);
    o.push([cx + u * c - v * s, cy + u * s + v * c]);
  }
  return form(o);
}
/** Rechteck mit runden Ecken. */
export function kasten(x0, y0, x1, y1, r = 0) {
  if (r <= 0) return eck([x0, y0], [x1, y0], [x1, y1], [x0, y1]);
  r = Math.min(r, Math.abs(x1 - x0) / 2, Math.abs(y1 - y0) / 2);
  const o = [], n = Math.max(3, Math.ceil((r * 1.57) / SCHRITT));
  for (const [cx, cy, w0] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]]) {
    for (let i = 0; i <= n; i++) { const w = (w0 + (90 * i) / n) * RAD; o.push([cx + r * Math.cos(w), cy + r * Math.sin(w)]); }
  }
  return form(o);
}

/** Gliedmaße: Kette aus Punkten [x, y, r], dazwischen konisch verbunden, rund an den Enden. */
export function glied(...ps) {
  const cs = [];
  for (const [x, y, r] of ps) cs.push(...ell(x, y, r).a);
  for (let i = 0; i + 1 < ps.length; i++) {
    const [x1, y1, r1] = ps[i], [x2, y2, r2] = ps[i + 1];
    const d = Math.hypot(x2 - x1, y2 - y1);
    if (d < 1e-6 || d <= Math.abs(r1 - r2)) continue;
    const w = Math.atan2(y2 - y1, x2 - x1), b = Math.acos((r1 - r2) / d);
    const P = (x, y, r, a) => [x + r * Math.cos(a), y + r * Math.sin(a)];
    cs.push(ccw([P(x1, y1, r1, w + b), P(x2, y2, r2, w + b), P(x2, y2, r2, w - b), P(x1, y1, r1, w - b)]));
  }
  return { a: cs, s: [] };
}

/** Band (Strich) entlang einer Kurve. b: Breite oder Funktion t -> Breite (t = 0 … 1). Enden rund oder spitz. */
export function band(pts, b = 2, opt = {}) {
  const c = opt.gerade ? pts.map((p) => [p[0], p[1]]) : kurve(pts, false);
  const n = c.length, li = [], re = [];
  const len = [0];
  for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const L = len[n - 1] || 1, w = typeof b === 'function' ? b : () => b;
  for (let i = 0; i < n; i++) {
    const p = c[Math.max(0, i - 1)], q = c[Math.min(n - 1, i + 1)];
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d, ny = (q[0] - p[0]) / d, h = w(len[i] / L) / 2;
    li.push([c[i][0] + nx * h, c[i][1] + ny * h]);
    re.push([c[i][0] - nx * h, c[i][1] - ny * h]);
  }
  const f = form([...li, ...re.reverse()]);
  if (!opt.stumpf) {
    const r0 = w(0) / 2, r1 = w(1) / 2;
    if (r0 > 0.3) f.a.push(...ell(c[0][0], c[0][1], r0).a);
    if (r1 > 0.3) f.a.push(...ell(c[n - 1][0], c[n - 1][1], r1).a);
  }
  return f;
}

/** Stern mit n Zacken. */
export function stern(cx, cy, r, ri, n = 5, dreh = 90) {
  const o = [];
  for (let i = 0; i < n * 2; i++) { const w = (dreh + (i * 180) / n) * RAD, q = i % 2 ? ri : r; o.push([cx + q * Math.cos(w), cy + q * Math.sin(w)]); }
  return form(o);
}

// ---------------------------------------------------------------------------
// Kantige Teile an Knochen und das Umrechnen von Körpermaßen
// ---------------------------------------------------------------------------
/**
 * Vieleck entlang eines Knochens P → Q. Punkte [ende, laengs, quer]: ende 0 = von P, 1 = von Q aus gemessen,
 * laengs in Richtung P → Q, quer nach außen (s = -1: linke, s = 1: rechte Körperseite vom Betrachter aus).
 */
export function entlang(P, Q, s, ...pts) {
  const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]) || 1, dx = (Q[0] - P[0]) / L, dy = (Q[1] - P[1]) / L, nx = -dy * s, ny = dx * s;
  return form(pts.map(([e, u, v]) => { const A = e ? Q : P; return [A[0] + dx * u + nx * v, A[1] + dy * u + ny * v]; }));
}
/** Stückweise gerade Kennlinie durch [x, y]-Paare, außerhalb verlängert. */
export function kennlinie(ps) {
  return (x) => {
    let i = 0;
    while (i < ps.length - 2 && x > ps[i + 1][0]) i++;
    const [a, b] = ps[i], [c, d] = ps[i + 1];
    return b + ((x - a) * (d - b)) / (c - a);
  };
}

/** Umrisskasten [x0, y0, x1, y1]. */
export function kasten4(f) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const c of f.a) for (const [x, y] of c) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return [x0, y0, x1, y1];
}
