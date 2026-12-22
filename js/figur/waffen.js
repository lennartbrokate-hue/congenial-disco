// waffen.js – Waffen und Gegenstände für die Hände. Jede liegt mit dem Griff bei (0,0) und zeigt nach oben;
// figur.js dreht sie in die Hand. Rollen: metall, leder (Griff, Holz), akzent, hell.
// b: fest = Teile [{ f, r, l?, b?: Details }], unten = wie weit der Schaft unter die Hand reicht.
import { zus, loch, eck, rund, ell, kasten, band, sym, lage, spiegel, stern } from './formen.js';
import { emblem } from './embleme.js';

const schaft = (y0, y1, b = 4.6) => kasten(-b / 2, y0, b / 2, y1, b / 2.4);
const griff = (y0 = -8.5, y1 = 4) => ({ f: kasten(-2.5, y0, 2.5, y1, 1.6), r: 'leder' });
const knauf = (y = -10, r = 3.7) => ({ f: ell(0, y, r), r: 'akzent' });
const parier = (b = 10, y = 5.2, h = 4.8) => ({ f: kasten(-b, y - h / 2, b, y + h / 2, 2.1), r: 'akzent' });
const klinge = (b, L, y0 = 6, spitz = 9) => ({
  f: sym([0, y0 + L, 1], [b * 0.62, y0 + L - spitz * 0.55], [b, y0 + L - spitz], [b, y0, 1], [0, y0, 1]), r: 'metall',
  b: [{ f: band([[0, y0 + 4], [0, y0 + L - spitz - 5]], 2, { gerade: true }), r: 'linie', min: 1.7 }],
});
const flammeF = (x, y, s) => lage(rund([0.5, 15, 1], [3.4, 7.5], [7, 2.5], [5.6, -4.8], [0, -7.4], [-5.8, -4.8], [-6.8, 1.6], [-5, 7.4, 1], [-2.6, 3.6], [-1.6, 9]), x, y, 0, s);

