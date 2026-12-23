// koerper3d.js – räumliche Bausteine: Schlitze mit Klemmrippen, Mauerkränze mit Fugen, Böden mit Farbe, Stempel.
import * as G from '../lib/geo.js';
import { textStraight } from '../lib/text.js';
import { T, E, SPIEL, Teil, rechteck } from './bau.js';

export const SCHLITZ_TIEF = 3.2;
/** Schlitzfläche für einen Zapfen der Länge L und Dicke T, Mitte (x, y); quer = Zapfen läuft in Y. rippen: zwei Klemmrippen 0,3 mm. */
export function schlitz([x, y, L, quer], o = {}) {
  const l = L + 2 * (o.laenger ?? 0.3), b = (o.dick || T) + 2 * SPIEL, r = o.rippe ?? 0.3;
  let f = G.rect2(l, b);
  if (r) f = G.diff2(f, G.union2([-1, 1].map((s) => G.rect2(1, r + 0.4, s * l * 0.28, b / 2 - r / 2 + 0.2))));
  if (quer) f = G.rotate2(f, 90);
  return G.translate2(f, x, y);
}
// Hersteller und Charge stehen unter jedem Teil mit eigener Unterseite. Sie kommen aus den Einstellungen des Generators.
let UNTEN = { zeilen: ['3D-Druckservice', 'Rostock'], charge: '' };
/** Hersteller in kurze Zeilen brechen und samt Charge für alle folgenden Teile merken. */
export function setzeStempel(hersteller, charge) {
  const zeilen = []; for (const w of String(hersteller || '').split(/\s+/).filter(Boolean)) { const l = zeilen.length - 1; if (l >= 0 && (zeilen[l] + ' ' + w).length <= 15) zeilen[l] += ' ' + w; else zeilen.push(w); }
  UNTEN = { zeilen, charge };
}
/** Hersteller und Charge als Fläche für die Unterseite (gespiegelt, von unten lesbar); lange Namen werden kleiner. */
export function stempel(x, y, cap = 5) {
  const z = [...UNTEN.zeilen, UNTEN.charge].filter(Boolean), n = z.length;
  if (!n) return G.empty2();
  const breit = (t, c) => textStraight(t, 'fira-xb', c, 0, 0, 0.25).width, soll = breit('3D-Druckservice', cap), c = cap * Math.min(1, 3 / n, soll / Math.max(...z.map((t) => breit(t, cap))));
  return G.translate2(G.mirrorX2(G.union2(z.map((t, i) => textStraight(t, 'fira-xb', c, 0, ((n - 1) / 2 - i) * c * 1.55, 0.25).cs))), x, y);
}

/** Farbige Oberseite: Körper grund bis H, darin die Flächen aus F (Map Farbe → Fläche) in den obersten 0,6 mm. sil: Umriss. */
export function bodenfarbe(p, sil, H, F, grund = 'schwarz', weg = null) {
  const U = F.size ? G.simplify2(G.offset2(G.offset2(G.union2([...F.values()]), 0.004, 'Miter'), -0.004, 'Miter'), 0.001) : null;
  const o = (m) => (weg ? G.diff3(m, weg) : m);
  p.dazu(grund, o(G.stack3([[0, H - E, sil], [H - E, H, U ? G.diff2(sil, U) : sil]])), [0, H]);
  for (const [s, c] of F) p.dazu(s, o(G.slab(c, H - E, H)), [H - E, H]);
}

/** Umlaufende Rille zwischen z0 und z1, oben mit 45° auslaufend (druckt ohne Überhang). */
export function rille(sil, z0, z1, tief) {
  const L = [], n = Math.round((z1 - z0) / 0.2), aussen = G.offset2(sil, 1, 'Miter');
  for (let i = 0; i < n; i++) L.push([z0 + i * 0.2, z0 + (i + 1) * 0.2, G.diff2(aussen, G.offset2(sil, -Math.min(tief, (n - 1 - i) * 0.2 + 0.1), 'Miter'))]);
  return G.stack3(L);
}

/** Punkte entlang eines Vielecks mit Bogenlänge. */
function lauf(P) {
  const S = [0], n = P.length;
  for (let i = 0; i < n; i++) S.push(S[i] + Math.hypot(P[(i + 1) % n][0] - P[i][0], P[(i + 1) % n][1] - P[i][1]));
  const bei = (s) => { s = ((s % S[n]) + S[n]) % S[n]; let i = 0; while (i < n - 1 && s > S[i + 1]) i++; const a = P[i], b = P[(i + 1) % n], l = S[i + 1] - S[i] || 1, t = (s - S[i]) / l; return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], i }; };
  return { S, L: S[n], bei };
}

/**
 * Mauer entlang eines Vielecks (gegen den Uhrzeigersinn, Außenkante) mit eingeprägten Fugen und Zinnen.
 * o: { P, dick, z0, hoch (Brüstung), zinne (Höhe darüber), breit (Zinnenbreite), luecke, reihe, tief (Fugentiefe), wo (Fläche, auf die gekürzt wird), farbe, kappe }
 */
