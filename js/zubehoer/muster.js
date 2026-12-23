// muster.js – Mauerwerk, Bretter, Schuppen, Ziegel, Efeu, Bögen und der W20 als Zeichnung (alle Maße in mm).
// Eigene, allgemeine Muster. Bewusst keine Runen und Kreuze (§ 86a StGB, § 125 OWiG).
import { form, zus, eck, lage, loch, abb } from '../figur/formen.js';

const inhalt = (c) => { let a = 0; for (let i = 0; i < c.length; i++) { const p = c[i], q = c[(i + 1) % c.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };

/** Quadermauer: versetzte Reihen, leicht schiefe Ecken, einzelne Kanten gebrochen. */
export function quader([x0, y0, x1, y1], zuf, o = {}) {
  const { reihe = 9.5, lang = [11, 22], fuge = 1.5, schief = 0.3, bruch = 0.42 } = o, cs = [];
  const n = Math.max(1, Math.round((y1 - y0) / reihe)), h = (y1 - y0) / n;
  for (let r = 0; r < n; r++) {
    const a = y0 + r * h + fuge / 2, b = y0 + (r + 1) * h - fuge / 2;
    let x = x0 - zuf() * lang[1] * 0.8;
    while (x < x1) {
      const l = lang[0] + zuf() * (lang[1] - lang[0]), u = x + fuge / 2, v = x + l - fuge / 2, j = () => (zuf() - 0.5) * 2 * schief;
      const E = [[u, a + j() * 0.5], [v, a + j() * 0.5], [v + j(), b + j() * 0.5], [u + j(), b + j() * 0.5]], p = [];
      E.forEach((q, i) => {
        if (zuf() > bruch) { p.push(q); return; }
        const c = 1 + zuf() * Math.min(2.4, h * 0.26), vor = E[(i + 3) % 4], nach = E[(i + 1) % 4], zu = (z) => { const d = Math.hypot(z[0] - q[0], z[1] - q[1]) || 1; return [q[0] + ((z[0] - q[0]) / d) * c, q[1] + ((z[1] - q[1]) / d) * c]; };
        p.push(zu(vor), zu(nach));
      });
      cs.push(p); x += l;
    }
  }
  return form(...cs);
}

/** Linienzug als Fläche mit eckigen Enden. */
export function strich(pts, b) {
  const teile = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], d = Math.hypot(x2 - x1, y2 - y1) || 1, nx = (-(y2 - y1) / d) * b / 2, ny = ((x2 - x1) / d) * b / 2;
    teile.push([[x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x2 - nx, y2 - ny], [x2 + nx, y2 + ny]]);
    if (i) teile.push(Array.from({ length: 8 }, (_, k) => [x1 + (b / 2) * Math.cos((k * Math.PI) / 4 + 0.39), y1 + (b / 2) * Math.sin((k * Math.PI) / 4 + 0.39)]));
  }
  return form(...teile);
}

/** Senkrechte (oder mit quer: waagerechte) Bretter. */
export function bretter([x0, y0, x1, y1], zuf, o = {}) {
  const { breit = 8, fuge = 1.2, stoss = 0, quer = false } = o, cs = [];
  const [a0, b0, a1, b1] = quer ? [y0, x0, y1, x1] : [x0, y0, x1, y1], n = Math.max(1, Math.round((a1 - a0) / breit)), w = (a1 - a0) / n;
  for (let i = 0; i < n; i++) {
    const u = a0 + i * w + fuge / 2, v = a0 + (i + 1) * w - fuge / 2;
    let y = stoss ? b0 - zuf() * stoss : b0;
    while (y < b1) { const l = stoss ? stoss * (0.7 + zuf() * 0.6) : b1 - b0, p = [[u, y + (stoss ? fuge / 2 : 0)], [v, y + (stoss ? fuge / 2 : 0)], [v, y + l - (stoss ? fuge / 2 : 0)], [u, y + l - (stoss ? fuge / 2 : 0)]]; cs.push(quer ? p.map(([a, b]) => [b, a]) : p); y += l; }
  }
  return form(...cs);
}

/** Reihen spitzer Schuppen oder Biberschwanz-Ziegel; die obere Reihe überlappt die untere. Rückgabe: Liste von Formen, untere zuerst. */
export function schuppen([x0, y0, x1, y1], o = {}) {
  const { b = 12, h = 9, spitz = 0.62, von = 'oben' } = o, L = [], n = Math.ceil((y1 - y0) / h) + 2;
  for (let r = 0; r < n; r++) {
    const y = y0 - h + r * h, v = r % 2 ? b / 2 : 0;
    for (let x = x0 - b + v; x < x1 + b; x += b) L.push(eck([x, y - h * spitz], [x + b * 0.36, y + h * 0.1], [x + b / 2, y + h * 0.55], [x + b / 2, y + h * 1.5], [x - b / 2, y + h * 1.5], [x - b / 2, y + h * 0.55], [x - b * 0.36, y + h * 0.1]));
  }
  return von === 'oben' ? L : L.reverse();
}

