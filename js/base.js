// base.js – die Base: runde (oder eckige) Platte mit Steckschlitz, Bodenmuster, farbigem Rand, Schrift
// auf der Oberseite und Hersteller samt Charge auf der Unterseite.
//
// Koordinaten: X nach rechts, Y nach hinten (die Figur schaut nach -Y), Z nach oben. Die Base ist genau so
// hoch wie die Figur dick ist. Ihre Farben liegen damit in denselben Schichten wie die Rückseite der Figur –
// eine Base kostet keinen einzigen zusätzlichen Farbwechsel.
import * as G from './lib/geo.js';
import { textStraight, textArc } from './lib/text.js';
import { DRUCK } from './params.js';

/** Zufallszahlen aus einer Startzahl (immer gleiches Muster je Figur). */
export function rng(a) {
  a = (a * 2654435761) >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const vieleck = (form, r) => {
  if (form === 'sechseck') return G.poly2([Array.from({ length: 6 }, (_, i) => { const w = ((i * 60) * Math.PI) / 180; return [(r / 0.93) * Math.cos(w), (r / 0.93) * Math.sin(w)]; })]);
  if (form === 'eckig') { const c = Math.min(2, r * 0.12); return G.offset2(G.rect2(2 * (r - c), 2 * (r - c)), c, 'Round', 24); }
  return G.circle2(r, Math.max(64, Math.ceil(r * 7)));
};
const strich = (pts, b) => {
  const teile = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], d = Math.hypot(x2 - x1, y2 - y1) || 1, nx = (-(y2 - y1) / d) * b / 2, ny = ((x2 - x1) / d) * b / 2;
    teile.push([[x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x2 - nx, y2 - ny], [x2 + nx, y2 + ny]]);
  }
  for (const [x, y] of pts) teile.push(Array.from({ length: 10 }, (_, i) => [x + (b / 2) * Math.cos((i * Math.PI) / 5), y + (b / 2) * Math.sin((i * Math.PI) / 5)]));
  return teile.map((c) => { let a = 0; for (let i = 0; i < c.length; i++) { const p = c[i], q = c[(i + 1) % c.length]; a += p[0] * q[1] - q[0] * p[1]; } return a < 0 ? c.reverse() : c; });
};

/** Pflastersteine: Voronoi-Zellen um versetzte Punkte, Fuge f. */
function pflaster(R, zelle, f, zuf) {
  const P = [], n = Math.ceil(R / zelle) + 2;
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) P.push([(i + (j & 1 ? 0.5 : 0) + (zuf() - 0.5) * 0.52) * zelle, (j * 0.88 + (zuf() - 0.5) * 0.46) * zelle]);
  const zellen = [];
  for (const p of P) {
    if (Math.hypot(p[0], p[1]) > R + zelle * 1.2) continue;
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
      c = o;
      if (c.length < 3) break;
    }
    if (c.length > 2) zellen.push(c);
  }
  // jede Zelle für sich schrumpfen, damit überall eine gleich breite Fuge bleibt
  return G.union2(zellen.map((c) => G.offset2(G.poly2([c]), -f / 2, 'Miter')).filter((c) => !c.isEmpty()));
}

/**
 * Bodenmuster innerhalb der Fläche feld: { farbe: Fläche in Bodenfarbe }. Alles andere bleibt Grundfarbe der Base.
 * frei: Fläche, in der keine einzelnen Zeichen stehen sollen (Fels, Schrift).
 */
