// koepfe.js – Köpfe der Völker mit Gesicht, Haar, Bart und Kopfbedeckung. Alles um die Kopfmitte (0,0)
// gezeichnet, beim Menschen Kinn bei y = -11, Scheitel bei +13. figur.js setzt den Kopf auf den Körper.
// Teil: { z, zb, nur, f, r, l, b, v, h, g } – z Reihenfolge vorn, zb hinten, nur 'v'/'h'; g = Glanz auf Schwarz.
// Ohren und Hörner (ohr: 1) liegen auf beiden Seiten unter allem, was die Figur in den Händen hält.
// Gesichter bestehen aus wenigen breiten Flächen: Augen als Schlitze im Schatten, keine Pupillen.
import { eck, zus, band, spiegel, kasten, abb, lage } from './formen.js';

export const HAARE = { kurz: 'Kurz', lang: 'Lang', zopf: 'Zopf', irokese: 'Irokese', wild: 'Wild', glatze: 'Glatze' };
export const BAERTE = { kein: 'Ohne', schnurr: 'Schnurrbart', kurz: 'Kurz', lang: 'Lang', zoepfe: 'Geflochten' };
export const GESICHTER = { grimmig: 'Grimmig', ruhig: 'Ruhig', grinsend: 'Grinsend', wuetend: 'Wütend', klappe: 'Augenklappe', narbe: 'Narbe' };
export const KOPFTEILE = { ohne: 'Ohne', helm: 'Helm', topfhelm: 'Topfhelm', hoernerhelm: 'Hörnerhelm', kapuze: 'Kapuze', zauberhut: 'Zauberhut', federhut: 'Federhut', krone: 'Krone', stirnband: 'Stirnband' };

const D = (f, r, o = {}) => ({ f, r, ...o });
const S = 2.9; // Strichbreite
const L = (pts, b = S) => D(band(pts, b, { gerade: true, stumpf: true }), 'linie', { s: b });
const K = (...pts) => D(eck(...pts), 'linie', { s: 2.7 });
const sp2 = (f) => zus(f, spiegel(f));

// ---------------------------------------------------------------------------
// Gesicht von Mensch, Elf, Zwerg, Halbling und Dämon. Leicht nach links gedreht: Mitte bei x = -1.
// ---------------------------------------------------------------------------
const AUGEN = {
  grimmig: [K([-7.8, 4.6], [-2.4, 2.4], [-2.4, -0.4], [-7.2, 1.4]), K([0.8, 2.4], [6.2, 4.6], [7.8, 4], [7.6, 0.8], [0.8, -0.4])],
  wuetend: [K([-8, 6], [-2.2, 2.4], [-2.2, -0.8], [-7.4, 2.6]), K([0.8, 2.4], [6.6, 6], [8, 5.4], [7.6, 2], [0.8, -0.8])],
  ruhig: [K([-7.6, 2.2], [-2.4, 2.8], [-2.4, 0], [-7.4, -0.6]), K([0.8, 2.8], [6, 2.2], [7.6, 1.6], [7.4, -1], [0.8, 0])],
};
function gesicht(sp, o = {}) {
  const g = sp.gesicht, v = [], hoch = o.bart ? 1.2 : 0, a = AUGEN[g === 'ruhig' ? 'ruhig' : g === 'wuetend' ? 'wuetend' : 'grimmig'].map((d) => ({ ...d, f: lage(d.f, 0, hoch) }));
  if (g === 'klappe') v.push(a[0], K([-0.6, 4.6], [2.4, 12], [9.4, 12], [9.4, 1.2], [6.2, -2.6], [1.8, -2.2], [-0.2, 0.4]));
  else if (g === 'narbe') v.push(...a, K([2.6, 12], [5.6, 12], [6.6, -1.4], [4.8, -3.6], [3.4, -1])); // Narbe über dem rechten Auge
  else v.push(...a);
  if (o.ohneMund) return v;
  // Der Mund wird nach unten schmaler: links und rechts bleibt auch bei 28 mm genug Haut stehen
  if (g === 'grinsend') v.push(K([-5.2, -3.4], [-2.5, -5], [0.9, -5], [3.6, -3.2], [1.9, -6.7], [0.2, -7.8], [-2, -7.8], [-3.5, -6.7]));
  else if (g === 'wuetend') v.push(K([-4.2, -3.4], [2.6, -3.4], [1, -7.7], [-3, -7.7]));
  else if (g === 'ruhig') v.push(K([-3.7, -4.4], [2, -4.4], [1.3, -7.1], [-3.1, -7.1]));
  else v.push(K([-3.5, -4], [2, -4], [1.4, -6.8], [-3, -6.8]));
  return v;
}
const GESICHT = eck([-10.2, 9], [-10.4, 1], [-9.3, -5], [-4.6, -12.2], [1.4, -12.4], [6.8, -6.6], [8.7, 0.6], [8.4, 9], [-1, 12]);
const GLATZE = eck([-10.2, 1], [-10.4, 8], [-7, 13], [-0.6, 15], [6.2, 13.4], [9.8, 8], [9.8, 0.6], [7, -6.6], [1.4, -12.4], [-4.6, -12.4], [-9.3, -5]);
const HINTERKOPF = eck([-10.2, 1], [-10.4, 8], [-7, 13], [0, 15], [6.6, 13.4], [9.8, 8], [9.8, 0.6], [7.8, -5], [-7.8, -5]);
const NACKEN = eck([-6.4, -2], [6.4, -2], [7.4, -13], [-7.4, -13]);

