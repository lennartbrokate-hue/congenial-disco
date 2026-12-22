// koepfe.js – Köpfe der Völker mit Gesicht, Haar, Bart und Kopfbedeckung. Alles um die Kopfmitte (0,0)
// gezeichnet, Kinn bei etwa y = -17, Scheitel bei +17. figur.js setzt den Kopf auf den Körper.
// Teil: { z, zb, nur, f, r, rb, l, b, v, h } – z Reihenfolge vorn, zb hinten (sonst wie z), nur 'v'/'h'.
import { zus, loch, eck, rund, ell, kasten, band, sym, lage, paar, stern } from './formen.js';

export const HAARE = { kurz: 'Kurz', lang: 'Lang', zopf: 'Zopf', irokese: 'Irokese', wild: 'Wild', glatze: 'Glatze' };
export const BAERTE = { kein: 'Ohne', schnurr: 'Schnurrbart', kurz: 'Kurz', lang: 'Lang', zoepfe: 'Geflochten' };
export const GESICHTER = { grimmig: 'Grimmig', ruhig: 'Ruhig', grinsend: 'Grinsend', wuetend: 'Wütend', klappe: 'Augenklappe', narbe: 'Narbe' };
export const KOPFTEILE = { ohne: 'Ohne', helm: 'Helm', topfhelm: 'Topfhelm', hoernerhelm: 'Hörnerhelm', kapuze: 'Kapuze', zauberhut: 'Zauberhut', federhut: 'Federhut', krone: 'Krone', stirnband: 'Stirnband' };

const D = (f, r, o = {}) => ({ f, r, ...o });
const LIN = { min: 1.7 }; // Striche ab 1,8 Einheiten: bei 28 mm noch über 0,5 mm breit

/** Augen, Brauen, Mund. m: Maße des Gesichts. */
function gesicht(sp, m) {
  const g = sp.gesicht, o = [];
  const { ax, ay, arx, ary, mund, mb } = m;
  const boese = g === 'grimmig' || g === 'wuetend' || g === 'narbe' ? 1 : g === 'klappe' ? 0.6 : 0;
  const p = m.pupille || [arx * 0.56, ary * 0.66];
  const auge = (s) => {
    o.push(D(ell(s * ax, ay, arx, ary), 'hell'));
    o.push(D(ell(s * (ax - arx * 0.14), ay - 0.3, p[0], p[1]), m.iris || 'linie'));
  };
  if (g === 'klappe') {
    auge(-1);
    o.push(D(zus(ell(ax, ay, arx + 1.7, ary + 1.1), band([[-m.br, ay + 12.5], [ax, ay + 2], [m.br, ay + 1]], 2)), 'linie', LIN));
  } else { auge(-1); auge(1); }
  // Brauen: böse nach innen gesenkt, sonst leicht gewölbt
  const by = ay + ary + (boese ? 0.7 : 2.3), h = m.braue || 2.5;
  const braue = (s) => (boese
    ? band([[s * (ax - arx - 1.9), by - 2.1 * boese], [s * ax, by + 0.5], [s * (ax + arx + 1.9), by + 2.2]], h, { gerade: true })
    : band([[s * (ax - arx - 0.6), by], [s * ax, by + 1.2], [s * (ax + arx + 1), by - 0.2]], h - 0.3));
  const unterHelm = ['helm', 'hoernerhelm', 'zauberhut', 'federhut'].includes(sp.kopf); // Krempe oder Helmrand verdeckt die Brauen
  if (!unterHelm) o.push(D(g === 'klappe' ? braue(-1) : zus(braue(-1), braue(1)), m.brauenFarbe || 'linie', LIN));
  else if (boese) o.push(D(paar(eck([ax - arx - 1.4, ay + ary + 2], [ax - arx - 1.4, ay + ary * 0.1], [ax + arx + 1.6, ay + ary * 0.8], [ax + arx + 1.6, ay + ary + 2])), 'haut')); // böser Blick: Lid statt Braue
  if (g === 'narbe') o.push(D(band([[ax + 3.4, ay + 9.5], [ax + 1.2, ay], [ax + 3.2, ay - 8.8]], 1.9), 'linie', LIN));
  if (m.nase !== 0) o.push(D(band([[0.6, ay - 3.2], [2.3, ay - 6.4], [-0.6, ay - 6.9]], 1.8), 'linie', LIN));
  if (!m.ohneMund) {
    if (g === 'grinsend') {
      o.push(D(rund([-mb, mund + 2.2, 1], [0, mund + 0.8], [mb, mund + 2.2, 1], [mb * 0.62, mund - 2.4], [0, mund - 3.4], [-mb * 0.62, mund - 2.4]), 'hell', { l: 0.95 }));
    } else if (g === 'wuetend') {
      o.push(D(rund([-mb * 0.9, mund - 1.6], [-mb * 0.6, mund + 2.4], [mb * 0.6, mund + 2.4], [mb * 0.9, mund - 1.6], [0, mund - 2.4]), 'hell', { l: 0.95 }));
      o.push(D(band([[-mb, mund + 0.2], [mb, mund + 0.2]], 1.6, { gerade: true }), 'linie', { min: 1.7 }));
    } else {
      const k = g === 'ruhig' ? -1 : 1;
      o.push(D(band([[-mb * 0.86, mund - 0.6 * k], [0, mund + 0.5 * k], [mb * 0.86, mund - 0.6 * k]], 2), 'linie', LIN));
    }
  }
  return o;
}