function boden(art, feld, R, frei, zuf) {
  const s = Math.max(1, Math.min(1.7, R / 15));
  const linien = (cs) => G.diff2(feld, G.poly2(cs, 'NonZero'));
  if (art === 'glatt') return feld;
  if (art === 'stein') return G.inter2(pflaster(R, 5.2 * s, 0.75, zuf), feld);
  if (art === 'lava') return G.diff2(feld, G.offset2(pflaster(R, 7 * s, 1.3 * s, zuf), 0.01));
  if (art === 'holz') {
    const b = 4.2 * s, cs = [], n = Math.ceil(R / b) + 1;
    for (let i = -n; i <= n; i++) {
      const y = i * b + b * 0.5;
      cs.push(...strich([[-R - 2, y], [R + 2, y]], 0.75));
      for (let x = -R + zuf() * 14 * s; x < R; x += (11 + zuf() * 8) * s) {
        cs.push(...strich([[x, y], [x, y + b]], 0.75));
        cs.push(...strich([[x + 1.7 * s, y + b / 2], [x + 1.75 * s, y + b / 2]], 0.9));
      }
    }
    return linien(cs);
  }
  if (art === 'wasser') {
    const cs = [], h = 3.6 * s, w = 6.4 * s, n = Math.ceil(R / h) + 1;
    for (let j = -n; j <= n; j++) {
      let x = -R - w + (j & 1 ? w / 2 : 0);
      while (x < R + w) {
        const l = w * (0.62 + zuf() * 0.3), pts = [];
        for (let t = 0; t <= 8; t++) pts.push([x + (l * t) / 8, j * h + Math.sin((t / 8) * Math.PI) * 1.15 * s]);
        cs.push(...strich(pts, 0.75));
        x += w * 1.12;
      }
    }
    return linien(cs);
  }
  // Wiese und Erde: einzelne Zeichen locker verteilt
  const cs = [], orte = [];
  const platz = (x, y, r) => Math.hypot(x, y) < R - r - 0.4 && orte.every((o) => Math.hypot(o[0] - x, o[1] - y) > r + o[2]) && G.inter2(G.circle2(r * 0.8, 12, x, y), frei).isEmpty();
  for (let v = 0; v < 260 && orte.length < 34 * s; v++) {
    const a = zuf() * 2 * Math.PI, d = Math.sqrt(zuf()) * R, x = d * Math.cos(a), y = d * Math.sin(a), r = 2.1 * s;
    if (!platz(x, y, r)) continue;
    orte.push([x, y, r]);
    if (art === 'wiese') {
      const h = (1.7 + zuf() * 0.7) * s, k = (zuf() - 0.5) * 0.5;
      cs.push(...strich([[x - 1.25 * s, y + h * 0.62], [x - 0.35 * s, y - h * 0.5]], 0.72), ...strich([[x + k, y + h], [x, y - h * 0.5]], 0.72), ...strich([[x + 1.25 * s, y + h * 0.62], [x + 0.35 * s, y - h * 0.5]], 0.72));
    } else {
      const pts = [[x, y]]; let w = zuf() * 6.28;
      for (let i = 0; i < 3; i++) { w += (zuf() - 0.5) * 1.7; const q = pts[pts.length - 1]; pts.push([q[0] + Math.cos(w) * 1.6 * s, q[1] + Math.sin(w) * 1.6 * s]); }
      cs.push(...strich(pts, 0.75));
      if (zuf() < 0.5) cs.push(...strich([pts[1], [pts[1][0] + Math.cos(w + 1.5) * 1.5 * s, pts[1][1] + Math.sin(w + 1.5) * 1.5 * s]], 0.75));
    }
  }
  return cs.length ? linien(cs) : feld;
}

/** Längster Steg, der bei dieser Base noch genug Wand übrig lässt. */
export function maxSteg(form, D, T) {
  const r = D / 2 - 1.2, b = T / 2 + DRUCK.spiel;
  if (form === 'eckig') return 2 * (r - 2.2);
  if (form === 'sechseck') return 2 * (r / 0.93 - b / Math.sqrt(3) - 2.6);
  return 2 * (Math.sqrt(Math.max(0, r * r - b * b)) - 2.2);
}