// ---------------------------------------------------------------------------
// Haare und Bärte. m: Breitenfaktor des Kopfes
// ---------------------------------------------------------------------------
function haare(stil) {
  const o = [], v = (f, g, z = 42) => o.push({ z, nur: 'v', f, r: 'haar', g }), h = (f, d = [], g = [], z = 72) => o.push({ z: -5, zb: z, nur: 'h', f, r: 'haar', h: d, g });
  const glanz = [D(band([[-5, 12.4], [0.4, 13.6], [6.6, 11.2]], 3))];
  const kappe = eck([-11, 3.4], [-11.6, 9], [-7.6, 14.6], [0, 17], [7.8, 15], [12.2, 9], [12.4, -0.8], [9.6, -5.4], [7.6, -1.4], [7.4, 4.4], [5, 8.2], [-1, 10.2], [-6.8, 8.6]);
  const hinten = eck([-11, 0], [-11.6, 9], [-7.6, 14.6], [0, 17], [7.8, 15], [12.2, 9], [12.4, 1], [8.6, -4.8], [-8.6, -4.4], [-11, 1]);
  if (stil === 'glatze') return o;
  if (stil === 'kurz') { v(kappe, glanz); h(hinten, [L([[-4.4, 15], [-5, 1]]), L([[4.8, 15], [5.4, 1]])], [D(band([[-6.4, 9.6], [-7, 1]], 3.2)), D(band([[0, 13], [0, 0]], 3.2)), D(band([[7, 9.6], [7.8, 1]], 3.2))]); }
  if (stil === 'lang') {
    const maehne = eck([3, 11.6], [12, 14.4], [22, 12.4], [31, 5.4], [42, 2.4], [34.4, -1.6], [38.4, -9.4], [27, -5.4], [18, -2.4], [8, -4.4]);
    o.push({ z: -7, zb: 71, wind: 1, f: maehne, r: 'haar', b: [L([[14, 5], [24, 3.4], [33, -1.4]])], g: [D(band([[13.4, 8], [21, 6.4], [29, 1.4]], 3.4))] });
    v(eck([-11, 3.6], [-11.6, 9], [-7.6, 14.6], [0, 17], [7.8, 15], [12.2, 9], [12.6, -1], [10.6, -9], [6.6, -10.4], [7.6, -3], [7.4, 3.4], [5, 7.6], [-1, 9.8], [-6.8, 8.6]), glanz);
    h(eck([-11, 0], [-11.6, 9], [-7.6, 14.6], [0, 17], [7.8, 15], [12.4, 9], [13, -4], [9.4, -20], [4, -15.6], [0, -23], [-5, -15.6], [-10, -19], [-11.6, -6]), [L([[-3.6, 13], [-4.6, -12]]), L([[4.4, 13], [4.8, -12]])], [D(band([[-6.6, 9.6], [-8, -10]], 3.4)), D(band([[0, 13], [0, -14]], 3.4)), D(band([[7.4, 9.6], [8.6, -10]], 3.4))], 72.5);
  }
  if (stil === 'zopf') {
    const schweif = eck([3, 12], [8, 21.6], [17, 24], [25.4, 19], [29.6, 9], [28, -2], [32.6, -11], [22.6, -8.6], [18.6, 0], [18.4, 9], [14, 13], [9, 11]);
    o.push({ z: -7, zb: 71, wind: 1, f: schweif, r: 'haar', b: [], g: [D(band([[14.6, 18.6], [22, 12], [23.4, 0]], 3.6))] });
    v(kappe, glanz); h(hinten, [L([[-7, 14], [-1.6, 2]]), L([[7.4, 14], [2.6, 2]])], [D(band([[-7.6, 7], [-2, -2]], 3.2)), D(band([[8.4, 7], [2.8, -2]], 3.2))]);
  }
  if (stil === 'irokese') {
    o.push({ z: 43, zb: 73, f: eck([-4.4, 8.4], [-6, 15], [-3.6, 24], [-0.4, 19.6], [3.6, 27], [6, 20], [12.4, 23.4], [10.6, 14.4], [16, 13], [10.4, 7], [3.4, 11], [-0.8, 8.4]), r: 'haar', nur: undefined, g: [D(band([[-3.2, 12], [-3, 17.6]], 3.2)), D(band([[2.8, 14], [3.6, 20]], 3.2)), D(band([[8.4, 12], [9.8, 17]], 3.2))] });
  }
  if (stil === 'wild') {
    const zack = eck([-9.4, -2], [-16.4, 0], [-12.6, 5.6], [-16.6, 13], [-9.4, 13.4], [-8.6, 21], [-1.8, 17], [4.4, 23.4], [8, 16.6], [15.8, 19.4], [14, 10.8], [20.6, 7.4], [14.2, 2], [18.6, -6], [11.4, -7], [9.4, -13], [6, -8]);
    o.push({ z: 26.5, nur: 'v', f: zack, r: 'haar' });
    v(eck([-11.4, 1.4], [-12, 9], [-7.6, 14.8], [0, 17], [8, 15], [12.6, 9], [12.4, -6], [7.4, -9], [7.8, 1.4], [6, 8.6], [2.6, 7], [-0.6, 10.6], [-4, 7.2], [-7, 10.4]), glanz);
    h(zus(zack, hinten), [L([[-3.6, 15], [-5.4, 0]]), L([[4.4, 15], [6.4, 0]])], [D(band([[-6.4, 11], [-9, 1]], 3.4)), D(band([[0, 14], [0.4, 1]], 3.4)), D(band([[7.2, 11], [10, 1]], 3.4))]);
  }
  return o;
}
function bart(stil) {
  const P = [], T = (f, v, z = 45) => P.push({ z, nur: 'v', f, r: 'haar', v, g: stil === 'kurz' ? [] : [D(eck([-6.4, -10], [-3, -10], [-3, -20], [-5.4, -20])), D(eck([4.8, -10], [1.4, -10], [1.4, -20], [3.8, -20]))] });
  if (stil === 'schnurr') P.push({ z: 45, nur: 'v', f: eck([-0.9, -2.6], [2.8, -1.6], [6, -4.4], [9.4, -9.6], [4.2, -8], [-0.9, -6.2], [-6, -8], [-11.2, -9.6], [-7.8, -4.4], [-4.6, -1.6]), r: 'haar', l: 0.7 });
  if (stil === 'kurz') T(eck([-10.6, 0], [-7.6, -4.6], [-3.4, -3.6], [1.8, -3.6], [5.8, -4.8], [8.8, 0], [8, -8], [3.2, -15.6], [-4.8, -15.6], [-9.6, -8]));
  if (stil === 'lang') T(eck([-10.8, 0], [-7.6, -4.6], [-3.4, -3.6], [1.8, -3.6], [5.8, -4.8], [9, 0], [10, -10], [8.4, -21], [3.6, -27], [0, -36], [-4.8, -27], [-10, -21], [-11.6, -10]), [L([[-0.8, -17], [-0.6, -40]])]);
  if (stil === 'zoepfe') {
    T(eck([-10.8, 0], [-7.6, -4.6], [-3.4, -3.6], [1.8, -3.6], [5.8, -4.8], [9, 0], [10, -8], [8, -14], [-0.8, -17.4], [-9.6, -14], [-11.6, -8]));
    for (const s of [-1, 1]) { const x = -0.8 + s * 4.7; P.push({ z: 45.5, nur: 'v', f: eck([x - 4.2, -12], [x + 4.2, -12], [x + 3.8, -30], [x, -36.4], [x - 3.8, -30]), r: 'haar', v: [D(kasten(x - 6, -27.4, x + 6, -24.6), 'linie', { s: 2.8 })] }); }
  }
  return P;
}

