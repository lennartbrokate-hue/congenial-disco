// beiwerk.js – alles, was die Figur trägt: Umhang, Köcher, Rucksack, Flügel, Schwanz, Waffen, Schilde, Gegenstände.
// Waffen liegen in beiden Ansichten über den Ohren (z 48 bzw. zb 28 gegen 26) – sie rutschen nie dahinter.
import { eck, rund, zus, band, lage, kasten, kasten4, abb, spiegel } from './formen.js';
import { WAFFEN, NEBEN, schildForm } from './waffen.js';
import { emblem } from './embleme.js';

export const RUECKEN = { nichts: 'Nichts', umhang: 'Umhang', koecher: 'Köcher', rucksack: 'Rucksack', federn: 'Federflügel', haut: 'Drachenflügel' };

const D = (f, r, o = {}) => ({ f, r, ...o });
const linie = (pts, b = 2.9) => D(band(pts, b, { gerade: true, stumpf: true }), 'linie', { s: b });
const paar = (f) => zus(f, spiegel(f));

/** Rücken und Schwanz. */
export function ruecken(sp, K, G, U) {
  const P = [], { X, Y } = U, id = sp.ruecken, T = (z, zb, f, r, o = {}) => P.push({ z, zb, f, r, ...o });
  const w = Math.max(K.x[3], (K.sX + 5 * K.arm) / 22.4), C = (f) => abb(f, ([x, y]) => [x * (y > 60 ? w : w * 0.5 + Math.max(K.x[0], w * 0.86) * 0.5), Y(y)]), c = (pts) => pts.map(([x, y]) => [x * w, Y(y)]);
  if (id === 'umhang') {
    // vorn: Innenseite dunkel, rechts wehen zwei farbige Falten heraus
    const f = C(rund([-12, 78, 1], [12, 79, 1], [21, 69], [25.6, 55], [30.6, 40], [38, 23], [46.6, 9], [50, 3.4, 1], [40, 6.4], [34, 1.8, 1], [26, 5.6], [18, 1.2, 1], [9, 3.4], [0, 1.2, 1], [-9, 4], [-17, 1.2, 1], [-24.6, 3.4, 1], [-21.6, 22], [-19.6, 44], [-19.6, 66]));
    T(-10, 60, f, 'linie', { rb: 'akzent', h: [linie(c([[-9, 2], [-7.6, 30]])), linie(c([[11, 0], [6.6, 36]])), linie(c([[27, 3], [15, 40]])), ...(() => { const q = Math.max(0.94, w * 0.9), e = emblem(sp.emblem, 0, 0, 15 * q, 13.6 * q); return e ? [D(lage(e, 0, (Y(57) * 0.6 + Y(46) * 0.4)), 'zeichen')] : []; })()] });
    T(-9, 59, C(rund([25.6, 57, 1], [30.6, 42], [38.4, 24], [48, 8.6], [48.4, 4.6, 1], [40.4, 7.2], [35, 3.4, 1], [31, 20], [27, 38])), 'akzent');
    T(-9, 59, C(rund([24, 34, 1], [28.4, 20], [31, 5, 1], [26, 6.8], [20.4, 3.4, 1], [22, 18])), 'akzent');
    T(21, 61, C(eck([-11, 80.6], [11, 80.6], [15.6, 75.4], [6, 71], [0, 74], [-6, 71], [-15.6, 75.4])), 'akzent', { nur: 'h' });
  } else if (id === 'koecher') {
    const q = Math.min(1.5, Math.max(0.8, K.ws)), x = -K.sX * 0.7, y = Y(66), L = (f) => lage(f, x, y, 22, q);
    // zwei Pfeile mit gekerbten Federn, die über die Schulter ragen
    const pfeil = (d, h, w) => L(lage(eck([-4.8, 1.4], [0, -3], [4.8, 1.4], [4.8, -11], [0, -15.4], [-4.8, -11]), d, h, w));
    T(-9.2, 60.8, L(zus(kasten(-7.4, 20, -3.4, 34), kasten(3.4, 20, 7.4, 38))), 'linie', { l: 0 });
    T(-9, 61, pfeil(-7, 44, 8), 'metall'); T(-9, 61, pfeil(6, 49, -4), 'metall');
    T(-8, 62, L(eck([-9.6, 26], [9.6, 26], [7.4, -22], [-7.4, -22])), 'leder', { b: [D(L(eck([-12, 19], [12, 19], [12, 12.4], [-12, 12.4])), 'akzent', { l: 1 })] });
    T(26, 40, band([[K.x[3] * 13, Y(77)], [-K.x[2] * 9.6, Y(58)]], 3.2, { gerade: true, stumpf: true }), 'linie', { l: 0, nur: 'v' });
  } else if (id === 'rucksack') {
    const b = Math.max(K.x[3] * 14, 13), y0 = Y(55), y1 = Y(79);
    T(-9, 61, eck([-b - 5, y1 - 1], [b + 5, y1 - 1], [b + 7, y1 + 4], [b + 5, y1 + 9], [-b - 5, y1 + 9], [-b - 7, y1 + 4]), 'akzent', { h: [linie([[-b * 0.55, y1 - 3], [-b * 0.55, y1 + 11]]), linie([[b * 0.55, y1 - 3], [b * 0.55, y1 + 11]])] });
    T(-8, 62, eck([-b, y1], [b, y1], [b + 2, (y0 + y1) / 2], [b - 1, y0], [-b + 1, y0], [-b - 2, (y0 + y1) / 2]), 'leder', { h: [linie([[-b - 4, y0 + (y1 - y0) * 0.56], [b + 4, y0 + (y1 - y0) * 0.56]]), D(kasten(-3, y0 + (y1 - y0) * 0.36, 3, y0 + (y1 - y0) * 0.7), 'metall', { l: 0.95 })] });
  } else if (id === 'federn' || id === 'haut') {
    const q = K.gross ? 1.6 : Math.max(0.74, Math.min(1.06, K.h / 100)), y = Y(72), L = (f) => lage(paar(f), 0, y, 0, q);
    if (id === 'federn') {
      // drei Federreihen als breite Flächen
      T(-12, 57, L(eck([4, -4], [15, 7], [27, 15], [38, 32], [44, 24], [45, 10], [41.6, -2], [40, -14], [32, -13], [28, -24], [20.6, -20], [15, -28], [8, -20])), 'hell', { b: [D(L(zus(band([[13, 0], [28, 6.4], [44, 14]], 2.9, { gerade: true, stumpf: true }), band([[13, -8], [28, -3], [43, -3]], 2.9, { gerade: true, stumpf: true }), band([[13, -16], [26, -13], [36, -15]], 2.9, { gerade: true, stumpf: true }))), 'linie', { s: 2.9 })] });
    } else {
      T(-12, 57, L(eck([4, -2], [15, 12], [24, 34], [28, 24], [41, 27], [55, 15], [47, 9], [46, -4], [38.6, -1], [34, -14], [26, -8], [18.6, -20], [12, -12], [4, -10])), 'akzent', { b: [D(L(zus(band([[24.6, 26], [38, 13], [46.4, -3]], 2.9, { gerade: true, stumpf: true }), band([[24, 26], [30, 8], [34, -13]], 2.9, { gerade: true, stumpf: true }), band([[23, 26], [21, 4], [18.6, -18]], 2.9, { gerade: true, stumpf: true }))), 'linie', { s: 2.9 })] });
    }
  }
  if (K.schwanz) {
    const x = 19 * K.x[0] + G.fR * 0.7;
    if (K.schwanz === 'echse') T(-6, 26.5, eck([-3, 45], [x - 5, 21], [x + 8, 10], [x + 20, 6], [x + 31, 12], [x + 36, 24], [x + 32, 37], [x + 27.6, 25], [x + 22, 17.6], [x + 14, 18.4], [x + 6, 25], [7, 49]), 'haut', { b: [linie([[x + 4, 8], [x + 11, 22]]), linie([[x + 20, 4], [x + 17.4, 19]])] });
    else T(-6, 26.5, zus(band([[1, 46], [x - 2, 22], [x + 11, 13], [x + 22, 12], [x + 28, 20], [x + 27, 31]], 6.4), eck([x + 27, 47], [x + 36, 33.4], [x + 28, 29], [x + 19, 33.6])), 'haut');
  }
  return P;
}