// ---------------------------------------------------------------------------
// Haare und Bärte (für menschenähnliche Köpfe; b = halbe Kopfbreite)
// ---------------------------------------------------------------------------
function haare(stil, b, ohr) {
  const o = [];
  if (stil === 'glatze') return o;
  const hinten = (f, det) => o.push({ z: -6, zb: 72, f, r: 'haar', h: det });
  const vorn = (f, det) => o.push({ z: 46, nur: 'v', f, r: 'haar', v: det });
  const B = b + 2.6;
  const pony = sym([0, 20.4], [B * 0.6, 18.6], [B * 0.97, 11], [B, 1.4], [B - 3, -1.8, 1], [B * 0.74, 6.6], [B * 0.42, 9.2], [0, 7.4]);
  if (stil === 'kurz') {
    hinten(sym([0, 20.6], [B * 0.6, 18.8], [B, 11], [B, 0], [B * 0.86, -8.4], [B * 0.4, -12.6], [0, -13.4]), [D(zus(band([[-6, 14], [-8, 4], [-6.4, -5]], 1.9), band([[6, 14], [8, 4], [6.4, -5]], 1.9)), 'linie', LIN)]);
    vorn(rund([-B, 1.5, 1], [-B * 0.98, 10], [-B * 0.62, 18.6], [0, 20.6], [B * 0.62, 18.6], [B * 0.98, 10], [B, 1.5, 1], [B - 3.8, 3.6, 1], [B * 0.56, 9.8], [2.4, 6.4, 1], [-3, 10.4], [-B * 0.66, 8], [-B + 3.6, 3, 1]));
  } else if (stil === 'lang') {
    hinten(sym([0, 20.8], [B * 0.62, 19], [B + 1, 11], [B + 1.8, -2], [B + 3, -18], [B + 1.2, -33, 1], [B * 0.62, -30.4], [B * 0.36, -34.4, 1], [0, -31]), [D(zus(band([[0, 14], [0, -26]], 1.9, { gerade: true }), band([[-7.6, 10], [-8.8, -10], [-8.4, -25]], 1.9), band([[7.6, 10], [8.8, -10], [8.4, -25]], 1.9)), 'linie', LIN)]);
    vorn(sym([0, 20.6], [B * 0.62, 18.8], [B + 0.6, 11], [B + 1.2, -4], [B + 0.8, -13, 1], [B - 3, -5], [B - 3.8, 3.4], [B * 0.42, 9.4], [0, 13.6, 1]));
  } else if (stil === 'zopf') {
    hinten(zus(sym([0, 20.6], [B * 0.6, 18.8], [B, 10], [B - 0.4, -1], [B * 0.8, -8.6], [0, -12.4])), [D(zus(band([[-7, 13], [-3, 4], [-1.4, -2]], 1.9), band([[7, 13], [3, 4], [1.4, -2]], 1.9)), 'linie', LIN)]);
    o.push({ z: -8, zb: 74, f: zus(rund([-3.4, 1], [3.4, 1], [6.4, -10], [5.4, -24], [0, -35, 1], [-5.4, -24], [-6.4, -10])), r: 'haar', h: [D(kasten(-5.6, -4.6, 5.6, -0.6, 1), 'akzent', { l: 0.8 })] });
    vorn(pony);
  } else if (stil === 'irokese') {
    const kamm = sym([0, 33.5], [3.8, 32.4], [5.8, 25], [5.4, 15], [4.4, 9.4, 1], [0, 7.4]);
    o.push({ z: 47, nur: 'v', f: kamm, r: 'haar' });
    o.push({ z: -6, zb: 74, f: sym([0, 33.5], [3.8, 32.4], [5.8, 25], [5.8, 10], [4.6, -8], [0, -13, 1]), r: 'haar', h: [D(band([[0, 26], [0, -6]], 1.9, { gerade: true }), 'linie', LIN)] });
  } else if (stil === 'wild') {
    const z = [[0, 24.6, 1], [4.4, 19.6, 1], [10.6, 25, 1], [12.4, 17.6, 1], [20.4, 19, 1], [18.8, 10.6, 1], [25, 7.6, 1], [20, 1.4, 1], [23.4, -5.6, 1], [17.8, -6.4, 1], [17, -13.4, 1], [9.6, -11.4], [0, -14]];
    hinten(sym(...z.map(([x, y, e]) => [x * (B / 19), y, e])), [D(zus(band([[-5, 12], [-9, 2]], 1.9), band([[5, 12], [9, 2]], 1.9), band([[0, 4], [0, -7]], 1.9)), 'linie', LIN)]);
    vorn(sym([0, 20.4], [B * 0.62, 18.4], [B, 10], [B - 0.6, 1, 1], [B * 0.74, 7.6, 1], [B * 0.5, 2.8, 1], [B * 0.3, 9.2, 1], [0, 4.6, 1]));
  }
  void ohr;
  return o;
}