// ---------------------------------------------------------------------------
// Kopfbedeckungen: am Menschen gezeichnet, a passt sie an andere Köpfe an { b Breite, y Verschiebung, je einzelne
// Verschiebungen, bk Breite der Kapuze } – die Augen müssen frei bleiben
// ---------------------------------------------------------------------------
function bedeckung(id, a = {}) {
  const P = [], q = (id === 'kapuze' && a.bk) || a.b || 1, dy = (a.je || {})[id] ?? a.y ?? 0, M = (f) => abb(f, ([x, y]) => [x * q, y + dy]), N = (l) => (l || []).map((d) => ({ ...d, f: M(d.f) }));
  const T = (z, zb, f, r, o = {}) => P.push({ z, zb, f: M(f), r, ...o, b: N(o.b), v: N(o.v), h: N(o.h) });
  const V = { nur: 'v' }, R = { nur: 'h' };
  if (id === 'helm' || id === 'hoernerhelm') {
    if (id === 'hoernerhelm') T(26.8, 3.5, sp2(eck([8, 16], [16, 19], [22, 25.4], [23, 35], [30, 25], [27.4, 13.6], [19, 7], [9, 6])), 'hell');
    const reif = D(eck([-15, 11.6], [15, 11.6], [15, 8.8], [-15, 8.8]), 'linie', { s: 2.8 });
    if (a.ohneNase) T(44, 0, eck([-11.6, 4.6], [-11.4, 11], [-7, 17], [0, 19.4], [7.6, 17.2], [12, 11], [12.2, 4.6]), 'metall', { ...V, b: [reif] });
    else T(44, 0, eck([-11.6, 5.4], [-11.4, 11], [-7, 17], [0, 19.4], [7.6, 17.2], [12, 11], [12.2, 5.4], [2.6, 5.4], [2.2, -2.4], [-3.8, -2.4], [-4.2, 5.4]), 'metall', { ...V, b: [reif] });
    T(0, 75, eck([-11.6, 11], [-7, 17], [0, 19.4], [7.6, 17.2], [12, 11], [12.4, -2], [13.8, -9.6], [-13.4, -9.6], [-12, -2]), 'metall', { ...R, b: [L([[-15, 7], [15, 7]])] });
  } else if (id === 'topfhelm') {
    T(43, 74.5, eck([-3, 15], [-6.4, 24], [-1, 31.6], [9.6, 34], [20, 29], [26, 15.4], [16, 20], [8.4, 20], [4, 14]), 'akzent');
    const topf = eck([-11, 2], [-11, 11], [-7, 16.6], [7, 16.6], [11, 11], [11, 2], [9, -10], [4, -13.6], [-4, -13.6], [-9, -10]);
    T(44, 0, topf, 'metall', { ...V, b: [K([-8.4, 5], [-1.4, 3.8], [-1.4, 0.8], [-8, 1.4]), K([8.4, 5], [1.4, 3.8], [1.4, 0.8], [8, 1.4]), D(kasten(-1.45, -20, 1.45, -3.4), 'linie', { s: 2.9 })] });
    T(0, 75, topf, 'metall', { ...R, b: [L([[-14, 4], [14, 4]])] });
  } else if (id === 'kapuze') {
    T(43, 0, eck([-10, 12], [10, 12], [10, 4.4], [6, 6.4], [-0.8, 7.2], [-7.6, 6.4], [-10, 4.4]), 'linie', { ...V, l: 0 });
    T(44, 0, eck([-1, 24], [7, 19.4], [14, 11.4], [16.4, -1], [15.6, -12], [10, -19], [2.4, -14], [7.6, -7], [8.8, 1], [6.6, 8.2], [-0.8, 12.4], [-8.2, 8.2], [-10.4, 1], [-9.2, -7], [-4, -14], [-10.6, -19], [-16.4, -12], [-17, -1], [-14.4, 11.4], [-7.4, 19]), 'stoff', V);
    T(0, 76, eck([-1, 24], [7, 19.4], [14, 11.4], [16.4, -1], [15.6, -12], [10, -19], [-10.6, -19], [-16.4, -12], [-17, -1], [-14.4, 11.4], [-7.4, 19]), 'stoff', { ...R, b: [L([[-1, 22], [1.6, 5], [0, -11]])] });
  } else if (id === 'zauberhut') {
    T(44, 74, eck([-9.6, 10], [-7.4, 20], [-4.4, 30], [1, 38.4], [9.6, 43.4], [20.4, 39.4], [12.4, 35.6], [8.6, 29], [9.4, 19], [10.6, 10]), 'stoff', { b: [D(eck([-16, 21], [16, 21], [16, 12], [-16, 12]), 'akzent', { l: 1 })] });
    T(44.5, 75, eck([-24, 6.4], [-11.6, 12.6], [0, 14], [12.4, 12.6], [25, 5.4], [12, 6.4], [0, 7.2], [-11, 6.4]), 'stoff');
  } else if (id === 'federhut') {
    T(42.5, 73, eck([5, 12], [9, 24], [17, 33], [31, 35], [27.4, 24], [20, 15.6], [12, 10]), 'akzent');
    T(44, 74, eck([-9.6, 9], [-9, 18], [-4.4, 21.8], [5.4, 21.2], [9.8, 17], [10.4, 9]), 'stoff');
    T(44.5, 75, eck([-23, 13], [-12, 12.6], [0, 14], [12, 12.4], [24, 5.4], [12, 6.2], [0, 7], [-13, 7.2]), 'stoff');
  } else if (id === 'krone') {
    T(44, 75, eck([-10.6, 7], [-12.8, 21], [-6, 15], [-0.6, 23.6], [5.4, 15], [13.6, 21], [11.2, 7]), 'metall');
  } else if (id === 'stirnband') {
    T(-6, 72.8, eck([8, 10], [18, 11], [28, 6.4], [22.6, 4], [26, -2.6], [16, 1], [8, 4.6]), 'akzent');
    T(44, 74, eck([-10.8, 11], [-0.6, 12.4], [11.4, 11], [11.8, 5], [-0.6, 6.4], [-10.8, 5]), 'akzent');
  }
  return P;
}