/**
 * Base bauen. o: { form, D, T, steg, boden, rand, text, unten: { hersteller, charge }, saat }.
 * Ergebnis: { koerper, boden, rand, huegel (Manifold), hoehe, hinweise, schlitz } – Farben ordnet model.js zu.
 */
export function baueBase(o) {
  const { form, D, T } = o, H = T, E = DRUCK.farbtiefe, R = D / 2, Rt = R - 1.2, zuf = rng(o.saat || 1);
  const hinweise = [], zE = H - E, zH = H + DRUCK.huegel;
  // Außenform: nach oben 1,2 mm schmaler (schräge Kante, kein Überhang), unten eine kleine Fase gegen den Elefantenfuß
  const aussen = G.track(vieleck(form, R).extrude(G.zUnits(H), 0, 0, [Rt / R, Rt / R]));
  const oben = vieleck(form, Rt);
  // Steckschlitz mit zwei Klemmrippen hinten, oben als Einführhilfe etwas weiter
  const L = o.steg + 2 * DRUCK.spiel, B = T + 2 * DRUCK.spiel;
  const loch = G.rect2(L, B), rippen = G.union2([-1, 1].map((s) => G.rect2(1, DRUCK.rippe + 0.4, s * L * 0.28, B / 2 - DRUCK.rippe / 2 + 0.2)));
  const lochRippe = G.diff2(loch, rippen);
  const schlitz = G.union3([G.slab(lochRippe, DRUCK.boden, zH - 0.6), G.slab(loch, zH - 0.6, zH - 0.2), G.slab(G.offset2(loch, 0.2, 'Miter'), zH - 0.2, zH + 0.2)]);
  // Fels um den Schlitz: unregelmäßiger Umriss, je Schicht 0,2 mm schmaler
  const fels = [G.offset2(G.rect2(L, B), 1.9, 'Round', 24)];
  for (let i = 0; i < 7; i++) { const x = (i / 6 - 0.5) * (L + 1.6), v = zuf() < 0.5 ? -1 : 1; fels.push(G.circle2(1.2 + zuf() * 1.1, 20, x, v * (B / 2 + 1.1))); }
  const felsU = G.inter2(G.simplify2(G.union2(fels), 0.03), G.offset2(oben, -0.8, 'Round', 32));
  const n = Math.round(DRUCK.huegel / 0.2), stufen = [];
  for (let i = 0; i < n; i++) stufen.push([H + i * 0.2, H + (i + 1) * 0.2, G.offset2(felsU, -i * 0.17, 'Round', 16)]);
  const huegel = G.diff3(G.stack3(stufen), schlitz);
  // Schrift vorn auf einem dunklen Band
  let schrift = null, band = G.empty2();
  const txt = (o.text || '').trim();
  if (txt) {
    const platzR = form === 'rund' ? Rt : Rt * 0.97;
    for (let cap = D >= 60 ? 4.4 : D >= 40 ? 3.4 : 2.9; cap >= 2.15; cap -= 0.15) {
      const rm = platzR - (o.rand ? 1.9 : 0.9) - cap / 2;
      const t = form === 'rund' ? textArc(txt, 'fira-xb', cap, rm, -90, true, 0.12) : textStraight(txt, 'fira-xb', cap, 0, -rm, 0.12);
      // rund: nur so weit herum, dass die Buchstaben vor dem Fels bleiben
      const ri = rm - cap / 2, w = Math.acos(Math.min(1, (B / 2 + 2.1) / ri)) * (180 / Math.PI);
      const passt = form === 'rund' ? t.angle / 2 < w : ri > B / 2 + 2.1 && t.width < (form === 'sechseck' ? Rt * 1.05 : Rt * 1.75);
      if (!passt) continue;
      if (t.missing && t.missing.length) hinweise.push(`Diese Zeichen gibt es in der Schrift nicht: ${t.missing.join(' ')}`);
      schrift = G.opened(t.cs, 0.4, 10);
      if (form === 'rund') {
        const w = ((t.angle / 2 + 7) * Math.PI) / 180, p = [[0, 0]];
        for (let i = 0; i <= 40; i++) { const a = -Math.PI / 2 - w + (2 * w * i) / 40; p.push([(R + 2) * Math.cos(a), (R + 2) * Math.sin(a)]); }
        band = G.diff2(G.inter2(G.poly2([p]), oben), G.circle2(rm - cap / 2 - 0.7, 96));
      } else band = G.inter2(G.rect2(t.width + 3, cap + 1.6, 0, -rm), oben);
      break;
    }
    if (!schrift) hinweise.push(`„${txt}“ ist für eine ${D}-mm-Base zu lang und entfällt – kürzer schreiben oder eine größere Base wählen.`);
  }
  // Farbflächen der Oberseite
  const innen = G.offset2(oben, o.rand ? -1.3 : -0.7, 'Round', 48);
  let feld = o.rand ? G.offset2(innen, -0.7, 'Round', 48) : innen;
  if (schrift) feld = G.diff2(feld, band);
  const frei = G.union2([G.offset2(felsU, 0.6, 'Round', 12), band]);
  let muster = boden(o.boden, feld, Rt, frei, zuf);
  muster = G.clean2(G.opened(muster, 0.5, 8), 0.6);
  const bodenK = G.diff3(G.slab(muster, zE, H), schlitz);
  // Randring bis an die schräge Außenkante; aus dem Körper wird derselbe Bereich großzügig weggeschnitten (keine Haut stehen lassen)
  const ringF = G.diff2(G.offset2(oben, 6), innen);
  let randK = o.rand ? G.inter3(aussen, G.slab(ringF, zE, H)) : G.empty3();
  const weg = o.rand ? [G.slab(ringF, zE, H + 1)] : [];
  if (schrift) randK = G.union3([randK, G.slab(schrift, zE, H)]);
  // Unterseite: Hersteller im Bogen, Charge in der Mitte – gespiegelt, damit man sie von unten lesen kann
  let gravur = G.empty2();
  const u = o.unten || {};
  if (u.hersteller || u.charge) {
    const teile = [], rU = form === 'rund' ? R : R * 0.94;
    let innenR = rU - 1;
    if (u.hersteller) for (let cap = D >= 50 ? 3.2 : 2.5; cap >= 1.9; cap -= 0.1) {
      const rm = rU - 1.1 - cap / 2, t = textArc(u.hersteller, 'fira-xb', cap, rm, 90, false, 0.16);
      if (t.angle > 330) continue;
      teile.push(t.cs); innenR = rm - cap / 2 - 0.8; break;
    }
    if (u.charge) {
      const zeilen = u.charge.length > 9 ? u.charge.split('-') : [u.charge];
      for (let cap = 3; cap >= 1.9; cap -= 0.1) {
        const ts = zeilen.map((z, i) => textStraight(z, 'fira-xb', cap, 0, ((zeilen.length - 1) / 2 - i) * (cap + 1.2), 0.16));
        if (ts.some((t, i) => Math.hypot(t.width / 2, Math.abs((zeilen.length - 1) / 2 - i) * (cap + 1.2) + cap / 2) > innenR)) continue;
        teile.push(...ts.map((t) => t.cs)); break;
      }
    }
    if (teile.length) gravur = G.mirrorX2(G.union2(teile));
  }
  const fase = G.diff2(vieleck(form, R + 2), vieleck(form, R - 0.3));
  const koerper = G.diff3(aussen, G.union3([schlitz, bodenK, randK, ...weg, G.slab(gravur, 0, DRUCK.gravur), G.slab(fase, 0, 0.2)]));
  return { koerper, boden: bodenK, rand: randK, huegel, hoehe: H, oben: zH, tiefe: zH - DRUCK.boden, hinweise, schrift: !!schrift, rippen: G.slab(rippen, 0, zH) };
}
