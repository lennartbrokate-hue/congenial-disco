// thema_taverne.js – Fachwerk-Taverne: warm beleuchtete Fenster, Wirtshausschild, Ziegeldach mit Schornstein, Vorplatz aus Dielen.
import * as G from '../lib/geo.js';
import { T, E, SPIEL, Teil, male, rechteck, vieleck, flaecheVon, vers } from './bau.js';
import { strich, bretter, bogenForm, keilsteine, form, eck, lage, zus, abb } from './muster.js';
import { stempel, bodenfarbe, schlitz, SCHLITZ_TIEF } from './koerper3d.js';
import { schrift, schriftHoehe } from './behaelter.js';

const balken = (...p) => ({ f: eck(...p), r: 'braun' });
const quer = (x0, x1, y, h = 6) => balken([x0, y], [x1, y], [x1, y + h], [x0, y + h]);
const pfosten = (x, y0, y1, b = 6) => balken([x - b / 2, y0], [x + b / 2, y0], [x + b / 2, y1], [x - b / 2, y1]);
const strebe = (x0, y0, x1, y1, b = 5.4) => ({ f: strich([[x0, y0], [x1, y1]], b), r: 'braun' });
/** Fenster mit Rautengitter und Läden. */
function fenster(x, y, b, h, laden = 5.4) {
  const g = [], hb = b / 2, schritt = 7.4;
  for (let c = -h - b; c < h + b; c += schritt) g.push(strich([[x - hb - 1, y + c], [x + hb + 1, y + c + b + 2]], 1.4), strich([[x - hb - 1, y + c + b + 2], [x + hb + 1, y + c]], 1.4));
  const L = [{ f: eck([x - hb, y], [x + hb, y], [x + hb, y + h], [x - hb, y + h]), r: 'gelb', b: [{ f: zus(...g), r: 'linie' }] }];
  if (laden) for (const s of [-1, 1]) { const u = x + s * (hb + 0.2), v = u + s * laden; L.push({ f: eck([u, y - 1], [v, y - 1], [v, y + h + 1], [u, y + h + 1]), r: 'braun' }); }
  return L;
}
const putz = (B) => ({ f: eck([-B, 0], [B, 0], [B, 160], [-B, 160]), r: 'beige' });