// ---------------------------------------------------------------------------
// Köpfe der Völker
// ---------------------------------------------------------------------------
/** Menschenähnlicher Kopf. o: ohr (rechtes Ohr), nase, breit (Breitenfaktor), a (Anpassung der Kopfbedeckung). */
function menschlich(sp, o = {}) {
  const P = [], zu = sp.kopf === 'topfhelm', kap = sp.kopf === 'kapuze', helm = ['helm', 'hoernerhelm', 'zauberhut', 'federhut'].includes(sp.kopf), haarstil = zu || kap || (helm && ['irokese', 'wild'].includes(sp.haar)) ? 'glatze' : sp.haar;
  const kahl = haarstil === 'glatze' || haarstil === 'irokese', q = o.breit || 1, B = (f) => abb(f, ([x, y]) => [x * q, y]);
  if (o.ohr && !zu && !kap) P.push({ z: 26, zb: 3, ohr: 1, f: o.ohr, r: 'haut' }); // immer unter den Waffen
  for (const t of haare(haarstil)) { if (helm && t.nur === 'v') continue; if (helm && t.nur === 'h' && haarstil !== 'lang') continue; P.push({ ...t, f: B(t.f) }); }
  P.push({ z: 40, nur: 'v', f: B(kahl ? GLATZE : GESICHT), r: 'haut', l: 0.9, v: zu ? [] : gesicht(sp, { ohneMund: o.ohneMund || (['helm', 'hoernerhelm'].includes(sp.kopf) && !o.nase) || ['schnurr', 'kurz', 'lang', 'zoepfe'].includes(sp.bart), bart: sp.bart !== 'kein' }).map((d) => ({ ...d, f: B(d.f) })) });
  P.push({ z: 0, zb: 70, nur: 'h', f: B(HINTERKOPF), r: kahl ? 'haut' : 'haar' }, { z: 0, zb: 69, nur: 'h', f: NACKEN, r: 'haut' });
  if (o.nase && !zu) P.push({ z: 46, nur: 'v', f: o.nase, r: 'haut', l: 0.9 });
  if (!zu) P.push(...bart(sp.bart).map((t) => ({ ...t, f: B(t.f) })));
  P.push(...bedeckung(sp.kopf, { b: q, ohneNase: !!o.nase, ...o.a }));
  return P;
}
// Köpfe, die geradeaus schauen (Ork, Goblin, Skelett, Troll): gerader Haaransatz, damit beide Augen frei bleiben
const ANSATZ = eck([-12, 4.4], [-11.6, 9], [-7.6, 14.6], [0, 17], [7.6, 14.6], [11.6, 9], [12, 4.4], [9.4, 8.2], [4.6, 9.8], [0, 8.6], [-4.6, 9.8], [-9.4, 8.2]);
const ANSATZ_WILD = eck([-12, 3.4], [-12, 9], [-7.6, 14.8], [0, 17], [7.6, 14.8], [12, 9], [12, 3.4], [9.2, 9], [6, 6.8], [3, 10.4], [0, 7], [-3, 10.4], [-6, 6.8], [-9.2, 9]);
/** Haare und Kopfbedeckung auf einem Kopf mit eigener Form. a: { b Breite, y Verschiebung, hy Verschiebung der Haare }. */
const oben = (sp, a) => {
  const P = [], zu = ['topfhelm', 'kapuze'].includes(sp.kopf), helm = ['helm', 'hoernerhelm', 'zauberhut', 'federhut'].includes(sp.kopf), hy = a.hy ?? a.y;
  const H = (f) => abb(f, ([x, y]) => [x * a.b, y + hy]), D2 = (l) => (l || []).map((d) => ({ ...d, f: H(d.f) }));
  if (!zu && !(helm && ['irokese', 'wild'].includes(sp.haar))) for (const t of haare(sp.haar)) {
    if (helm && (t.nur === 'v' || (t.nur && sp.haar !== 'lang'))) continue;
    P.push({ ...t, f: H(t.nur === 'v' && t.z === 42 ? (sp.haar === 'wild' ? ANSATZ_WILD : ANSATZ) : t.f), b: D2(t.b), v: D2(t.v), h: D2(t.h), g: D2(t.g) });
  }
  return [...P, ...bedeckung(sp.kopf, a)];
};