/** Schild als Teil an der Stelle (x, y) in Größe s: mit Zeichen, sonst mit Buckel (rund) oder gespalten in Metall und Stoff. */
export function schildTeil(sp, x = 0, y = 0, s = 1) {
  const F = schildForm(sp.neben), L = (f) => lage(f, x, y, 0, s), e = emblem(sp.emblem, 0, F.y, F.hw, F.hh), v = [];
  if (e) v.push(D(L(e), 'zeichen'));
  else if (sp.neben === 'rundschild') v.push(D(L(eck([0, 7.6], [6.6, 3.8], [6.6, -3.8], [0, -7.6], [-6.6, -3.8], [-6.6, 3.8])), 'metall', { l: 1 }));
  else v.push(D(L(kasten(-40, -40, -1.4, 40)), 'metall'), D(L(kasten(-1.5, -40, 1.5, 40)), 'linie', { s: 3 * s }));
  return { z: 60, zb: 6, f: L(F.f), r: 'stoff', rb: 'leder', v, h: [linie([[x - 40, y - 5.4 * s], [x + 40, y - 5.4 * s]]), linie([[x - 40, y + 5.4 * s], [x + 40, y + 5.4 * s]])] };
}

/** Waffe, Schild und Gegenstände in den Händen. */
export function inHand(sp, K, G) {
  const P = [], w = WAFFEN[sp.waffe] || WAFFEN.keine, q = K.ws, dick = Math.max(0.94, q), vorn = G.rVorn;
  const setze = (teile, x, y, dreh, s, z, zb) => teile.forEach((t, i) => {
    const L = (f) => lage(f, x, y, dreh, dick, s); // kleine Völker führen kurze, aber genauso kräftige Waffen
    P.push({ z: z + i * 0.05, zb: zb + i * 0.05, f: L(t.f), r: t.r, l: t.l, b: (t.b || []).map((d) => ({ ...d, f: L(d.f), s: d.s ? d.s * dick : 0 })) });
  });
  const boden = (H, dreh) => (H[1] - 0.6) / Math.max(0.5, Math.cos((dreh * Math.PI) / 180)) / q; // Schaft bis zum Boden
  if (sp.waffe !== 'keine') {
    if (w.bogen) {
      const H = G.lH, z = G.spann ? 46 : 48;
      if (G.spann) { // Sehne zur Hand gezogen, Pfeil liegt auf
        const Z = [G.rH[0] + 2, G.rH[1]], o = [H[0] - 16.6 * q, H[1] + 41 * q], u = [H[0] - 16.6 * q, H[1] - 41 * q];
        P.push({ z: 46, zb: 5, f: zus(band([o, Z], 4.4, { gerade: true }), band([u, Z], 4.4, { gerade: true })), r: 'linie', l: 0 });
        setze(w.teile().slice(1), H[0], H[1], 0, q, z + 0.1, 28);
        P.push({ z: 48.2, zb: 6, f: kasten(Z[0], Z[1] - 3, H[0] + 13 * q, Z[1] + 3), r: 'holz' });
        P.push({ z: 48.3, zb: 28.4, f: eck([H[0] + 27 * q, H[1]], [H[0] + 11 * q, H[1] + 7 * q], [H[0] + 11 * q, H[1] - 7 * q]), r: 'metall' });
      } else {
        setze(w.teile(), H[0], H[1], -7, q, z, 28);
        const R = G.rH, L = (f) => lage(f, R[0], R[1], 16, q); // Pfeil in der freien Hand
        P.push({ z: 48, zb: 28, f: L(kasten(-3, -17, 3, 15)), r: 'holz' });
        P.push({ z: 48.1, zb: 28.1, f: L(eck([0, -31], [7, -15], [-7, -15])), r: 'metall' });
        P.push({ z: 48.1, zb: 28.1, f: L(eck([-6, 9], [0, 13], [6, 9], [6, 21], [0, 25], [-6, 21])), r: 'hell' });
      }
    } else if (w.quer) setze(w.teile(), G.mitte[0], G.mitte[1], G.quer, q, 51.4, 4);
    else if (G.wache !== undefined) {
      const T0 = w.teile(20, sp), top = Math.max(...T0.map((t) => kasten4(t.f)[3])), s = Math.min(q * 1.12, (G.wache - 1) / top);
      setze(T0, 0, top * s + 0.8, 180, s, 51.4, 4);
      const gy = top * s + 0.8; // Hände an den Griff
      G.rH[1] = gy + 3.4 * G.a; G.lH[1] = gy - 4.4 * G.a;
    } else if (G.schraeg) setze(w.teile(undefined, sp), G.schraeg[0], G.schraeg[1], G.wD, q, 51.4, 4);
    else if (G.lanze) { // im Sattel eingelegt: die Hand fasst weit hinten, die Spitze reicht vor das Tier
      const W = (G.lanze * Math.PI) / 180, v = 30 * q; setze(w.teile(54, sp), G.rH[0] - Math.sin(W) * v, G.rH[1] + Math.cos(W) * v, G.lanze, q, 48.4, 4);
    } else if (G.reiter) setze(w.teile(w.lang ? 24 : w.schwer ? 15 : undefined, sp), G.rH[0], G.rH[1], G.wD, q, 48, 28);
    else {
      const H = G.rH, u = w.lang || G.stehend ? boden(H, G.wD) : undefined;
      setze(w.teile(sp.haltung === 'angriff' ? (w.lang ? Math.min(u, 34) : w.schwer ? 15 : undefined) : u, sp), H[0], H[1], G.wD, q, vorn ? 48.4 : 48, vorn ? 4 : 28);
    }
  }
  const n = NEBEN[sp.neben] || NEBEN.keine, H = G.lH;
  if (n.schild) {
    const s = K.gross ? 1.55 : Math.max(0.86, Math.min(1.1, q * 1.06));
    P.push(schildTeil(sp, H[0] - 1 * G.a, Math.max(H[1] + 4 * G.a, schildForm(sp.neben).tief * s + 2), s));
  } else if (n.waffe) {
    const gegen = (t) => ({ ...t, f: spiegel(t.f), b: (t.b || []).map((d) => ({ ...d, f: spiegel(d.f) })) });
    const hoch = sp.haltung !== 'angriff' && !n.hoch;
    setze(WAFFEN[n.waffe].teile(undefined, sp).map(gegen), H[0], H[1], n.hoch ? -12 : hoch ? 180 + -G.nD : G.nD, q, 48, 28);
  } else if (n.teile) setze(n.teile(sp), H[0] + (n.vorn ? 3 * G.a : 0), H[1] + (n.vorn ? 1 : 0), n.hoch ? -6 : n.vorn ? -4 : 0, q, n.vorn ? 51.3 : 48, n.vorn ? 5 : 28);
  return P.map((t) => ({ ...t, waffe: 1 })); // Kennzeichen für test/regeln_test.mjs: liegt immer über den Ohren
}