export const WAFFEN = {
  keine: { label: 'Keine', teile: () => [] },
  schwert: { label: 'Schwert', teile: () => [klinge(3.9, 46), griff(), parier(), knauf()] },
  saebel: { label: 'Säbel', teile: () => [
    { f: rund([-2.6, 6, 1], [-4, 18], [-2.6, 32], [2.6, 43], [10.5, 50.5, 1], [9.4, 38], [6.6, 27], [4.6, 16], [3.4, 6, 1]), r: 'metall', b: [{ f: band([[1.4, 14], [2, 26], [5, 37]], 1.9), r: 'linie', min: 1.7 }] },
    griff(), parier(7.4), knauf(-9.6, 3.3)] },
  hackmesser: { label: 'Hackmesser', teile: () => [
    { f: rund([-4, 6, 1], [-6, 18], [-6.6, 34], [-5.6, 44, 1], [1.5, 47], [8, 45.5, 1], [5.6, 40.5, 1], [8.6, 35.5, 1], [6.4, 30.5, 1], [6.6, 18], [3.6, 6, 1]), r: 'metall', b: [{ f: ell(0.4, 38.5, 2), r: 'linie', min: 2 }] },
    griff(-9, 7)] },
  dolch: { label: 'Dolch', teile: () => [klinge(3.5, 24, 5, 9), griff(-6.5), parier(7, 4.6, 4.4), knauf(-7.6, 3)] },
  axt: { label: 'Axt', teile: () => [
    { f: schaft(-20, 42), r: 'leder' },
    { f: rund([2.6, 37.5, 1], [-3, 39.5], [-9, 43], [-14.5, 46.5, 1], [-18, 36], [-16.4, 23.5, 1], [-10, 26.5], [-4, 28.6], [2.6, 28, 1]), r: 'metall', b: [{ f: band([[-12.4, 40.6], [-14, 34.6], [-12.8, 28.8]], 1.9), r: 'linie', min: 1.7 }] },
    { f: kasten(-3.6, 26.6, 4.4, 39, 1.4), r: 'akzent' }] },
  doppelaxt: { label: 'Doppelaxt', teile: () => {
    const bl = rund([2, 38, 1], [8, 40.4], [16.6, 47.5, 1], [20.2, 35.5], [16.6, 22.5, 1], [8, 28.6], [2, 30.4, 1]);
    return [{ f: schaft(-24, 47), r: 'leder' }, { f: zus(bl, spiegel(bl)), r: 'metall', b: [{ f: zus(band([[14.8, 41.6], [16.4, 35.2], [14.8, 28]], 1.9), band([[-14.8, 41.6], [-16.4, 35.2], [-14.8, 28]], 1.9)), r: 'linie', min: 1.7 }] }, { f: kasten(-4.2, 28.4, 4.2, 40.4, 1.6), r: 'akzent' }];
  } },
  hammer: { label: 'Kriegshammer', teile: () => [
    { f: schaft(-22, 36), r: 'leder' },
    { f: kasten(-14, 30, 14, 47.5, 2.4), r: 'metall', b: [{ f: zus(kasten(-9.4, 29, -7.4, 49), kasten(7.4, 29, 9.4, 49)), r: 'linie', min: 1.7 }, { f: ell(0, 38.8, 4), r: 'akzent', l: 0.8, min: 1.7 }] }] },
  keule: { label: 'Keule', teile: () => [
    { f: sym([0, 48], [6.2, 45], [8.6, 36], [6.4, 24], [3.6, 10], [2.9, -8], [0, -10.4]), r: 'leder', b: [{ f: zus(band([[-5.4, 22], [5.6, 25.4]], 2.2), band([[-6.8, 29.2], [7.2, 32.6]], 2.2)), r: 'linie', min: 1.7 }] },
    { f: zus(eck([7, 42.6], [15, 45.4], [7.8, 36.6]), eck([-7, 41.6], [-15, 42.6], [-8, 35]), eck([-3.4, 45.6], [0.8, 56], [4, 45.4])), r: 'hell' }] },
  streitkolben: { label: 'Streitkolben', teile: () => [
    { f: schaft(-17, 33), r: 'leder' },
    { f: stern(0, 38, 14.4, 8.6, 8), r: 'metall', b: [{ f: ell(0, 38, 4.4), r: 'akzent', l: 0.8, min: 1.7 }] }] },
  speer: { label: 'Speer', lang: true, teile: (u) => [
    { f: schaft(-u, 50, 4.4), r: 'leder' },
    { f: rund([0, 71, 1], [5.4, 60.5], [5, 53], [2.4, 48.5, 1], [-2.4, 48.5, 1], [-5, 53], [-5.4, 60.5]), r: 'metall', b: [{ f: band([[0, 53], [0, 63.5]], 1.9, { gerade: true }), r: 'linie', min: 1.7 }] },
    { f: rund([-3.4, 49.5, 1], [3.4, 49.5, 1], [5.6, 41.5], [2.4, 38.5, 1], [0, 42], [-2.4, 38.5, 1], [-5.6, 41.5]), r: 'akzent' }] },
  hellebarde: { label: 'Hellebarde', lang: true, teile: (u) => [
    { f: schaft(-u, 46, 4.6), r: 'leder' },
    { f: zus(eck([0, 71], [3.8, 56], [3.8, 44], [-3.8, 44], [-3.8, 56]), rund([-2, 54, 1], [-9, 56], [-15.6, 60.5, 1], [-18.4, 50], [-15, 38.5, 1], [-8.4, 43], [-2, 44, 1]), eck([2, 53.5], [14.6, 49.2], [2, 44.6])), r: 'metall', b: [{ f: band([[-13.4, 55], [-14.8, 49.4], [-13, 43.4]], 1.9), r: 'linie', min: 1.7 }] }] },
  sense: { label: 'Sense', lang: true, teile: (u) => [
    { f: schaft(-u, 54, 4.6), r: 'leder' },
    { f: rund([4, 58, 1], [-6, 58.5], [-19, 53.5], [-30, 41], [-34, 30, 1], [-25, 39.6], [-14, 46], [4, 48.5, 1]), r: 'metall' },
    { f: kasten(-3.8, 46.4, 5, 59.6, 1.6), r: 'akzent' }] },
  stab: { label: 'Zauberstab', lang: true, teile: (u) => [
    { f: zus(band([[0, -u + 1], [0.6, 6], [-0.4, 26], [0, 40]], 4.8), band([[0, 39], [-7.2, 43.4], [-9.4, 52.4], [-4.6, 61.4], [3.2, 63]], (t) => 4.8 - t * 1.6), band([[0, 39], [6.4, 42.6], [8.4, 49]], (t) => 4.6 - t * 1.4)), r: 'leder' },
    { f: rund([0, 60.6, 1], [5.4, 53], [0, 45, 1], [-5.4, 53]), r: 'akzent', b: [{ f: eck([-0.6, 57], [-3, 53], [-0.8, 50.4]), r: 'hell', min: 2 }] }] },
  grossschwert: { label: 'Großschwert', zwei: true, teile: () => [klinge(5.2, 62, 9, 11), { f: kasten(-2.7, -17, 2.7, 8, 1.8), r: 'leder', b: [{ f: zus(kasten(-3, -6.6, 3, -4.6), kasten(-3, -1, 3, 1)), r: 'linie', min: 1.7 }] }, parier(13, 8, 5.4), knauf(-18, 4.4)] },
  bogen: { label: 'Bogen', bogen: true, teile: () => [
    { f: band([[-9.6, 41], [-9.6, -41]], 1.9, { gerade: true, stumpf: true }), r: 'linie', l: 0 },
    { f: band([[-11.6, 45], [-7.6, 38], [1.2, 24], [3.2, 8], [0, 0], [3.2, -8], [1.2, -24], [-7.6, -38], [-11.6, -45]], (t) => 3.4 + 3 * Math.sin(Math.PI * t)), r: 'leder' },
    { f: kasten(-1.4, -7, 4.4, 7, 1.6), r: 'akzent' }] },
  armbrust: { label: 'Armbrust', quer: true, teile: () => [
    { f: rund([-2.8, -24, 1], [2.8, -24, 1], [4.4, -10], [3.6, 4], [3.6, 33, 1], [-3.6, 33, 1], [-3.6, 4], [-4.4, -10]), r: 'leder', b: [{ f: band([[0, 6], [0, 27]], 2, { gerade: true }), r: 'linie', min: 1.7 }] },
    { f: band([[-23, 17.5], [-16, 26.4], [0, 31], [16, 26.4], [23, 17.5]], (t) => 4.4 + 3 * Math.sin(Math.PI * t)), r: 'metall' },
    { f: eck([0, 46], [5, 34], [-5, 34]), r: 'metall' }] },
  fackel: { label: 'Fackel', teile: () => [
    { f: sym([0, 27], [4.4, 26, 1], [2.7, 8], [2.4, -11, 1], [0, -12]), r: 'leder' },
    { f: flammeF(0, 34, 1.24), r: 'akzent', b: [{ f: flammeF(0, 31.4, 0.6), r: 'hell', min: 2 }] }] },
  banner: { label: 'Banner', lang: true, banner: true, teile: (u, sp) => {
    const tuch = rund([-3, 57, 1], [-12, 59], [-22, 56.4], [-32, 58.6, 1], [-31, 42], [-32.4, 27, 1], [-25, 30.6, 1], [-17.6, 24.4, 1], [-10.4, 29.8, 1], [-3, 24.6, 1]);
    const e = emblem(sp.emblem, -17.4, 43, 9.4);
    return [{ f: schaft(-u, 64, 4.6), r: 'leder' }, { f: ell(0, 66, 4.2), r: 'metall' }, { f: tuch, r: 'stoff', b: e ? [{ f: e, r: 'hell' }] : [] }];
  } },
};