function bart(stil, b, m) {
  const y = m.mund, o = [];
  if (stil === 'kein') return o;
  const schnurr = zus(rund([0.6, y + 4.4], [-4.4, y + 4.6], [-9.4, y + 0.6], [-12.6, y - 2.6, 1], [-7.4, y - 2.2], [-1, y + 0.8, 1], [0, y + 1]), rund([-0.6, y + 4.4], [4.4, y + 4.6], [9.4, y + 0.6], [12.6, y - 2.6, 1], [7.4, y - 2.2], [1, y + 0.8, 1], [0, y + 1]));
  const T = (f, det, l) => o.push({ z: 48, zb: -4, f, r: 'haar', v: det, l });
  const mundD = D(band([[-3.4, y - 0.4], [0, y + 0.3], [3.4, y - 0.4]], 2.2), 'linie', LIN);
  if (stil === 'schnurr') T(schnurr);
  else if (stil === 'kurz') T(sym([0, y + 5], [5, y + 5.4], [b * 0.72, y + 4.4], [b + 0.2, y + 12, 1], [b + 0.4, y + 2], [b * 0.72, y - 6.4], [0, y - 9.6]), [mundD]);
  else if (stil === 'lang') T(sym([0, y + 5], [5, y + 5.4], [b * 0.74, y + 4.4], [b + 0.4, y + 12.6, 1], [b + 1.4, y], [b * 0.92, y - 13], [b * 0.5, y - 24], [0, y - 31, 1]), [mundD, D(zus(band([[0, y - 9], [0, y - 23]], 1.9, { gerade: true }), band([[-7, y - 6], [-5, y - 17]], 1.9), band([[7, y - 6], [5, y - 17]], 1.9)), 'linie', LIN)]);
  else if (stil === 'zoepfe') {
    T(sym([0, y + 5], [5, y + 5.4], [b * 0.74, y + 4.4], [b + 0.4, y + 12.6, 1], [b + 1.2, y], [b * 0.86, y - 9], [b * 0.4, y - 11, 1], [0, y - 9]), [mundD]);
    for (const s of [-1, 1]) o.push({ z: 49, zb: -4, f: rund([s * 3, y - 7.4], [s * 11, y - 7.4], [s * 12.2, y - 15], [s * 9.6, y - 24], [s * 7, y - 31.4, 1], [s * 4.4, y - 24], [s * 2, y - 15]), r: 'haar', v: [D(kasten(s * 7 - 6, y - 22.6, s * 7 + 6, y - 18.6, 1), 'akzent', { l: 0.8 })] });
  }
  return o;
}