export function mauerkranz(p, o) {
  const { P, dick = 4, z0 = 0, hoch = 8, zinne = 6, breit = 11, luecke = 8, reihe = 6, tief = 0.5, fuge = 1, wo = null, farbe = 'grau', kappe = 'schwarz', zuf = Math.random, innen = true } = o;
  const aussen = G.poly2([P]), ring = G.diff2(aussen, G.offset2(aussen, -dick, 'Miter')), W = lauf(P), zH = z0 + hoch, zT = zH + zinne;
  const band = wo ? G.inter2(ring, wo) : ring;
  // Zinnen: je Seite gleichmäßig, an den Ecken immer eine Zinne
  const Z = [], n = P.length;
  if (zinne > 0) for (let i = 0; i < n; i++) {
    const L = W.S[i + 1] - W.S[i], a = P[i], b = P[(i + 1) % n], d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], N = [d[1], -d[0]], k = Math.max(1, Math.round((L - breit) / (breit + luecke)));
    const e = Math.min(breit * 0.62, L / 3), frei = L - 2 * e, m = Math.max(0, k - 1), lu = m >= 0 ? (frei - m * breit) / (m + 1) : 0;
    const stueck = (s0, s1) => Z.push([[a[0] + d[0] * s0 + N[0] * 3, a[1] + d[1] * s0 + N[1] * 3], [a[0] + d[0] * s1 + N[0] * 3, a[1] + d[1] * s1 + N[1] * 3], [a[0] + d[0] * s1 - N[0] * (dick + 3), a[1] + d[1] * s1 - N[1] * (dick + 3)], [a[0] + d[0] * s0 - N[0] * (dick + 3), a[1] + d[1] * s0 - N[1] * (dick + 3)]]);
    stueck(-3, e); stueck(L - e, L + 3);
    for (let j = 0; j < m; j++) stueck(e + lu + j * (breit + lu), e + lu + j * (breit + lu) + breit);
  }
  const zinnen = Z.length ? G.inter2(band, G.poly2(Z.map((c) => { let A = 0; for (let i = 0; i < 4; i++) { const q = c[(i + 1) % 4]; A += c[i][0] * q[1] - q[0] * c[i][1]; } return A < 0 ? c.reverse() : c; }), 'NonZero')) : null;
  let m = [G.slab(band, z0, zH)], K = E;
  if (zinnen) m.push(G.slab(zinnen, zH, zT - K));
  let koerper = G.union3(m);
  // Fugen: waagerechte Rillen und versetzte Stoßfugen, außen und innen
  if (tief > 0) {
    const schale = G.union2([G.diff2(aussen, G.offset2(aussen, -tief, 'Miter')), innen ? G.diff2(G.offset2(aussen, -dick + tief, 'Miter'), G.offset2(aussen, -dick, 'Miter')) : G.empty2()]);
    const rille = (t) => G.union2([G.diff2(aussen, G.offset2(aussen, -t, 'Miter')), innen ? G.diff2(G.offset2(aussen, -dick + t, 'Miter'), G.offset2(aussen, -dick, 'Miter')) : G.empty2()]);
    const R = [], r = Math.max(1, Math.round((zT - z0) / reihe)), h = (zT - z0) / r;
    for (let j = 0; j < r; j++) {
      const a = z0 + j * h, b = a + h, st = [];
      // Rille: oben mit 45° auslaufend, damit die Kante darüber nicht frei in der Luft hängt
      if (j) { const u = Math.round((a - fuge / 2) * 5) / 5, o2 = Math.round((a + fuge / 2) * 5) / 5; for (let z = u; z < o2 - 1e-6; z += 0.2) { const t = Math.min(tief, (o2 - z - 0.2) + 0.1); R.push(G.slab(t >= tief ? schale : rille(t), z, z + 0.2)); } }
      for (let s = (j % 2) * 5 + zuf() * 4; s < W.L; s += 9 + zuf() * 5) { const q = W.bei(s), [dx, dy] = q.d; st.push([[q.p[0] - dx * fuge / 2 + dy * 2, q.p[1] - dy * fuge / 2 - dx * 2], [q.p[0] + dx * fuge / 2 + dy * 2, q.p[1] + dy * fuge / 2 - dx * 2], [q.p[0] + dx * fuge / 2 - dy * (dick + 2), q.p[1] + dy * fuge / 2 + dx * (dick + 2)], [q.p[0] - dx * fuge / 2 - dy * (dick + 2), q.p[1] - dy * fuge / 2 + dx * (dick + 2)]]); }
      if (st.length) R.push(G.slab(G.inter2(schale, G.poly2(st, 'NonZero')), Math.round(a * 5) / 5, Math.round(b * 5) / 5));
    }
    koerper = G.diff3(koerper, G.union3(R));
  }
  p.dazu(farbe, koerper, [z0, zT - (zinnen ? K : 0)]);
  if (zinnen) p.dazu(kappe, G.slab(zinnen, zT - K, zT), [zT - K, zT]);
  return { band, zT, zH };
}