export const taverne = {
  titel: 'Würfelturm „Taverne“', saat: 7, kontur: 1.4, keil: 'braun',
  vorn(zuf, o = {}) {
    const tor = bogenForm(27, 38, 53, 0, -1), cap = o.text ? schriftHoehe(o.text, 6.4, 58) : 0;
    const schild = eck([42, 58], [62, 58], [62, 80], [42, 80]), arm = eck([36, 86], [64, 86], [64, 90.4], [44, 90.4], [36, 98]), kette = zus(eck([45.6, 79], [48.6, 79], [48.6, 87], [45.6, 87]), eck([55.4, 79], [58.4, 79], [58.4, 87], [55.4, 87]));
    return {
      tor, umriss: [schild, arm, kette].map((f) => G.offset2(flaecheVon(f), 0.7, 'Miter')),
      hinweise: o.text && !cap ? ['Der Name ist zu lang für das Schild der Taverne – kürzer passt er.'] : [],
      teile: [putz(37), strebe(-31, 108, -13, 154), strebe(31, 108, 13, 154), pfosten(-34, 0, 160), pfosten(34, 0, 160),
        { f: lage(form([[-34.4, -2], [-34.4, 40.6], [-24.2, 54.4], [0, 62.4], [24.2, 54.4], [34.4, 40.6], [34.4, -2]])), r: 'linie', l: 0 },
        { f: lage(keilsteine(27, 38, 53, 5.2, { luft: 0.8, n: 11, unten: 0.4 }), 0, -1), r: 'braun', l: 0 },
        pfosten(0, 68, 106, 5.4), ...fenster(-17, 76, 13, 23.4), ...fenster(17, 76, 13, 23.4),
        ...fenster(0, 116, 15, 25, 0), pfosten(-11, 110, 152, 4.8), pfosten(11, 110, 152, 4.8),
        quer(-37, 37, 64), quer(-37, 37, 104), quer(-37, 37, 151, 9),
        ...(cap ? [{ f: eck([-32, 101.6], [32, 101.6], [32, 113.4], [-32, 113.4]), r: 'gelb', b: [{ f: schrift(o.text, cap, 0, 107.5, 0.4), r: 'linie' }] }] : []), // Namensschild über dem Balken
        { f: arm, r: 'braun' }, { f: schild, r: 'braun', b: [
          { f: eck([53, 62.8], [58.4, 62.8], [59.7, 64.1], [59.7, 70.7], [58.4, 72], [53, 72]), r: 'linie' }, { f: strich([[53.4, 64.8], [57.8, 64.8], [57.8, 70], [53.4, 70]], 1.8), r: 'gelb' },
          { f: eck([45, 61.6], [53.4, 61.6], [53.8, 73], [44.6, 73]), r: 'gelb', l: 0.8 }, { f: eck([43.8, 72.4], [46, 77], [49.4, 75.4], [52.8, 77.2], [55, 72.4]), r: 'beige', l: 0.8 }] },
      ],
    };
  },
  hinten() {
    return { teile: [putz(37), strebe(-32, 2, -13, 66), strebe(32, 2, 13, 66), strebe(-32, 108, -15, 68), strebe(32, 108, 15, 68), pfosten(-34, 0, 160), pfosten(34, 0, 160), pfosten(-11, 0, 66, 4.8), pfosten(11, 0, 66, 4.8), ...fenster(0, 24, 15, 25, 0),
      ...fenster(0, 76, 19, 23.4, 6), ...fenster(-17, 118, 12, 24), ...fenster(17, 118, 12, 24), pfosten(0, 110, 152, 5.4), quer(-37, 37, 0), quer(-37, 37, 64), quer(-37, 37, 104), quer(-37, 37, 151, 9)] };
  },
  seite(zuf, rechts) {
    const s = rechts ? 1 : -1;
    return { teile: [putz(30), strebe(-27 * s, 66, -8 * s, 108), strebe(27 * s, 108, 8 * s, 66), pfosten(-27.4, 0, 160), pfosten(27.4, 0, 160), ...fenster(0, 22, 20, 28, 5.6), pfosten(0, 68, 106, 5.2), ...fenster(0, 118, 18, 24, 6), quer(-30, 30, 0), quer(-30, 30, 64), quer(-30, 30, 104), quer(-30, 30, 151, 9)] };
  },
  hof({ loecher, M, zuf }) {
    const H = M.boden, P = [[43, 69], [-43, 69], [-43, -2], [-54, -12], [-54, -88], [54, -88], [54, -12], [43, -2]].reverse(), p = new Teil('Vorplatz'), sil = G.poly2([P]);
    const platz = G.poly2([[[-41, -3.4], [-60, -8], [-60, -96], [60, -96], [60, -8], [41, -3.4]]]), stand = G.union2(loecher.map((l) => schlitz(l))), dick = 3.6;
    const ring = G.inter2(G.diff2(sil, G.offset2(sil, -dick, 'Miter')), platz);
    const F = male([{ f: bretter([-60, -96, 60, 74], zuf, { breit: 11, fuge: 1.5, stoss: 52 }), r: 'braun', l: 0 }], G.diff2(sil, G.offset2(G.union2([stand, ring]), 1.3, 'Miter')), 1.5, 6);
    F.set('braun', G.union2([F.get('braun'), ring]));
    bodenfarbe(p, sil, H, F, 'schwarz', G.union3([G.slab(stand, H - SCHLITZ_TIEF, H), G.slab(stempel(0, 34, 5.2), 0, 0.4)]));
    // Bretterzaun mit Pfosten an den Ecken
    const hoch = 14, wand = [G.slab(ring, H, H + hoch)], nuten = [], n = P.length, pf = [];
    for (let i = 0; i < n; i++) {
      const a = P[i], b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], N = [d[1], -d[0]];
      if (Math.max(a[1], b[1]) > 0) continue;
      const k = Math.max(1, Math.round(L / 7.6));
      for (let j = 1; j < k; j++) { const c = [a[0] + (d[0] * L * j) / k, a[1] + (d[1] * L * j) / k]; for (const q of [0, dick]) nuten.push([[c[0] - d[0] * 0.55 + N[0] * (0.7 - q), c[1] - d[1] * 0.55 + N[1] * (0.7 - q)], [c[0] + d[0] * 0.55 + N[0] * (0.7 - q), c[1] + d[1] * 0.55 + N[1] * (0.7 - q)], [c[0] + d[0] * 0.55 - N[0] * (0.7 + q), c[1] + d[1] * 0.55 - N[1] * (0.7 + q)], [c[0] - d[0] * 0.55 - N[0] * (0.7 + q), c[1] - d[1] * 0.55 - N[1] * (0.7 + q)]]); }
    }
    for (const [x, y] of [[-51.2, -13.4], [51.2, -13.4], [-51.2, -85.2], [51.2, -85.2], [0, -85.2]]) pf.push(G.rect2(8, 8, x, y));
    const pfo = G.inter2(G.union2(pf), G.offset2(sil, 1.2, 'Miter'));
    let zaun = G.union3([...wand, G.slab(G.inter2(pfo, sil), H, H + hoch + 4)]);
    zaun = G.diff3(zaun, G.slab(G.diff2(G.poly2(nuten.map((c) => { let A = 0; for (let i = 0; i < 4; i++) { const q = c[(i + 1) % 4]; A += c[i][0] * q[1] - q[0] * c[i][1]; } return A < 0 ? c.reverse() : c; }), 'NonZero'), pfo), H + 1, H + hoch));
    p.dazu('braun', zaun, [H, H + hoch + 4]);
    p.dazu('schwarz', G.slab(G.inter2(pfo, sil), H + hoch + 4, H + hoch + 4.6), [H + hoch + 4, H + hoch + 4.6]);
    p.bei(vers(0, 0, -H));
    return p;
  },
  krone({ loecher, zuf }) {
    // Walmdach mit Rauchloch: jede Ziegelreihe steht unten 1 mm vor (45° angeschrägt), Stoßfugen versetzt
    const p = new Teil('Dach'), RT = 3, A = [47.4, 43.4], I = [28, 28], hoch = 22, mitte = 30, reihen = 6, rh = Math.round((hoch / reihen) * 5) / 5;
    const R = (a, b) => G.rect2(2 * a, 2 * b, 0, mitte), loch = R(26.6, 26.6), stand = G.union2(loecher.map((l) => schlitz(l))), S = [], fugen = [];
    p.dazu('schwarz', G.diff3(G.slab(G.diff2(R(A[0] + 0.4, A[1] + 0.4), loch), 0, 1), G.slab(stand, 0, 2.4)), [0, 1]);
    S.push([1, RT, G.diff2(R(A[0] + 0.4, A[1] + 0.4), loch)]);
    const n = Math.round((reihen * rh) / 0.2);
    for (let i = 0; i < n; i++) {
      const z = i * 0.2, r = Math.floor(z / rh + 1e-9), u = z - r * rh, t = z / (reihen * rh), vor = u < 0.8 ? (r ? (u / 0.2) * 0.25 : 1) : 1 - (u - 0.8) / (rh - 0.8);
      const a = A[0] + (I[0] + 1.4 - A[0]) * t + vor * 0.9 - 0.9, b = A[1] + (I[1] + 1.4 - A[1]) * t + vor * 0.9 - 0.9;
      S.push([RT + z, RT + z + 0.2, G.diff2(R(a, b), loch)]);
    }
    for (let r = 0; r < reihen; r++) for (let k = -8; k <= 8; k++) {
      const x = (k + (r % 2) / 2) * 9, f = [];
      if (Math.abs(x) < A[0] - 4) f.push(G.rect2(1, 200, x, mitte)); if (Math.abs(x) < A[1] - 4) f.push(G.rect2(200, 1, 0, mitte + x));
      if (!f.length) continue;
      for (let i = 0; i < Math.round(rh / 0.2); i++) { const z = r * rh + i * 0.2, t = z / (reihen * rh), a = A[0] + (I[0] + 1.4 - A[0]) * t - 0.9, b = A[1] + (I[1] + 1.4 - A[1]) * t - 0.9; fugen.push([RT + z, RT + z + 0.2, G.diff2(G.union2(f), R(a - 0.2, b - 0.2))]); }
    }
    let dach = G.stack3(S);
    dach = G.diff3(dach, G.union3([G.slab(stand, 0, 2.4), G.union3(fugen.map(([a, b, c]) => G.slab(c, a, b)))]));
    // Schornstein
    const st = G.rect2(13, 13, 33.5, 52), kopf = G.rect2(15, 15, 33.5, 52), zS = RT + 27, kern = G.rect2(6, 6, 33.5, 52);
    const schorn = G.union3([G.slab(st, RT, zS - 3), G.slab(G.offset2(st, 0.4, 'Miter'), zS - 3.4, zS - 3), G.slab(G.offset2(st, 0.8, 'Miter'), zS - 3, zS - 2.8), G.slab(kopf, zS - 2.8, zS)]);
    p.dazu('rotbasic', G.union3([dach, G.diff3(schorn, G.slab(kern, zS - 5, zS))]), [1, zS]);
    return p;
  },
};