// ---------------------------------------------------------------------------
// Kopfbedeckungen (b = halbe Kopfbreite des Volks)
// ---------------------------------------------------------------------------
function bedeckung(id, b, opt = {}) {
  const o = [], B = b + 2.8;
  const vorn = (z, f, r, v, l) => o.push({ z, nur: 'v', f, r, v, l });
  const hinten = (f, r, h, z = -5, zb = 78) => o.push({ z, zb, f, r, h });
  if (id === 'helm' || id === 'hoernerhelm') {
    if (id === 'hoernerhelm') {
      const horn = rund([B - 3, 14.5, 1], [B + 6, 17.4], [B + 11, 24], [B + 11.4, 33.6, 1], [B + 17.6, 24], [B + 15, 12.4], [B + 6, 6.4], [B - 3, 6.4, 1]);
      o.push({ z: 49, zb: 76, f: paar(horn), r: 'hell', b: [D(paar(band([[B + 5, 19], [B + 7.4, 6]], 1.9)), 'linie', LIN)] });
    }
    vorn(52, opt.ohneNase ? sym([0, 23.4], [B * 0.62, 21], [B, 12.6], [B + 0.4, 2.4, 1], [B - 3.4, 1.8, 1], [B - 4.2, 5.4, 1], [0, 6.4]) : sym([0, 23.4], [B * 0.62, 21], [B, 12.6], [B + 0.4, 1.4, 1], [B - 3.4, 0.8, 1], [B - 4.2, 5, 1], [3.1, 6.2, 1], [2.7, -5, 1], [0, -6.6]), 'metall', [D(kasten(-B - 2, 5, B + 2, 11.4), 'akzent', { l: 0.8 }), ...(opt.ohneNase ? [] : [D(kasten(-1.6, -9, 1.6, 12), 'akzent')])]);
    hinten(sym([0, 23.4], [B * 0.62, 21], [B, 12.6], [B + 0.4, 0], [B + 1.6, -13.4, 1], [B * 0.6, -15.4], [0, -16]), 'metall', [D(kasten(-B - 3, 5, B + 3, 11.4), 'akzent', { l: 0.8 }), D(zus(band([[-7, 1], [-8, -12]], 1.9), band([[7, 1], [8, -12]], 1.9)), 'linie', LIN)]);
  } else if (id === 'topfhelm') {
    const f = sym([0, 22.6], [B * 0.7, 20.6], [B, 15.4], [B + 0.3, 0], [B - 1, -12], [B * 0.62, -19.4], [0, -21.6]);
    // farbiger Helmbusch statt eines aufgemalten Kreuzes (siehe embleme.js)
    o.push({ z: 53, zb: 79, f: rund([-3.4, 19, 1], [-3.8, 29], [2.4, 37.6], [13, 40], [23.4, 34], [26.4, 22.6, 1], [18.6, 28], [10.6, 28], [5, 24], [3.4, 19, 1]), r: 'akzent', b: [D(band([[0.4, 23], [6, 32], [15, 33.6], [21.4, 29.6]], 1.9), 'linie', LIN)] });
    vorn(54, f, 'metall', [
      D(kasten(-B - 2, 7.2, B + 2, 12.4), 'akzent', { l: 0.8 }),
      D(zus(kasten(-B + 3, -0.6, -1.4, 4.6, 1.2), kasten(1.4, -0.6, B - 3, 4.6, 1.2)), 'linie', LIN),
      D(band([[0, -3.4], [0, -18]], 1.9, { gerade: true }), 'linie', LIN),
      D(zus(ell(-8.4, -7.4, 1.6), ell(-8.4, -12.4, 1.6), ell(8.4, -7.4, 1.6), ell(8.4, -12.4, 1.6)), 'linie', { min: 2.2 })]);
    hinten(f, 'metall', [D(kasten(-B - 2, 7.2, B + 2, 12.4), 'akzent', { l: 0.8 }), D(band([[0, 4], [0, -18]], 1.9, { gerade: true }), 'linie', LIN)], -5, 80);
  } else if (id === 'kapuze') {
    const f = rund([1.5, 27.6, 1], [B * 0.66, 21.6], [B + 1.8, 11], [B + 3, -4], [B + 1.4, -18], [B * 0.5, -23.4], [0, -24], [-B * 0.5, -23.4], [-B - 1.4, -18], [-B - 3, -4], [-B - 1.8, 11], [-B * 0.66, 21.6]);
    const o1 = sym([0, 12.4], [b * 0.7, 10], [b * 0.93, 1], [b * 0.8, -10], [b * 0.36, -16.6], [0, -17.4]);
    o.push({ z: 50, nur: 'v', f: loch(o1, sym([0, 7], [b * 0.62, 5.6], [b * 0.84, -1], [b * 0.7, -10], [b * 0.3, -15], [0, -15.6])), r: 'linie', l: 0 });
    vorn(52, loch(f, o1), 'stoff');
    hinten(f, 'stoff', [D(zus(band([[1.4, 22], [2.6, 8], [0, -8]], 1.9), band([[-12, -6], [-9, -16]], 1.9), band([[12, -6], [9, -16]], 1.9)), 'linie', LIN)], -5, 80);
  } else if (id === 'zauberhut') {
    const kegel = rund([-B * 0.78, 11, 1], [-B * 0.62, 21], [-B * 0.36, 32.6], [1.6, 42.6], [12.6, 46.4, 1], [9.4, 36], [B * 0.56, 24], [B * 0.8, 11, 1]);
    const krempe = rund([-B - 10.4, 5.2, 1], [-B * 0.7, 13.4], [0, 15], [B * 0.7, 13.4], [B + 10.4, 5.2, 1], [B * 0.66, 4.6], [0, 6], [-B * 0.66, 4.6]);
    o.push({ z: 55, zb: 80, f: kegel, r: 'stoff', b: [D(rund([-B - 2, 11, 1], [0, 13], [B + 2, 11, 1], [B + 2, 18.4, 1], [0, 20], [-B - 2, 18.4, 1]), 'akzent', { l: 0.9 })], v: [D(stern(-1.4, 28.4, 5, 2.3, 5), 'hell', { min: 1.6 })] });
    o.push({ z: 56, zb: 81, f: krempe, r: 'stoff' });
    o.push({ z: -5, zb: 70, nur: 'h', f: sym([0, 18], [B * 0.8, 15], [B * 0.9, 0], [B * 0.7, -11], [0, -14]), r: 'haar' });
  } else if (id === 'federhut') {
    const krone = rund([-B * 0.76, 10, 1], [-B * 0.78, 19], [-B * 0.4, 24.4], [B * 0.44, 24], [B * 0.78, 18.4], [B * 0.76, 10, 1]);
    const krempe = rund([-B - 11, 12.4, 1], [-B * 0.7, 12.6], [0, 13.4], [B * 0.7, 12], [B + 9, 7.4, 1], [B * 0.62, 5], [0, 6], [-B * 0.8, 5.4]);
    const feder = rund([B * 0.5, 11, 1], [B * 0.8, 23], [B + 6, 34], [B + 19, 38, 1], [B + 17, 26], [B + 9, 16], [B * 0.8, 9.6, 1]);
    o.push({ z: 57, zb: 79, f: feder, r: 'akzent', b: [D(band([[B * 0.8, 13], [B + 4, 24], [B + 13, 32.6]], 1.9), 'linie', LIN)] });
    o.push({ z: 55, zb: 80, f: krone, r: 'stoff', b: [D(kasten(-B - 2, 10, B + 2, 16.4), 'leder', { l: 0 })] });
    o.push({ z: 56, zb: 81, f: krempe, r: 'stoff' });
  } else if (id === 'krone') {
    const f = zus(eck([-B * 0.84, 12], [B * 0.84, 12], [B * 0.98, 28], [B * 0.46, 20.4], [0, 31], [-B * 0.46, 20.4], [-B * 0.98, 28]));
    o.push({ z: 55, zb: 80, f, r: 'metall', b: [D(kasten(-B - 2, 11, B + 2, 14.4), 'akzent')], v: [D(ell(0, 20.4, 2.7), 'akzent', { l: 0.8, min: 1.6 })] });
  } else if (id === 'stirnband') {
    vorn(50, rund([-B - 0.6, 10.4, 1], [0, 13], [B + 0.6, 10.4, 1], [B + 1, 4.4, 1], [0, 7], [-B - 1, 4.4, 1]), 'akzent', [], 0.9);
    o.push({ z: -9, zb: 79, f: zus(rund([-B - 0.6, 10.4, 1], [0, 13], [B + 0.6, 10.4, 1], [B + 1, 4.4, 1], [0, 7], [-B - 1, 4.4, 1]), band([[1, 8.6], [8, 1], [9, -9]], 4.4), band([[-1, 8.6], [-4.4, 0], [-9.4, -6.4]], 4.4)), r: 'akzent', l: 0.9 });
  }
  return o;
}