const KOPF = {
  mensch: (sp) => menschlich(sp),
  halbling: (sp) => menschlich(sp, { breit: 1.06, ohr: zus(eck([-8, 3.4], [-15.6, 7.6], [-13, -2.6], [-8, -4]), eck([8.4, 3.4], [16.4, 7.6], [13.8, -2.6], [8.4, -4])) }),
  elf: (sp) => menschlich(sp, { breit: 0.95, ohr: zus(eck([-7, 5], [-15, 8.6], [-26, 16], [-18.4, 2.6], [-12.4, -3], [-7, -4.4]), eck([7.6, 5], [16, 8.6], [27.4, 16], [19.6, 2.6], [13.6, -3], [7.6, -4.4])) }),
  zwerg: (sp) => menschlich(sp, { breit: 1.26, nase: sp.bart === 'kein' ? null : eck([-3.4, 3], [1.4, 3], [3.6, -3.6], [0.8, -6.4], [-2.8, -6.4], [-5.6, -3.6]) }),
  daemon(sp) {
    const P = menschlich(sp, { ohr: zus(eck([-8, 3], [-20, 9.4], [-14.4, -2], [-8, -4]), eck([8.4, 3], [21, 9.4], [15.4, -2], [8.4, -4])) });
    if (!['topfhelm', 'kapuze', 'hoernerhelm', 'zauberhut', 'federhut'].includes(sp.kopf)) P.push({ z: 43.5, zb: 74, f: sp2(eck([3.4, 12.4], [6, 18.6], [12.4, 21.6], [16.6, 28], [16, 38.6], [23.4, 30.4], [23.6, 19.8], [17.4, 13], [9.4, 8.6])), r: 'hell' });
    return P;
  },
  ork(sp) {
    const P = [], zu = sp.kopf === 'topfhelm', a = { b: 1.16, y: 2.6, bk: 1.36, je: { helm: 5.8, hoernerhelm: 5.8, stirnband: 4.8 }, ohneNase: true };
    if (!zu && sp.kopf !== 'kapuze') P.push({ z: 26, zb: 3, ohr: 1, f: zus(eck([-9, 10.6], [-25, 15.4], [-20.6, 3], [-10, -3]), eck([9, 10.6], [25, 15.4], [20.6, 3], [10, -3])), r: 'haut' });
    const auge = eck([-10.8, 8.6], [-2.6, 5], [-2.8, 1.2], [-9.6, 3.8]), hauer = eck([-10.2, -11.4], [-5.6, -11.4], [-5.8, -5], [-7.2, 0.4], [-10, -0.6]), rahmen = eck([-12.8, -13], [-3.2, -13], [-3.4, -4], [-5.2, 2.6], [-12.6, 1.8]);
    P.push({ z: 40, nur: 'v', f: eck([-6, 16], [6, 16], [10.6, 12], [12, 5], [13.4, -1], [12.8, -9.6], [7.6, -15.4], [-7.6, -15.4], [-12.8, -9.6], [-13.4, -1], [-12, 5], [-10.6, 12]), r: 'haut', v: zu ? [] : [
      K([-13.4, 13], [-2, 8], [2, 8], [13.4, 13], [13.4, 2], [2.6, 0.6], [2.6, 5], [-2.6, 5], [-2.6, 0.6], [-13.4, 2]), K([-13.4, -5.6], [13.4, -5.6], [11.4, -10.6], [-11.4, -10.6]), D(sp2(rahmen), 'linie'),
      D(auge, 'hell', { s: 2.7 }), ...(sp.gesicht === 'klappe' ? [K([-1, 10], [13, 11], [13, 1.4], [2, 1.8])] : [D(spiegel(auge), 'hell', { s: 2.7 })]), D(sp2(hauer), 'hell', { s: 3 }), ...(sp.gesicht === 'narbe' ? [L([[-3.4, 17], [-7.4, 8], [-6, 1]], 2.8)] : []), ...(sp.gesicht === 'wuetend' ? [K([-6.4, -4.6], [6.4, -4.6], [6.4, -12], [-6.4, -12])] : [])] });
    P.push({ z: 0, zb: 70, nur: 'h', f: eck([-6, 16], [6, 16], [10.6, 12], [12.4, 4], [12.4, -6], [-12.4, -6], [-12.4, 4], [-10.6, 12]), r: 'haut' });
    if (sp.haar === 'zopf' && ['ohne', 'stirnband', 'krone'].includes(sp.kopf)) { // Schopf mit Ring
      P.push({ z: 41, zb: 73, f: eck([-3.6, 21], [-6.4, 26], [-4.6, 32], [-1.4, 36], [1, 30.6], [6, 28.6], [14, 29.6], [10, 24.4], [4.2, 21]), r: 'haar' }, { z: 42, zb: 74, f: eck([-5, 23.6], [5.2, 23.6], [5, 13.6], [-4.8, 13.6]), r: 'metall' });
      P.push(...bedeckung(sp.kopf, a));
    } else P.push(...oben(sp, a));
    if (!zu && sp.bart !== 'kein' && sp.bart !== 'schnurr') P.push({ z: 39, nur: 'v', f: eck([-11, -8], [11, -8], [8, sp.bart === 'kurz' ? -18 : -24], [3.6, sp.bart === 'kurz' ? -22 : -30], [0, sp.bart === 'kurz' ? -19 : -26], [-3.6, sp.bart === 'kurz' ? -23 : -33], [-8, sp.bart === 'kurz' ? -18 : -24]), r: 'haar' });
    return P;
  },
  goblin(sp) {
    const P = [], zu = sp.kopf === 'topfhelm', a = { b: 1.12, y: 3.4, hy: 1.6, bk: 1.36, je: { topfhelm: -1.4, kapuze: -1.4 }, ohneNase: true };
    if (!zu && sp.kopf !== 'kapuze') P.push({ z: 26, zb: 3, ohr: 1, f: sp2(eck([8, 6.4], [20, 8], [34, 14.4], [26.4, 2], [17.4, -4], [9, -5])), r: 'haut' });
    const auge = eck([-10, 6.6], [-3.4, 3.4], [-3.8, 0.4], [-9, 2.4]), breit = ['grinsend', 'wuetend', 'klappe'].includes(sp.gesicht);
    P.push({ z: 40, nur: 'v', f: eck([-5, 12], [5, 12], [11, 8.4], [13.4, 2.4], [11.6, -5], [5, -12.6], [-5, -12.6], [-11.6, -5], [-13.4, 2.4], [-11, 8.4]), r: 'haut', v: zu ? [] : [
      K([-12, 9.8], [-1.8, 5.4], [1.8, 5.4], [12, 9.8], [11.4, 0.6], [2.6, -1.6], [-2.6, -1.6], [-11.4, 0.6]), D(auge, 'hell', { s: 2.4 }), ...(sp.gesicht === 'klappe' ? [] : [D(spiegel(auge), 'hell', { s: 2.4 })]),
      K([-9, breit ? -4.4 : -6.6], [9, breit ? -4.4 : -6.6], [5, -10.6], [-5, -10.6]), ...(breit ? [D(sp2(eck([-7.4, -4.4], [-3.4, -4.4], [-4.8, -9.4])), 'hell', { s: 2.4 })] : [])] });
    if (!zu) P.push({ z: 46, nur: 'v', f: eck([-2.4, 5], [2.4, 5], [4, -3], [0.8, -8.4], [-3, -4.4]), r: 'haut', l: 0.7 });
    P.push({ z: 0, zb: 70, nur: 'h', f: eck([-5, 12], [5, 12], [11, 8], [13, 1], [9, -7], [-9, -7], [-13, 1], [-11, 8]), r: 'haut' });
    P.push(...oben(sp, a), ...(zu || ['kein', 'schnurr'].includes(sp.bart) ? [] : bart(sp.bart).map((t) => ({ ...t, z: 39, f: lage(t.f, 0.8, -3) }))));
    return P;
  },
  skelett(sp) {
    const P = [], zu = sp.kopf === 'topfhelm', g = sp.gesicht, a = { b: 1, y: 1.2, ohneNase: true };
    const auge = g === 'ruhig' ? eck([-8.4, 5], [-2.7, 5], [-2.7, -1], [-7.8, -1]) : eck([-9, 6.2], [-2.7, 3.2], [-2.5, -1.2], [-8.2, -1.4]);
    P.push({ z: 40, nur: 'v', f: eck([-6.6, 13.6], [0, 15], [6.6, 13.6], [10.6, 8.4], [10.6, 0.4], [8.8, -3.4], [8.4, -14.4], [-8.4, -14.4], [-8.8, -3.4], [-10.6, 0.4], [-10.6, 8.4]), r: 'haut', v: zu ? [] : [
      D(sp2(auge), g === 'wuetend' ? 'akzent' : 'linie', { s: 4 }), K([-2.5, -6.6], [2.5, -6.6], [0, -1.8]), D(sp2(kasten(-4.2, -17, -1.5, -9.4)), 'linie', { s: 2.7 }),
      ...(g === 'klappe' ? [K([-9, 12], [-6, 14], [3, 6.4], [9.4, 6.4], [9.4, -1.6], [1.6, -1.6], [0, 4.6])] : []), ...(g === 'narbe' ? [L([[4.6, 16], [2, 10], [5, 6]], 2.8)] : [])] });
    P.push({ z: 0, zb: 70, nur: 'h', f: eck([-6.6, 13.6], [0, 15], [6.6, 13.6], [10.4, 8.4], [10.4, 0.6], [6, -5], [-6, -5], [-10.4, 0.6], [-10.4, 8.4]), r: 'haut', h: [L([[-2.6, 16], [0.6, 8], [-2, 1]])] }, { z: 0, zb: 69, nur: 'h', f: kasten(-3.4, -14, 3.4, -2), r: 'haut' });
    P.push(...oben(sp, a), ...(zu ? [] : bart(sp.bart === 'schnurr' ? 'kein' : sp.bart).map((t) => ({ ...t, z: 39, f: lage(t.f, 0.8, -1.4) }))));
    return P;
  },
  echse(sp) {
    const P = [], zu = sp.kopf === 'topfhelm', kap = sp.kopf === 'kapuze', a = { b: 1.04, y: 4.4, bk: 1.38, je: { topfhelm: 0, kapuze: 0, stirnband: 6 }, ohneNase: true };
    if (!zu && !kap) P.push({ z: 25, zb: 3, ohr: 1, f: sp2(eck([6, 12], [14, 21], [15.4, 13], [26, 14], [19.4, 5.6], [26.4, -3], [16.4, -4.4], [15, -13.4], [6, -9])), r: 'akzent' });
    const boese = !['ruhig', 'grinsend'].includes(sp.gesicht), auge = boese && sp.kopf === 'ohne' ? eck([-10.4, 8.2], [-2.4, 5], [-2.6, 1.4], [-9.4, 3.8]) : eck([-10.2, 6.2], [-2.4, 5.4], [-2.6, 1.6], [-9.6, 2.2]);
    P.push({ z: 40, nur: 'v', f: eck([-5.4, 13.6], [5.4, 13.6], [10.8, 9], [11, 1.4], [8, -5], [7.4, -12.4], [3.6, -16.4], [-3.6, -16.4], [-7.4, -12.4], [-8, -5], [-11, 1.4], [-10.8, 9]), r: 'haut', v: zu ? [] : [
      K([-12.4, boese ? 12 : 9.6], [-2.4, 8], [-2.6, -1.4], [-11.6, 0.6]), K([12.4, boese ? 12 : 9.6], [2.4, 8], [2.6, -1.4], [11.6, 0.6]), D(sp2(auge), 'hell', { s: 2.7 }), D(sp2(eck([-5.4, -6], [-1.8, -7.4], [-1.8, -10.2], [-5.4, -9.4])), 'linie', { s: 2.7 }), ...(sp.gesicht !== 'ruhig' ? [D(sp2(eck([-6.6, -11], [-3.4, -12.6], [-5.6, -18.4])), 'hell', { s: 2.7 })] : [])] });
    P.push({ z: 0, zb: 70, nur: 'h', f: eck([-5.4, 13.6], [5.4, 13.6], [10.8, 9], [10.8, 0], [7.6, -7], [-7.6, -7], [-10.8, 0], [-10.8, 9]), r: 'haut' });
    if (['ohne', 'stirnband'].includes(sp.kopf)) P.push({ z: 42, zb: 72, f: eck([-3.6, 7], [-4.4, 16], [-0.6, 26.4], [3.4, 19], [5, 11], [3.6, 7]), r: 'akzent' });
    P.push(...bedeckung(sp.kopf, a));
    return P;
  },
  troll(sp) {
    const P = [], zu = sp.kopf === 'topfhelm', a = { b: 1.12, y: 2.2, bk: 1.36, je: { topfhelm: 0.6, kapuze: 0.6, helm: 4.4, hoernerhelm: 4.4, stirnband: 4 }, ohneNase: true };
    if (!zu && sp.kopf !== 'kapuze') P.push({ z: 26, zb: 3, ohr: 1, f: sp2(eck([9, 7], [21, 9.4], [30, 5.4], [24, 0.6], [17, -4.4], [9, -4])), r: 'haut' });
    const auge = eck([-9.4, 7], [-4.2, 5.4], [-4.4, 2.8], [-8.8, 3.8]), hauer = eck([-9.4, -12.4], [-5, -12.4], [-5.4, -6], [-7.4, -1.6], [-9.6, -3]);
    P.push({ z: 40, nur: 'v', f: eck([-5.6, 14.4], [5.6, 14.4], [10.8, 10], [12, 3], [13.4, -5], [11, -14], [5, -17], [-5, -17], [-11, -14], [-13.4, -5], [-12, 3], [-10.8, 10]), r: 'haut', v: zu ? [] : [
      K([-12, 10.4], [-2.6, 7.8], [-2.8, 1.2], [-11.6, 1.6]), K([12, 10.4], [2.6, 7.8], [2.8, 1.2], [11.6, 1.6]), D(auge, 'hell', { s: 2 }), ...(sp.gesicht === 'klappe' ? [] : [D(spiegel(auge), 'hell', { s: 2 })]),
      K([-12.6, -6.4], [12.6, -6.4], [10, -12.4], [-10, -12.4]), D(sp2(eck([-11.6, -14], [-3, -14], [-3.4, -5], [-6, 0], [-11.8, -1])), 'linie'), D(sp2(hauer), 'hell', { s: 2.4 }), ...(sp.gesicht === 'narbe' ? [L([[7, 14], [4.6, 9], [7, 0]], 2)] : [])] });
    if (!zu) P.push({ z: 46, nur: 'v', f: eck([-2.6, 7], [2.6, 7], [5.4, -4], [3, -7.4], [-3, -7.4], [-5.4, -4]), r: 'haut' });
    P.push({ z: 0, zb: 70, nur: 'h', f: eck([-5.6, 14.4], [5.6, 14.4], [10.8, 10], [12.4, 2], [11, -8], [-11, -8], [-12.4, 2], [-10.8, 10]), r: 'haut', h: [L([[-13, 0], [-4, -2.4], [4, -2.4], [13, 0]], 2.2)] });
    P.push(...oben(sp, a));
    if (!zu && sp.bart !== 'kein' && sp.bart !== 'schnurr') P.push({ z: 39, nur: 'v', f: eck([-10, -10], [10, -10], [7, sp.bart === 'kurz' ? -20 : -27], [0, sp.bart === 'kurz' ? -23 : -34], [-7, sp.bart === 'kurz' ? -20 : -27]), r: 'haar' });
    return P;
  },
  minotaurus(sp) {
    const P = [], zu = sp.kopf === 'topfhelm', a = { b: 0.98, y: 1.6, ohneNase: true }, boese = !['ruhig', 'grinsend'].includes(sp.gesicht);
    P.push({ z: 26, zb: 3, ohr: 1, f: sp2(eck([8, 5], [20, 4.4], [26, -2.4], [18, -4], [8, -2])), r: 'haut' });
    if (sp.kopf !== 'hoernerhelm') P.push({ z: 27, zb: 3.5, ohr: 1, f: sp2(eck([6, 14.4], [17, 16.4], [25, 22], [27.4, 34], [35, 22], [31, 11], [20, 5.6], [7, 5])), r: 'hell' });
    P.push({ z: 40, nur: 'v', f: eck([-6, 15], [6, 15], [10.6, 10], [9.6, 1], [7, -6], [-7, -6], [-9.6, 1], [-10.6, 10]), r: 'haut', v: zu ? [] : [K([-11.4, boese ? 11 : 9], [-2.4, 7], [-2.6, -0.6], [-10.4, 0.2]), K([11.4, boese ? 11 : 9], [2.4, 7], [2.6, -0.6], [10.4, 0.2]), D(sp2(boese ? eck([-9, 6.8], [-3.8, 4.8], [-4, 1.8], [-8.4, 3]) : eck([-8.8, 5.4], [-3.8, 5], [-4, 1.8], [-8.4, 2.2])), 'hell', { s: 2 })] });
    if (!zu) {
      // Nüstern außen tief, innen hoch – andersherum sähe die Schnauze aus wie ein zweites Gesicht
      P.push({ z: 43, nur: 'v', f: eck([-5.4, -3.6], [5.4, -3.6], [7.6, -9.6], [10, -15], [7, -20.8], [-7, -20.8], [-10, -15], [-7.6, -9.6]), r: 'hell', v: [D(sp2(eck([-7.6, -16.6], [-6.4, -13.2], [-2.4, -11.8], [-2.4, -14.4], [-4.8, -17.4])), 'linie', { s: 2.4 })] });
    }
    if (['ohne', 'stirnband', 'krone'].includes(sp.kopf)) P.push({ z: 42, zb: 71, f: eck([-7.4, 16], [-3, 21], [0, 17.4], [4, 21.4], [7.4, 16], [7, 8.6], [0, 5.6], [-7, 8.6]), r: 'haar' });
    P.push({ z: 0, zb: 70, nur: 'h', f: eck([-6, 15], [6, 15], [10.6, 10], [11, 0], [9, -9], [-9, -9], [-11, 0], [-10.6, 10]), r: 'haut' }, { z: 0, zb: 70.5, nur: 'h', f: eck([-4.4, 16], [4.4, 16], [5, 2], [3, -8], [0, -12], [-3, -8], [-5, 2]), r: 'haar' });
    P.push(...bedeckung(sp.kopf === 'hoernerhelm' ? 'hoernerhelm' : sp.kopf, a));
    if (!zu && sp.bart !== 'kein' && sp.bart !== 'schnurr') P.push({ z: 39, nur: 'v', f: eck([-7, -14], [7, -14], [5, sp.bart === 'kurz' ? -25 : -30], [0, sp.bart === 'kurz' ? -28 : -37], [-5, sp.bart === 'kurz' ? -25 : -30]), r: 'haar' });
    return P;
  },
  golem(sp) {
    const boese = !['ruhig', 'grinsend'].includes(sp.gesicht), auge = boese ? eck([-10, 3.4], [-3.8, 1], [-4.2, -1.8], [-9.4, -0.4]) : eck([-9.8, 1.4], [-3.8, 1.4], [-3.8, -1.4], [-9.8, -1.4]), hoehle = boese ? eck([-13, 7], [-1.7, 2.8], [-2, -4.2], [-12.4, -2.4]) : eck([-13, 3.8], [-1.6, 3.8], [-1.6, -3.8], [-13, -3.8]);
    const kf = eck([-11, 13.4], [-3, 15.4], [8, 14], [13, 8], [13.4, -5], [9.4, -14], [-8, -14.4], [-13, -7], [-13.4, 7]);
    const P = [{ z: 40, zb: 70, f: kf, r: 'haut', v: [D(sp2(hoehle), 'linie'), D(sp2(auge), 'akzent', { s: 2.4 }), L([[-7, -8.8], [7, -8.8]], 2.4)], h: [L([[-5, 16], [-1.4, 6], [-7, -2]], 2.4)] }];
    if (!['topfhelm', 'helm', 'hoernerhelm'].includes(sp.kopf)) P.push({ z: 41, zb: 71, f: eck([-13.6, 7], [-11.4, 15], [-3, 18], [6, 16.4], [2.6, 10], [-3, 12.4], [-7, 7]), r: 'haar' });
    if (['krone', 'helm', 'hoernerhelm', 'stirnband', 'topfhelm'].includes(sp.kopf)) P.push(...bedeckung(sp.kopf, { b: 1.2, y: 0, ohneNase: true }));
    return P;
  },
};

/** Teile des Kopfs in Kopfkoordinaten. */
export function kopfTeile(sp) {
  return (KOPF[sp.volk] || KOPF.mensch)(sp);
}