/** Bogenlinie als Vieleck: von links unten über den Scheitel nach rechts unten. a = halbe Breite, k = Kämpferhöhe, h = Scheitelhöhe. */
export const bogen = (a, k, h) => [[-a, 0], [-a, k], [-a * 0.7, k + (h - k) * 0.58], [0, h], [a * 0.7, k + (h - k) * 0.58], [a, k], [a, 0]];
export const bogenForm = (a, k, h, x = 0, y = 0) => lage(form(bogen(a, k, h)), x, y);
/** Keilsteine um einen Bogen: d = Dicke, luft = Abstand zur Öffnung. */
export function keilsteine(a, k, h, d, o = {}) {
  const { luft = 1.2, fuge = 1.2, unten = 0, n = 0 } = o, P = bogen(a, k, h);
  // Linie parallel nach außen versetzen (Gehrung)
  const vers = (q) => P.map((p, i) => {
    const A = P[Math.max(0, i - 1)], B = P[Math.min(P.length - 1, i + 1)], N = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l]; };
    const n1 = i ? N(A, p) : N(p, B), n2 = i < P.length - 1 ? N(p, B) : n1, m = [n1[0] + n2[0], n1[1] + n2[1]], l = Math.hypot(...m) || 1, s = q / Math.max(0.45, (m[0] * n1[0] + m[1] * n1[1]) / l);
    return [p[0] + (m[0] / l) * s, p[1] + (m[1] / l) * s];
  });
  const I = vers(luft), A = vers(luft + d), S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const L = S[S.length - 1], z = n || 2 * Math.round((L - 2 * unten) / 18) + 1, an = (Q, s) => { let i = 0; while (i < S.length - 2 && s > S[i + 1]) i++; const t = (s - S[i]) / (S[i + 1] - S[i]); return [Q[i][0] + (Q[i + 1][0] - Q[i][0]) * t, Q[i][1] + (Q[i + 1][1] - Q[i][1]) * t]; };
  const cs = [];
  for (let i = 0; i < z; i++) {
    const s0 = unten + ((L - 2 * unten) * i) / z + fuge / 2, s1 = unten + ((L - 2 * unten) * (i + 1)) / z - fuge / 2, ks = S.filter((s) => s > s0 + 0.4 && s < s1 - 0.4);
    const st = [s0, ...ks, s1]; cs.push([...st.map((s) => an(I, s)), ...st.reverse().map((s) => an(A, s))]);
  }
  return form(...cs);
}

/** Kantiges Efeublatt um (0,0), Spitze nach unten. */
const BLATT = eck([0, -4.4], [1.7, -1.9], [4.1, -1.5], [2.7, 0.7], [3.1, 3.1], [0, 2.2], [-3.1, 3.1], [-2.7, 0.7], [-4.1, -1.5], [-1.7, -1.9]);
/** Efeu entlang eines Weges: Blätter dicht versetzt. Rückgabe: Teile für male(). */
export function efeu(weg, zuf, o = {}) {
  const { s = 1, farbe = 'dunkelgruen', dicht = 5.2, breit = 3.4 } = o, L = [];
  for (let i = 0; i + 1 < weg.length; i++) {
    const [x1, y1] = weg[i], [x2, y2] = weg[i + 1], d = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(d / (dicht * s)));
    for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, v = (j + i) % 2 ? 1 : -1; L.push({ f: lage(BLATT, x1 + (x2 - x1) * t + v * breit * s * (0.5 + zuf() * 0.6), y1 + (y2 - y1) * t + (zuf() - 0.5) * 2 * s, v * 16 + (zuf() - 0.5) * 50, s * (0.9 + zuf() * 0.35)), r: farbe, l: 0.8 }); }
  }
  return L;
}

/**
 * W20 von vorn auf eine Fläche gesehen: Umriss ist ein regelmäßiges Sechseck, das mittlere Dreieck hat das goldene Verhältnis.
 * R: Umkreis, f: Fugenbreite. Rückgabe: { mitte, kante: [3], rand: [6] } als Formen, jede Fläche rundum um f/2 kleiner.
 */