// ---------------------------------------------------------------------------
// Köpfe der Völker
// ---------------------------------------------------------------------------
const OHR_RUND = (b) => paar(ell(b + 0.6, -2.4, 3.6, 5));

function menschlich(sp, o) {
  const { form: kf, ohr, m, b, haarWahl = true } = o;
  const verdeckt = sp.kopf === 'topfhelm', kap = sp.kopf === 'kapuze', helm = sp.kopf === 'helm' || sp.kopf === 'hoernerhelm';
  const P = [];
  const haarStil = kap || verdeckt ? 'glatze' : helm && sp.haar === 'irokese' ? 'glatze' : sp.haar;
  if (haarWahl) {
    for (const t of haare(haarStil, b)) {
      if ((helm || sp.kopf === 'zauberhut' || sp.kopf === 'federhut') && t.nur === 'v' && haarStil !== 'lang') continue;
      if ((sp.kopf === 'zauberhut' || sp.kopf === 'federhut' || sp.kopf === 'krone') && haarStil === 'irokese') continue;
      P.push(t);
    }
  }
  if (ohr && !verdeckt && !kap) P.push({ z: o.ohrVorn ? 45 : 39, zb: o.ohrVorn ? 77 : 39, f: ohr, r: 'haut', b: o.ohrInnen ? [D(o.ohrInnen, 'linie', LIN)] : [] });
  P.push({ z: 40, f: kf, r: 'haut', v: verdeckt ? [] : [...(o.extra || []), ...gesicht(sp, m)] });
  if (o.nase && !verdeckt) P.push({ z: 49.5, nur: 'v', f: o.nase, r: 'haut', l: 0.9 });
  if (!verdeckt) P.push(...bart(sp.bart, b, m));
  P.push(...bedeckung(sp.kopf, b, { ohneNase: !!o.nase }));
  return P;
}