/** Was die zweite Hand halten kann. schild: vor dem Körper; Rückseite in Leder mit Griff. */
export const NEBEN = {
  keine: { label: 'Nichts' },
  rundschild: { label: 'Rundschild', schild: true },
  wappenschild: { label: 'Wappenschild', schild: true },
  turmschild: { label: 'Turmschild', schild: true },
  schwert: { label: 'Schwert', waffe: 'schwert' },
  axt: { label: 'Axt', waffe: 'axt' },
  dolch: { label: 'Dolch', waffe: 'dolch' },
  fackel: { label: 'Fackel', waffe: 'fackel' },
  laterne: { label: 'Laterne', teile: () => [
    { f: loch(ell(0, -4, 7.4, 6.8), ell(0, -4, 3.4, 3)), r: 'leder' },
    { f: zus(kasten(-9, -11, 9, -6.6, 1.4), kasten(-9, -30, 9, -25.6, 1.4)), r: 'metall' },
    { f: kasten(-7.4, -25.8, 7.4, -10.8, 1.4), r: 'akzent', b: [{ f: ell(0, -18.6, 3.4, 4.6), r: 'hell', min: 2 }] }] },
  buch: { label: 'Zauberbuch', teile: (sp) => {
    const e = emblem(sp.emblem === 'kein' ? 'stern' : sp.emblem, 1.4, 4, 5.4);
    return [{ f: kasten(-9.4, -8, 11.6, 17, 2), r: 'akzent', b: [{ f: kasten(-7, -9, -5, 18), r: 'linie', min: 1.7 }, { f: e, r: 'hell' }] }];
  } },
  trank: { label: 'Trank', teile: () => [
    { f: sym([0, 23.4], [3.2, 23, 1], [3.2, 15.4], [8.6, 9.6], [8.8, 1.4], [4.6, -3.4], [0, -4.2]), r: 'akzent', b: [{ f: ell(-3.4, 6.8, 2, 3), r: 'hell', min: 2 }] },
    { f: kasten(-4, 20.4, 4, 26, 1.4), r: 'leder' }] },
  kugel: { label: 'Magie', teile: () => [
    { f: stern(0, 15, 14.4, 8.4, 8, 90), r: 'akzent', b: [{ f: ell(0, 15, 5.4), r: 'hell', min: 2 }] }] },
};

/** Schildform um (0,0): { f, rand } – rand ist die innere Fläche für das Feld. */
export function schildForm(id) {
  if (id === 'rundschild') return { f: ell(0, 0, 17.4), feld: ell(0, 0, 13.6), r: 9.2, y: 0 };
  if (id === 'turmschild') return { f: sym([0, 25], [9, 23.6], [14.4, 19.4, 1], [14.6, 0], [14.4, -21, 1], [8, -24], [0, -25]), feld: sym([0, 21.2], [7.4, 20], [10.8, 17, 1], [11, 0], [10.8, -18.4, 1], [6.4, -20.4], [0, -21.2]), r: 9, y: 1 };
  return { f: sym([0, 19.4], [8, 18.2], [16, 19.6, 1], [16.6, 4], [11, -11.5], [0, -23, 1]), feld: sym([0, 15.4], [7, 14.6], [12.4, 15.4, 1], [12.8, 3.4], [8.4, -9], [0, -17.8, 1]), r: 9, y: 2 };
}
