// base.js – die Base: runde (oder eckige) Platte mit Steckschlitz, Bodenmuster, farbigem Rand, Schrift
// auf der Oberseite und Hersteller samt Charge auf der Unterseite.
//
// Koordinaten: X nach rechts, Y nach hinten (die Figur schaut nach -Y), Z nach oben. Die Base ist genau so
// hoch wie die Figur dick ist. Ihre Farben liegen damit in denselben Schichten wie die Rückseite der Figur –
// eine Base kostet keinen einzigen zusätzlichen Farbwechsel.
import * as G from './lib/geo.js';
import { textStraight, textArc } from './lib/text.js';
import { DRUCK, baseBreite, baseName } from './params.js';

// Mindestmaße wie bei den Figuren (umriss.js): Farbflächen ab 1,0 mm Breite und 3 mm², Fugen, Halme und Risse zwei volle Bahnen breit
const MIN = 1, FLECK = 3, FUGE = 1.05;

/** Zufallszahlen aus einer Startzahl (immer gleiches Muster je Figur). */
export function rng(a) {
  a = (a * 2654435761) >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const ellipse = (a, b) => G.poly2([Array.from({ length: 120 }, (_, i) => [a * Math.cos((i * Math.PI) / 60), b * Math.sin((i * Math.PI) / 60)])]);
/** Grundform mit Radius r; länglich: Ellipse, q = Tiefe zu Länge, d = Abstand zur Außenkante. */
const vieleck = (form, r, q = 1, d = 0) => {
  if (form === 'oval') return ellipse(r - d, r * q - d);
  r -= d;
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
function boden(art, feld, R, frei, zuf, q = 1) {
  const s = Math.max(1, Math.min(1.7, R / 15));
  const linien = (cs) => G.diff2(feld, G.poly2(cs, 'NonZero'));
  if (art === 'glatt') return feld;
  if (art === 'stein') return G.inter2(pflaster(R, 6.6 * s, FUGE, zuf), feld);
  if (art === 'lava') return G.diff2(feld, G.offset2(pflaster(R, 7.4 * s, 1.35 * s, zuf), 0.01));
  if (art === 'holz') {
    const b = 5 * s, cs = [], n = Math.ceil(R / b) + 1;
    for (let i = -n; i <= n; i++) {
      const y = i * b + b * 0.5;
      cs.push(...strich([[-R - 2, y], [R + 2, y]], FUGE));
      for (let x = -R + zuf() * 14 * s; x < R; x += (13 + zuf() * 9) * s) cs.push(...strich([[x, y], [x, y + b]], FUGE));
    }
    return linien(cs);
  }
  if (art === 'wasser') {
    const cs = [], h = 4.4 * s, w = 8.4 * s, n = Math.ceil(R / h) + 1;
    for (let j = -n; j <= n; j++) {
      let x = -R - w + (j & 1 ? w / 2 : 0);
      while (x < R + w) {
        const l = w * (0.6 + zuf() * 0.24), pts = [];
        for (let t = 0; t <= 8; t++) pts.push([x + (l * t) / 8, j * h + Math.sin((t / 8) * Math.PI) * 1.4 * s]);
        cs.push(...strich(pts, FUGE));
        x += w * 1.14;
      }
    }
    return linien(cs);
  }
  // Wiese und Erde: einzelne Zeichen locker verteilt
  const cs = [], orte = [];
  const platz = (x, y, r) => Math.hypot(x / (R - r - 0.6), y / (R * q - r - 0.6)) < 1 && orte.every((o) => Math.hypot(o[0] - x, o[1] - y) > r + o[2]) && G.inter2(G.circle2(r * 0.8, 12, x, y), frei).isEmpty();
  for (let v = 0; v < 500 && orte.length < 26 * s * (q < 1 ? 0.5 + q * 0.5 : 1); v++) {
    const a = zuf() * 2 * Math.PI, d = Math.sqrt(zuf()) * R, x = d * Math.cos(a), y = d * Math.sin(a) * q, r = (art === 'wiese' ? 1.75 : 2.1) * s;
    if (!platz(x, y, r)) continue;
    orte.push([x, y, r]);
    if (art === 'wiese') { // Büschel aus zwei Halmen
      const h = (2.4 + zuf() * 0.8) * s, k = zuf() < 0.5 ? -1 : 1;
      cs.push(...strich([[x - 1.5 * s * k, y + h * 0.62], [x - 0.2 * s * k, y - h * 0.5]], FUGE), ...strich([[x + 1 * s * k, y + h], [x + 0.2 * s * k, y - h * 0.5]], FUGE));
    } else { // Risse
      const pts = [[x, y]]; let w = zuf() * 6.28;
      for (let i = 0; i < 3; i++) { w += (zuf() - 0.5) * 1.7; const q = pts[pts.length - 1]; pts.push([q[0] + Math.cos(w) * 2 * s, q[1] + Math.sin(w) * 2 * s]); }
      cs.push(...strich(pts, FUGE));
    }
  }
  return cs.length ? linien(cs) : feld;
}

/**
 * Base bauen. o: { form, D, T, steg, boden, rand, text, unten: { hersteller, charge }, saat }.
 * Ergebnis: { koerper, boden, rand, huegel (Manifold), hoehe, hinweise, schlitz } – Farben ordnet model.js zu.
 */
export function baueBase(o) {
  const { form, D, T } = o, H = T, E = DRUCK.farbtiefe, R = D / 2, Rt = R - 1.2, zuf = rng(o.saat || 1), oval = form === 'oval', q = oval ? baseBreite(form, D) / D : 1, Rb = R * q - 1.2; // Rb: halbe Tiefe der Oberseite
  const hinweise = [], zE = H - E, zH = H + DRUCK.huegel;
  // Außenform: nach oben 1,2 mm schmaler (schräge Kante, kein Überhang), unten eine kleine Fase gegen den Elefantenfuß
  const aussen = G.track(vieleck(form, R, q).extrude(G.zUnits(H), 0, 0, [Rt / R, oval ? Rb / (R * q) : Rt / R]));
  const oben = oval ? vieleck(form, R, q, 1.2) : vieleck(form, Rt);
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
    // Erst mit weitem Abstand zwischen den Buchstaben versuchen (0,8 mm Lücke), für längere Namen enger setzen.
    // Ab 4,6 mm Höhe sind die Striche 1,0 mm breit; unter 3,4 mm würden sie schmaler als 0,8 mm.
    const satz = [], gross = D >= 60 ? 6 : D >= 40 ? 5.2 : D >= 32 ? 4.6 : 3.8; for (const luft of [0.62, 0.42, 0.22]) for (let cap = gross; cap >= 3.39; cap -= 0.2) satz.push([cap, luft]);
    for (const [cap, luft] of satz) {
      const rm = oval ? B / 2 + 2.3 + cap / 2 : platzR - (o.rand ? 1.9 : 0.9) - cap / 2; // länglich: gleich vor dem Fels, dort ist am meisten Platz
      const t = form === 'rund' ? textArc(txt, 'fira-xb', cap, rm, -90, true, luft) : textStraight(txt, 'fira-xb', cap, 0, -rm, luft);
      // rund: nur so weit herum, dass die Buchstaben vor dem Fels bleiben
      const ri = rm - cap / 2, w = Math.acos(Math.min(1, (B / 2 + 2.1) / ri)) * (180 / Math.PI);
      const passt = oval ? rm + cap / 2 < Rb - (o.rand ? 1.9 : 0.9) && t.width / 2 + 1.5 < (Rt - (o.rand ? 1.9 : 0.9)) * Math.sqrt(1 - ((rm + cap / 2) / (Rb - (o.rand ? 1.9 : 0.9))) ** 2) : form === 'rund' ? t.angle / 2 < w : ri > B / 2 + 2.1 && t.width < (form === 'sechseck' ? Rt * 1.05 : Rt * 1.75);
      if (!passt) continue;
      if (t.missing && t.missing.length) hinweise.push(`Diese Zeichen gibt es in der Schrift nicht: ${t.missing.join(' ')}`);
      schrift = G.opened(G.offset2(t.cs, cap < 5 ? 0.08 : 0.04, 'Round', 10), 0.5, 10);
      if (form === 'rund') {
        const w = ((t.angle / 2 + 7) * Math.PI) / 180, p = [[0, 0]];
        for (let i = 0; i <= 40; i++) { const a = -Math.PI / 2 - w + (2 * w * i) / 40; p.push([(R + 2) * Math.cos(a), (R + 2) * Math.sin(a)]); }
        band = G.diff2(G.inter2(G.poly2([p]), oben), G.circle2(rm - cap / 2 - 0.7, 96));
      } else band = G.inter2(G.rect2(t.width + 3, cap + 1.6, 0, -rm), oben);
      break;
    }
    if (!schrift) hinweise.push(`„${txt}“ ist für eine Base mit ${baseName(form, D)} zu lang und entfällt – kürzer schreiben oder eine größere Base wählen.`);
  }
  // Farbflächen der Oberseite
  const innen = G.offset2(oben, o.rand ? -1.4 : -FUGE, 'Round', 48);
  let feld = o.rand ? G.offset2(innen, -FUGE, 'Round', 48) : innen;
  if (schrift) feld = G.diff2(feld, band);
  const frei = G.union2([G.offset2(felsU, FUGE, 'Round', 12), band]);
  let muster = boden(o.boden, feld, Rt, frei, zuf, oval ? Rb / Rt : 1);
  muster = G.clean2(G.opened(muster, MIN, 10), FLECK);
  const bodenK = G.diff3(G.slab(muster, zE, H), schlitz);
  // Randring bis an die schräge Außenkante; aus dem Körper wird derselbe Bereich großzügig weggeschnitten (keine Haut stehen lassen)
  const ringF = G.diff2(G.offset2(oben, 6), innen);
  let randK = o.rand ? G.inter3(aussen, G.slab(ringF, zE, H)) : G.empty3();
  const weg = o.rand ? [G.slab(ringF, zE, H + 1)] : [];
  if (schrift) randK = G.union3([randK, G.slab(schrift, zE, H)]);
  // Unterseite: Hersteller im Bogen, Charge in der Mitte – gespiegelt, damit man sie von unten lesen kann
  let gravur = G.empty2();
  const u = o.unten || {};
  if (oval && (u.hersteller || u.charge)) { // länglich: gerade Zeilen, Hersteller an Leerzeichen umbrochen
    const zeilen = [...(u.hersteller || '').split(/\s+/).reduce((L, w) => { const l = L[L.length - 1]; if (l && (l + ' ' + w).length <= D / 3.4) L[L.length - 1] = l + ' ' + w; else if (w) L.push(w); return L; }, []), u.charge].filter(Boolean), n = zeilen.length;
    for (let cap = 4.2; cap >= 2.4; cap -= 0.1) {
      const ts = zeilen.map((z, i) => ({ y: ((n - 1) / 2 - i) * cap * 1.5, ...textStraight(z, 'fira-xb', cap, 0, ((n - 1) / 2 - i) * cap * 1.5, 0.2) }));
      if (ts.some((t) => ((t.width / 2) / (R - 1.6)) ** 2 + ((Math.abs(t.y) + cap / 2) / (R * q - 1.6)) ** 2 > 1)) continue;
      gravur = G.mirrorX2(G.union2(ts.map((t) => t.cs))); break;
    }
  } else if (u.hersteller || u.charge) {
    const teile = [], rU = form === 'rund' ? R : R * 0.94;
    let innenR = rU - 1;
    if (u.hersteller) for (let cap = D >= 50 ? 4 : 3.4; cap >= 2.4; cap -= 0.1) {
      const rm = rU - 1.1 - cap / 2, t = textArc(u.hersteller, 'fira-xb', cap, rm, 90, false, 0.2);
      if (t.angle > 330) continue;
      teile.push(t.cs); innenR = rm - cap / 2 - 0.8; break;
    }
    if (u.charge) {
      const zeilen = u.charge.length > 9 ? u.charge.split('-') : [u.charge];
      for (let cap = 3.6; cap >= 2.4; cap -= 0.1) {
        const ts = zeilen.map((z, i) => textStraight(z, 'fira-xb', cap, 0, ((zeilen.length - 1) / 2 - i) * (cap + 1.2), 0.2));
        if (ts.some((t, i) => Math.hypot(t.width / 2, Math.abs((zeilen.length - 1) / 2 - i) * (cap + 1.2) + cap / 2) > innenR)) continue;
        teile.push(...ts.map((t) => t.cs)); break;
      }
    }
    if (teile.length) gravur = G.mirrorX2(G.union2(teile));
  }
  const fase = oval ? G.diff2(vieleck(form, R, q, -2), vieleck(form, R, q, 0.3)) : G.diff2(vieleck(form, R + 2), vieleck(form, R - 0.3));
  const koerper = G.diff3(aussen, G.union3([schlitz, bodenK, randK, ...weg, G.slab(gravur, 0, DRUCK.gravur), G.slab(fase, 0, 0.2)]));
  return { koerper, boden: bodenK, rand: randK, huegel, hoehe: H, oben: zH, tiefe: zH - DRUCK.boden, hinweise, schrift: !!schrift, rippen: G.slab(rippen, 0, zH) };
}