export function w20(R, f = 1.2, dreh = 0) {
  const P = (r, w) => [r * Math.cos(((w + dreh) * Math.PI) / 180), r * Math.sin(((w + dreh) * Math.PI) / 180)], g = R / 1.618034, t = [90, 210, 330].map((w) => P(g, w)), a = (w) => P(R, w);
  const innen = (c) => { // Vieleck um f/2 nach innen versetzen
    if (inhalt(c) < 0) c = c.slice().reverse();
    const n = c.length, L = c.map((p, i) => { const q = c[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l; return [nx, ny, nx * p[0] + ny * p[1] + f / 2]; });
    return form(L.map((l, i) => { const m = L[(i + n - 1) % n], d = m[0] * l[1] - l[0] * m[1]; return [(m[2] * l[1] - l[2] * m[1]) / d, (m[0] * l[2] - l[0] * m[2]) / d]; }));
  };
  const kante = [[t[0], a(150), t[1]], [t[1], a(270), t[2]], [t[2], a(30), t[0]]].map(innen);
  const rand = [[t[0], a(90), a(150)], [t[1], a(150), a(210)], [t[1], a(210), a(270)], [t[2], a(270), a(330)], [t[2], a(330), a(30)], [t[0], a(30), a(90)]].map(innen);
  return { mitte: innen(t), kante, rand, umriss: form([30, 90, 150, 210, 270, 330].map(a)) };
}

/** Kleiner W20 als Zeichen: mittleres Dreieck und drei Außenflächen, damit nichts schmaler als 1 mm wird. */
export function w20klein(R, f = 1.4, x = 0, y = 0) {
  const P = (r, w) => [r * Math.cos((w * Math.PI) / 180), r * Math.sin((w * Math.PI) / 180)], g = R / 1.618034, t = [90, 210, 330].map((w) => P(g, w)), a = (w) => P(R, w);
  const innen = (c) => { if (inhalt(c) < 0) c = c.slice().reverse(); const n = c.length, L = c.map((p, i) => { const q = c[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l; return [nx, ny, nx * p[0] + ny * p[1] + f / 2]; }); return form(L.map((l, i) => { const m = L[(i + n - 1) % n], d = m[0] * l[1] - l[0] * m[1]; return [(m[2] * l[1] - l[2] * m[1]) / d, (m[0] * l[2] - l[0] * m[2]) / d]; })); };
  return { umriss: lage(form([30, 90, 150, 210, 270, 330].map(a)), x, y), flaechen: lage(zus(innen(t), innen([t[0], a(90), a(150), a(210), t[1]]), innen([t[1], a(210), a(270), a(330), t[2]]), innen([t[2], a(330), a(30), a(90), t[0]])), x, y) };
}

/** Bodenplatten: unregelmäßiges Pflaster (Voronoi) in einem Feld; Rückgabe Liste von Vielecken. */
export function pflaster(R, zelle, zuf, wackel = 0.5, fuge = 1.5) {
  const P = [], n = Math.ceil(R / zelle) + 2, Z = [];
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) P.push([(i + (j & 1 ? 0.5 : 0) + (zuf() - 0.5) * wackel) * zelle, (j * 0.88 + (zuf() - 0.5) * wackel * 0.9) * zelle]);
  for (const p of P) {
    if (Math.hypot(p[0], p[1]) > R * 1.5 + zelle) continue;
    let c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [p[0] + x * zelle * 2, p[1] + y * zelle * 2]);
    for (const q of P) {
      const dx = q[0] - p[0], dy = q[1] - p[1], d2 = dx * dx + dy * dy;
      if (!d2 || d2 > zelle * zelle * 12) continue;
      const m = (q[0] * q[0] + q[1] * q[1] - p[0] * p[0] - p[1] * p[1]) / 2, o = [];
      for (let i = 0; i < c.length; i++) {
        const a = c[i], b = c[(i + 1) % c.length], fa = a[0] * dx + a[1] * dy - m, fb = b[0] * dx + b[1] * dy - m;
        if (fa <= 0) o.push(a);
        if ((fa < 0 && fb > 0) || (fa > 0 && fb < 0)) { const t = fa / (fa - fb); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
      }
      c = o; if (c.length < 3) break;
    }
    // Zelle rundum um die halbe Fuge verkleinern (Halbebenen schneiden, die Zellen sind konvex)
    const K = c.slice();
    for (let i = 0; i < K.length && c.length > 2; i++) {
      const a = K[i], b = K[(i + 1) % K.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-9) continue;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, m = nx * a[0] + ny * a[1] + fuge / 2, o = [];
      for (let j = 0; j < c.length; j++) { const u = c[j], v = c[(j + 1) % c.length], fu = nx * u[0] + ny * u[1] - m, fv = nx * v[0] + ny * v[1] - m; if (fu >= 0) o.push(u); if (fu * fv < 0) { const t = fu / (fu - fv); o.push([u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]); } }
      c = o;
    }
    if (c.length > 2 && inhalt(c) > 4) Z.push(c);
  }
  return Z;
}
export { form, zus, eck, lage, loch, abb };