const KOPF = {
  mensch: (sp) => menschlich(sp, {
    b: 16.4, form: sym([0, 17.6], [10, 15.6], [16, 7], [16.4, -2], [13, -11], [6.4, -16.8], [0, -17.8]), ohr: OHR_RUND(16.2),
    m: { ax: 7, ay: -0.6, arx: 3.9, ary: 4.9, mund: -11.4, mb: 5.4, br: 16.6 } }),
  halbling: (sp) => menschlich(sp, {
    b: 16.8, form: sym([0, 17], [10.4, 15], [16.6, 6.6], [17, -3], [14, -11.6], [7, -16.4], [0, -17.2]), ohr: paar(rund([15, -6], [19, -5.4], [23.4, 4.6, 1], [17, 4])),
    m: { ax: 7.2, ay: -0.8, arx: 4.2, ary: 5.2, mund: -11.2, mb: 5.6, br: 17 } }),
  elf: (sp) => menschlich(sp, {
    b: 15.4, form: sym([0, 17.6], [9.4, 15.6], [15, 7], [15, -2.4], [10.8, -12], [4.4, -18], [0, -19.2]), ohrVorn: true,
    ohr: paar(rund([12.4, -6, 1], [18, -4.4], [25.6, 1.6], [35.6, 13.4, 1], [23, 9.4], [13, 5, 1])), ohrInnen: paar(band([[17.4, 0.6], [26, 6.4]], (t) => 2.1 - t * 0.3)),
    m: { ax: 6.6, ay: -0.6, arx: 4, ary: 4.4, mund: -12.4, mb: 4.4, br: 15.6 } }),
  zwerg: (sp) => menschlich(sp, {
    b: 18, form: sym([0, 16.4], [11.4, 14.6], [18, 6], [18.4, -4], [14, -13], [0, -17]), ohr: OHR_RUND(17.8), nase: ell(0, -5.4, 5.8, 4.8),
    m: { ax: 7.8, ay: 0, arx: 3.9, ary: 4.2, mund: -13, mb: 5, br: 18, nase: 0, braue: 3.2 } }),
  ork(sp) {
    const kf = sym([0, 15.4], [9, 14], [14.6, 7], [16, -1], [19.6, -8.4], [18.4, -16.4], [10, -21], [0, -21.6]);
    const m = { ax: 7, ay: 0.4, arx: 4.3, ary: 3.3, mund: -13, mb: 9, br: 16, nase: 0, braue: 3.4, ohneMund: true, pupille: [1.9, 2.1] };
    const hauer = paar(rund([7.4, -15, 1], [13, -15, 1], [13.4, -9], [11.6, -2.8, 1], [8.6, -9]));
    const maul = D(rund([-13, -14, 1], [-6, -11.8], [0, -11.4], [6, -11.8], [13, -14, 1], [6, -14.2], [0, -14], [-6, -14.2]), 'linie');
    const nuestern = D(zus(ell(-2.7, -6.2, 1.5, 1.7), ell(2.7, -6.2, 1.5, 1.7)), 'linie', LIN);
    const P = menschlich({ ...sp, bart: 'kein', gesicht: sp.gesicht === 'ruhig' || sp.gesicht === 'grinsend' ? 'grimmig' : sp.gesicht }, {
      b: 16, form: kf, ohr: paar(rund([13, -5, 1], [19, -3.4], [29, 7.6, 1], [20, 6.4], [13, 4, 1])), m, extra: [maul, nuestern] });
    if (sp.kopf !== 'topfhelm') P.push({ z: 51, nur: 'v', f: hauer, r: 'hell', l: 0.9 });
    P.push(...bart(sp.bart === 'schnurr' ? 'kein' : sp.bart, 17, { mund: -17.4 }));
    return P;
  },
  goblin(sp) {
    const kf = sym([0, 14.4], [11, 13], [18, 5], [17, -5], [10, -13], [4, -17], [0, -17.8]);
    const breit = sp.gesicht === 'grinsend' || sp.gesicht === 'wuetend';
    const maul = breit ? D(rund([-13, -5.6, 1], [-6.4, -8.8], [0, -9.8], [6.4, -8.8], [13, -5.6, 1], [8.4, -13], [0, -15.6], [-8.4, -13]), 'hell', { l: 0.95 }) : D(band([[-9, -10.4], [0, -11.8], [9, -10.4]], 2.1), 'linie', LIN);
    const zaehne = breit ? [D(zus(...[-6, -2, 2, 6].map((x) => kasten(x - 0.8, -17, x + 0.8, -5))), 'linie', LIN)] : [];
    const m = { ax: 7.6, ay: 1.4, arx: 4.7, ary: 4.7, mund: -11, mb: 8, br: 17.4, nase: 0, ohneMund: true, pupille: [2, 2.6] };
    return menschlich(sp, { b: 17.4, form: kf, ohrVorn: true, nase: rund([-2.8, 2.4], [0, 3.8], [2.8, 2.4], [4.2, -2], [2.4, -6], [-1.4, -8.4, 1], [-3.6, -3]),
      ohr: paar(rund([14, -7, 1], [23, -5.4], [33, 1], [46, 13, 1], [30, 11.4], [14, 6.4, 1])), ohrInnen: paar(band([[20, -0.4], [28, 2.6], [36, 7.4]], (t) => 2.5 - t * 0.7)), m, extra: [maul, ...zaehne] });
  },
  skelett(sp) {
    const kf = sym([0, 17.8], [10.4, 16.2], [16.8, 8], [16.6, -1.4], [13, -6.4, 1], [11.6, -9], [11.4, -15.6], [7, -18.6], [0, -19.2]);
    const boese = sp.gesicht === 'grimmig' || sp.gesicht === 'wuetend' || sp.gesicht === 'narbe';
    const auge = (s) => (boese ? rund([s * 2.4, 0.4, 1], [s * 7, 4.4], [s * 12.4, 6, 1], [s * 12.6, -1], [s * 8.4, -5.4], [s * 3.6, -4.2]) : ell(s * 7.2, -0.4, 4.9, 5.6));
    const v = [D(zus(auge(-1), auge(1)), 'linie'), D(zus(ell(-7, -0.6, 1.8), ell(7, -0.6, 1.8)), 'akzent', { min: 2 }), D(eck([0, -4], [-2.5, -8.4], [2.5, -8.4]), 'linie'),
      D(kasten(-9.4, -12.4, 9.4, -10.6), 'linie', LIN), D(zus(...[-5.4, 0, 5.4].map((x) => kasten(x - 0.9, -17, x + 0.9, -10.6))), 'linie', LIN)];
    if (sp.gesicht === 'klappe') v.push(D(zus(ell(7.2, -0.4, 5.8, 6.2), band([[-16, 12], [7, 3], [17, 1]], 2)), 'linie'));
    if (sp.gesicht === 'narbe') v.push(D(band([[3, 17], [5.6, 11.4], [3.4, 7.4]], 1.9), 'linie', LIN));
    const P = [];
    const helm = sp.kopf === 'helm' || sp.kopf === 'hoernerhelm';
    if (sp.kopf !== 'topfhelm' && sp.kopf !== 'kapuze' && sp.haar !== 'glatze') for (const t of haare(sp.haar, 16.6)) { if (helm && (t.nur === 'v' || sp.haar === 'irokese')) continue; P.push(t); }
    P.push({ z: 40, f: kf, r: 'haut', v: sp.kopf === 'topfhelm' ? [] : v, h: [D(band([[-4, 10], [1, 3], [-2, -5]], 1.9), 'linie', LIN)] });
    P.push(...bart(sp.kopf === 'topfhelm' ? 'kein' : sp.bart, 13, { mund: -13 }));
    P.push(...bedeckung(sp.kopf, 16.6));
    return P;
  },
  echse(sp) {
    const kf = sym([0, 15], [8, 14.4], [14.4, 10], [15.4, 3], [13.6, -3.4], [15, -10], [12.4, -17], [6, -19.6], [0, -20]);
    const boese = sp.gesicht !== 'ruhig' && sp.gesicht !== 'grinsend';
    const topf = sp.kopf === 'topfhelm', kap = sp.kopf === 'kapuze';
    const P = [];
    if (!topf && !kap) {
      // Kragen: drei Hautlappen je Seite, dazu der Kamm auf dem Scheitel
      const lappen = paar(rund([10, 10, 1], [19, 15], [27.6, 21.4, 1], [24.4, 12.4], [31.6, 6.4, 1], [24.6, 1], [27.4, -9.4, 1], [18, -8], [11, -12, 1]));
      P.push({ z: 37, zb: 41, f: lappen, r: 'akzent', b: [D(paar(zus(band([[14, 7], [23.4, 16.4]], 1.9), band([[15, 2], [26, 5.6]], 1.9), band([[14.6, -3.4], [23, -6]], 1.9))), 'linie', LIN)] });
      if (sp.kopf === 'ohne' || sp.kopf === 'stirnband') P.push({ z: 46, zb: 75, f: sym([0, 27, 1], [3.4, 19], [4.6, 12], [2.8, 6.4, 1], [0, 3.4, 1]), r: 'akzent' });
    }
    const v = topf ? [] : [
      D(paar(ell(9, 4, 4.3, 4.6)), 'hell'), D(paar(ell(8.6, 3.8, 1.5, 3.6)), 'linie'),
      D(boese ? paar(band([[3, 5.6], [8.6, 8.4], [15, 10.4]], 3, { gerade: true })) : paar(band([[4.6, 9.4], [9.4, 10.8], [14.4, 8.4]], 2.2)), 'linie', LIN),
      D(paar(ell(3.6, -5.8, 1.5, 2, -24)), 'linie', LIN),
      D(band([[-14.4, -9.4], [-10, -13], [-4, -12.4], [0, -13.4], [4, -12.4], [10, -13], [14.4, -9.4]], 2.1), 'linie', LIN)];
    P.push({ z: 40, f: kf, r: 'haut', v, h: [D(zus(band([[-7, 5], [0, 1.4], [7, 5]], 1.9), band([[-7, -4], [0, -7.6], [7, -4]], 1.9)), 'linie', LIN)] });
    if (!topf && !kap && sp.gesicht !== 'ruhig') P.push({ z: 41, nur: 'v', f: paar(eck([6.4, -12.4], [10.4, -12.6], [8.6, -17.8])), r: 'hell', l: 0.8 });
    P.push(...bedeckung(sp.kopf, 15.4));
    return P;
  },
  daemon(sp) {
    const P = menschlich(sp, {
      b: 15.8, form: sym([0, 17], [10, 15.2], [15.6, 7], [15.8, -2], [12, -11.4], [5, -18.4], [0, -20, 1]),
      ohr: paar(rund([13, -5.6, 1], [19, -4], [28.4, 6.4, 1], [19.4, 5.6], [13, 3.6, 1])), m: { ax: 6.8, ay: -0.8, arx: 4.1, ary: 4.1, mund: -12, mb: 6.4, br: 15.8 } });
    if (sp.kopf !== 'topfhelm' && sp.kopf !== 'kapuze' && sp.kopf !== 'hoernerhelm' && sp.kopf !== 'zauberhut' && sp.kopf !== 'federhut') {
      const horn = rund([4.6, 13.4, 1], [6.6, 22], [13, 28.6], [23.4, 31.4], [30.4, 40, 1], [31.6, 28], [25.4, 20], [18, 17], [14, 9.6, 1]);
      P.push({ z: 58, zb: 82, f: paar(horn), r: 'hell', b: [D(paar(zus(band([[8.4, 24.4], [15.4, 17.4]], 1.9), band([[16.4, 30.4], [21.4, 20.6]], 1.9))), 'linie', LIN)] });
    }
    return P;
  },
  troll(sp) {
    const kf = sym([0, 15], [9, 13.6], [14.6, 7], [16, -2], [18.4, -9], [16, -17], [8.6, -21.4], [0, -22]);
    const m = { ax: 7.2, ay: 2, arx: 3.7, ary: 3.4, mund: -14, mb: 9, br: 16, nase: 0, braue: 3.8, ohneMund: true, pupille: [1.8, 2] };
    const maul = D(band([[-11.4, -14.8], [-4, -13.4], [4, -13.4], [11.4, -14.8]], 2.3), 'linie');
    const P = menschlich({ ...sp, bart: 'kein', gesicht: sp.gesicht === 'grinsend' ? 'ruhig' : sp.gesicht }, {
      b: 16, form: kf, ohr: paar(rund([13, -5, 1], [22, -7], [32.4, 1.4, 1], [28, 6.6, 1], [20, 5.4], [13, 5, 1])), m, extra: [maul],
      nase: rund([-3.4, 3], [0, 4.4], [3.4, 3], [6.6, -4.6], [4.8, -10], [0, -11.4], [-4.8, -10], [-6.6, -4.6]) });
    if (sp.kopf !== 'topfhelm') P.push({ z: 51, nur: 'v', f: paar(rund([6.4, -16, 1], [11.4, -16, 1], [11.8, -11], [10, -6.4, 1], [7.2, -11])), r: 'hell', l: 0.9 });
    P.push(...bart(sp.bart === 'schnurr' ? 'kein' : sp.bart, 17, { mund: -18 }));
    return P;
  },
  minotaurus(sp) {
    const kf = sym([0, 15.6], [9, 14.6], [14.6, 8], [13.6, -1], [10.6, -8], [0, -12]);
    const schnauze = sym([0, -5.4], [7, -6], [11, -11], [10.4, -18], [5.4, -21.6], [0, -22]);
    const horn = rund([9, 14, 1], [18, 16.4], [27, 19], [32, 30.4, 1], [38, 19], [31, 8.4], [20, 5.4], [11, 6, 1]);
    const boese = sp.gesicht !== 'ruhig' && sp.gesicht !== 'grinsend';
    const P = [];
    P.push({ z: 39, zb: 39, f: paar(rund([12, 3, 1], [20, 3.4], [28.6, -4, 1], [19, -5], [12, -3, 1])), r: 'haut' });
    P.push({ z: 40, f: kf, r: 'haut', v: [
      D(paar(rund([3.6, -0.4, 1], [7.6, 3.6], [11.8, 3.8, 1], [10.6, -0.6], [6.6, -2])), 'hell'), D(paar(ell(7.7, 0.8, 1.6, 1.9)), 'linie'),
      D(boese ? paar(band([[2.6, 1.6], [7.4, 5], [13.4, 6.8]], 3, { gerade: true })) : paar(band([[4, 5.4], [8, 6.4], [12.6, 4.6]], 2.2)), 'linie', LIN)] });
    P.push({ z: 42, nur: 'v', f: schnauze, r: 'hell', v: [D(paar(ell(5.4, -11.4, 1.8, 2.5, -24)), 'linie', LIN)] });
    P.push({ z: 43, nur: 'v', f: loch(ell(0, -18, 5.4, 5), ell(0, -16.6, 2.9, 2.5)), r: 'metall', l: 0.75 });
    if (sp.kopf !== 'hoernerhelm') P.push({ z: 58, zb: 82, f: paar(horn), r: 'hell', b: [D(paar(zus(band([[17, 16], [19.4, 5.6]], 1.9), band([[24.4, 17.6], [27.6, 8]], 1.9))), 'linie', LIN)] });
    P.push({ z: 44, zb: 44, f: sym([0, 21, 1], [4, 18.4], [9, 19.4, 1], [10.4, 13], [6, 8.4, 1], [3.6, 11, 1], [0, 5.4, 1]), r: 'haar' });
    if (sp.kopf !== 'ohne' && sp.kopf !== 'topfhelm' && sp.kopf !== 'kapuze') P.push(...bedeckung(sp.kopf === 'hoernerhelm' ? 'helm' : sp.kopf, 13.8));
    P.push(...bart(sp.bart === 'schnurr' ? 'kein' : sp.bart, 11, { mund: -21 }).map((t) => ({ ...t, z: 41 })));
    return P;
  },
  golem(sp) {
    const kf = eck([-13, 15], [-4, 17.4], [9, 15.6], [15.4, 9], [16, -6], [11.4, -15.6], [-9, -16.6], [-15.4, -9], [-16.4, 7]);
    const boese = sp.gesicht !== 'ruhig' && sp.gesicht !== 'grinsend';
    const auge = (s) => (boese ? eck([s * 2.6, -0.6], [s * 12, 3.6], [s * 11.4, -3], [s * 4.6, -4]) : kasten(Math.min(s * 3.4, s * 11), -3.4, Math.max(s * 3.4, s * 11), 2.8, 1.2));
    const P = [{ z: 40, f: kf, r: 'haut', v: [
      D(zus(lage(auge(-1), 0, 0, 0, 1), auge(1)), 'akzent', { l: 1.1 }), D(kasten(-8, -11.4, 8, -9.4), 'linie', LIN), D(band([[4, 16], [6.4, 10.6], [3.6, 7]], 1.9, { gerade: true }), 'linie', LIN)],
      h: [D(zus(band([[-6, 14], [-3, 5], [-8, -2]], 1.9, { gerade: true }), band([[5, -14], [7, -6], [14, -4]], 1.9, { gerade: true })), 'linie', LIN)] }];
    P.push({ z: 41, f: eck([-15.4, 9], [-13, 16.4], [-3, 19.4], [7, 17], [2, 13], [-4, 14], [-8, 9.4]), r: 'haar' });
    if (sp.kopf === 'krone' || sp.kopf === 'helm' || sp.kopf === 'hoernerhelm' || sp.kopf === 'stirnband' || sp.kopf === 'topfhelm') P.push(...bedeckung(sp.kopf, 16));
    return P;
  },
};

/** Teile des Kopfs in Kopfkoordinaten. */
export function kopfTeile(sp) {
  return (KOPF[sp.volk] || KOPF.mensch)(sp);
}
