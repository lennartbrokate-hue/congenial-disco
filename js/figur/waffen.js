// waffen.js – Waffen und Gegenstände für die Hände. Jede liegt mit dem Griff bei (0,0) und zeigt nach oben;
// beiwerk.js dreht sie in die Hand. Rollen: metall, holz (Griff, Schaft), akzent, hell.
// Teil: { f, r, l?, b?: Einzelheiten }. Merkmale: lang = Schaft bis zum Boden, schwer = steht in „Bereit“ auf dem Boden,
// gross = wird in „Bereit“ aufrecht getragen, zwei = beidhändig im Angriff, hoch = wird hochgehalten.
import { zus, eck, ell, kasten, band, lage, loch, abb } from './formen.js';
import { emblem } from './embleme.js';

const S = 3.3; // halbe Schaftbreite
const schaft = (y0, y1, b = S) => kasten(-b, y0, b, y1);
const griff = (y0 = -8, y1 = 7) => ({ f: kasten(-3, y0, 3, y1), r: 'holz' });
const knauf = (y = -10, r = 4) => ({ f: eck([-r, y - r * 0.6], [-r * 0.5, y - r], [r * 0.5, y - r], [r, y - r * 0.6], [r, y + r], [-r, y + r]), r: 'holz' });
const parier = (b = 11, y = 6.4) => ({ f: eck([-b, y - 1.2], [-b + 1.4, y - 3.2], [b - 1.4, y - 3.2], [b, y - 1.2], [b, y + 3], [-b, y + 3]), r: 'holz' });
const klinge = (b, y0, y1, spitz = 10) => ({ f: eck([-b, y0], [b, y0], [b * 0.9, y1 - spitz], [0, y1], [-b * 0.9, y1 - spitz]), r: 'metall' });
const seite = (f) => abb(f, ([x, y]) => [-x, y]);
const flamme = (x, y, s) => lage(eck([1, 16], [3.6, 9.4], [8, 3.6], [7.4, -3.4], [3, -7.4], [-3, -7.4], [-7.4, -3.4], [-7.6, 2.6], [-5.4, 8.6], [-3, 4.6]), x, y, 0, s);

export const WAFFEN = {
  keine: { label: 'Keine', teile: () => [] },
  schwert: { label: 'Schwert', teile: () => [knauf(), griff(), klinge(4.2, 6, 45), parier()] },
  saebel: { label: 'Säbel', teile: () => [knauf(), griff(), { f: eck([-4, 6], [4, 6], [5.6, 18], [9.8, 30], [17, 43.6], [6.4, 38.4], [-0.6, 29], [-4, 17]), r: 'metall' }, parier(8.6)] },
  hackmesser: { label: 'Hackmesser', teile: () => [griff(-10, 8), { f: eck([-4.4, 5], [4.4, 5], [5.4, 12], [10.4, 15.4], [10.8, 24], [7.8, 27], [10.8, 30], [10.4, 40.6], [3, 44.6], [-5, 42], [-5.4, 18]), r: 'metall' }] },
  dolch: { label: 'Dolch', teile: () => [knauf(-9, 3.6), griff(-7), klinge(4, 5, 28, 9), parier(8, 5.4)] },
  axt: { label: 'Axt', teile: () => [
    { f: schaft(-17, 41), r: 'holz' },
    { f: eck([2, 37], [-5.4, 36.6], [-12, 43.6], [-17.6, 35], [-18, 24], [-13.4, 13.6], [-6, 23], [2, 24]), r: 'metall' }] },
  doppelaxt: { label: 'Doppelaxt', schwer: true, teile: (u = 26) => {
    const bl = eck([2, 31], [5.6, 30.4], [12, 19.6], [16.6, 29], [16.8, 39.6], [12.6, 49.4], [5.6, 39.6], [2, 39]);
    return [{ f: schaft(-u, 51), r: 'holz' }, { f: bl, r: 'metall' }, { f: seite(bl), r: 'metall' }];
  } },
  hammer: { label: 'Kriegshammer', schwer: true, teile: (u = 24) => [
    { f: schaft(-u, 48), r: 'holz' },
    { f: eck([-3, 27.6], [-7, 27.6], [-9, 25.4], [-18.4, 25.4], [-18.4, 45.4], [-9, 45.4], [-7, 43.2], [-3, 43.2]), r: 'metall' },
    { f: eck([3, 27.6], [9, 28.4], [20, 35.4], [9, 42.4], [3, 43.2]), r: 'metall' }] },
  keule: { label: 'Keule', teile: () => [
    { f: eck([6, 34], [16.6, 38], [7, 27]), r: 'hell' }, { f: eck([-6, 31], [-16.6, 33.4], [-7.4, 23.6]), r: 'hell' },
    { f: eck([-3.2, -11], [3.2, -11], [4, 6], [8.6, 26], [7.6, 40], [2.6, 44.6], [-4, 43.4], [-8.4, 37], [-8.4, 24], [-4, 6]), r: 'holz', b: [{ f: kasten(-12, 14.6, 12, 17.6), r: 'linie', s: 3 }] }] },
  streitkolben: { label: 'Streitkolben', teile: () => [
    { f: schaft(-14, 32), r: 'holz' },
    { f: eck([-4, 48], [4, 48], [6, 43.4], [13, 45], [14.6, 36], [9.6, 33], [14.6, 30], [13, 21], [6, 22.6], [4, 18.6], [-4, 18.6], [-6, 22.6], [-13, 21], [-14.6, 30], [-9.6, 33], [-14.6, 36], [-13, 45], [-6, 43.4]), r: 'metall', b: [{ f: kasten(-1.5, 23, 1.5, 43.4), r: 'linie', s: 3 }] }] },
  speer: { label: 'Speer', lang: true, teile: (u = 30) => [
    { f: schaft(-u, 40), r: 'holz' },
    { f: eck([-7.6, 34], [7.6, 34], [5, 41.4], [-5, 41.4]), r: 'akzent' },
    { f: eck([-3.4, 38], [3.4, 38], [7.2, 47.4], [0, 66], [-7.2, 47.4]), r: 'metall' }] },
  hellebarde: { label: 'Hellebarde', lang: true, teile: (u = 30) => [
    { f: schaft(-u, 40), r: 'holz' },
    { f: eck([0, 68], [5, 52], [4, 40], [-4, 40], [-5, 52]), r: 'metall' },
    { f: eck([-2, 44], [-7, 44.4], [-14, 51], [-19, 42], [-19, 32], [-13.4, 21.6], [-7, 31.6], [-2, 32]), r: 'metall' },
    { f: eck([2, 43], [8, 42.4], [18, 33.4], [8, 34], [2, 33]), r: 'metall' }] },
  sense: { label: 'Sense', lang: true, teile: (u = 30) => [
    { f: schaft(-u, 50), r: 'holz' },
    { f: eck([5, 53], [-6, 55], [-19, 51.4], [-30, 41.4], [-37, 26], [-26.4, 35.6], [-16, 41], [-5, 43], [5, 42]), r: 'metall' }] },
  stab: { label: 'Zauberstab', lang: true, teile: (u = 30) => [
    { f: zus(schaft(-u, 38), eck([-3.3, 34], [3.3, 34], [9.4, 40], [12.4, 50], [9.6, 60], [6, 51], [3, 43.4], [-3, 43.4], [-6, 51], [-9.6, 60], [-12.4, 50], [-9.4, 40])), r: 'holz' },
    { f: eck([0, 68], [6.4, 57], [0, 46], [-6.4, 57]), r: 'akzent' }] },
  grossschwert: { label: 'Großschwert', zwei: true, gross: true, teile: () => [knauf(-18, 4.6), griff(-16, 10), klinge(5.4, 9, 70, 13), { f: eck([-15, 8.6], [-13.4, 5], [13.4, 5], [15, 8.6], [15, 12.6], [-15, 12.6]), r: 'holz' }] },
  bogen: { label: 'Bogen', bogen: true, teile: () => [
    { f: kasten(-20, -40, -15.6, 40), r: 'linie', l: 0 },
    { f: eck([-22, 46], [-14.6, 45], [1, 27], [6, 11], [4, 0], [6, -11], [1, -27], [-14.6, -45], [-22, -46], [-17.4, -37.6], [-6.4, -25], [-1.8, -10], [-3.4, 0], [-1.8, 10], [-6.4, 25], [-17.4, 37.6]), r: 'holz' }] },
  armbrust: { label: 'Armbrust', quer: true, teile: () => [
    { f: eck([-4.4, -26], [4.4, -26], [4.8, -12], [3.6, 2], [3.6, 30], [-3.6, 30], [-3.6, 2], [-4.8, -12]), r: 'holz' },
    { f: eck([-26, 13], [-20.6, 11.6], [-12.6, 21], [0, 24.4], [12.6, 21], [20.6, 11.6], [26, 13], [15.6, 29], [0, 33.4], [-15.6, 29]), r: 'metall' },
    { f: eck([-6, 32], [6, 32], [0, 46]), r: 'hell' }] },
  fackel: { label: 'Fackel', hoch: true, teile: () => [
    { f: eck([-3, -13], [3, -13], [5.4, 23], [-5.4, 23]), r: 'holz' },
    { f: flamme(0, 32, 1.36), r: 'akzent', b: [{ f: eck([0.4, 41], [4.6, 33.6], [3.4, 26], [-3.4, 26], [-4.6, 33]), r: 'hell' }] }] },
  banner: { label: 'Banner', lang: true, teile: (u = 30, sp = {}) => {
    const e = emblem(sp.emblem, -20.6, 40.6, 13, 13);
    return [{ f: eck([-2, 60], [-20, 62], [-40, 59], [-39, 40], [-41, 19], [-32, 24.6], [-22, 14.6], [-12, 23], [-2, 17]), r: 'stoff', b: e ? [{ f: e, r: 'zeichen' }] : [{ f: eck([-46, 48], [0, 48], [0, 34], [-46, 34]), r: 'akzent' }, { f: zus(kasten(-46, 47, 0, 50), kasten(-46, 32, 0, 35)), r: 'linie', s: 3 }] },
      { f: schaft(-u, 62), r: 'holz' }, { f: eck([0, 77], [5.6, 67], [3.4, 60], [-3.4, 60], [-5.6, 67]), r: 'metall' }];
  } },
};

/** Was die zweite Hand halten kann: schild vor dem Körper; hoch, vorn und unten sagen, wo die Hand ist. */
export const NEBEN = {
  keine: { label: 'Nichts' },
  rundschild: { label: 'Rundschild', schild: true },
  wappenschild: { label: 'Wappenschild', schild: true },
  turmschild: { label: 'Turmschild', schild: true },
  schwert: { label: 'Schwert', waffe: 'schwert' },
  axt: { label: 'Axt', waffe: 'axt' },
  dolch: { label: 'Dolch', waffe: 'dolch' },
  fackel: { label: 'Fackel', waffe: 'fackel', hoch: true },
  laterne: { label: 'Laterne', unten: true, teile: () => [
    { f: loch(eck([-7, -1], [-4, 3], [4, 3], [7, -1], [7, -10], [-7, -10]), eck([-3.4, -2], [3.4, -2], [3.4, -9], [-3.4, -9])), r: 'linie', l: 0 },
    { f: eck([-6, -15], [6, -15], [8, -30], [-8, -30]), r: 'hell' },
    { f: eck([-3, -7], [3, -7], [9.6, -15.4], [-9.6, -15.4]), r: 'metall' },
    { f: eck([-9.6, -28.6], [9.6, -28.6], [8.6, -35], [-8.6, -35]), r: 'metall' }] },
  buch: { label: 'Zauberbuch', vorn: true, teile: (sp) => {
    const e = emblem(sp.emblem === 'kein' ? 'stern' : sp.emblem, 3.6, 6, 7, 9);
    return [{ f: eck([-12, -7], [13, -7], [13, 19], [-12, 19]), r: 'akzent', b: [{ f: kasten(-8.6, -8, -5.8, 20), r: 'linie', s: 2.8 }, { f: e, r: 'zeichen' }] }];
  } },
  trank: { label: 'Trank', hoch: true, teile: () => [
    { f: eck([-3.6, 24], [3.6, 24], [3.6, 16], [10, 8], [9.4, -1], [4, -5], [-4, -5], [-9.4, -1], [-10, 8], [-3.6, 16]), r: 'akzent' },
    { f: eck([-4.4, 21], [4.4, 21], [4.4, 28], [-4.4, 28]), r: 'holz' }] },
  kugel: { label: 'Magie', hoch: true, teile: () => [
    { f: eck([0, 36], [4.6, 25.4], [14, 30], [10.4, 19.4], [20, 15], [10.4, 10.6], [14, 0], [4.6, 4.6], [0, -5], [-4.6, 4.6], [-14, 0], [-10.4, 10.6], [-20, 15], [-10.4, 19.4], [-14, 30], [-4.6, 25.4]), r: 'akzent', b: [{ f: eck([0, 22], [5, 20], [7, 15], [5, 10], [0, 8], [-5, 10], [-7, 15], [-5, 20]), r: 'hell' }] }] },
};

/** Schildform um (0,0): f Umriss, hw, hh und y: Feld für das Zeichen (halbe Breite und Höhe, Mitte), tief: halbe Höhe. */
export function schildForm(id) {
  if (id === 'rundschild') return { f: eck(...Array.from({ length: 20 }, (_, i) => [18.6 * Math.cos((i * Math.PI) / 10 + 0.157), 18.6 * Math.sin((i * Math.PI) / 10 + 0.157)])), hw: 14.6, hh: 0, y: 0, tief: 18.6 };
  if (id === 'turmschild') return { f: eck([-14.6, 22], [-7, 27.4], [0, 28.6], [7, 27.4], [14.6, 22], [14.6, -21], [8, -26], [-8, -26], [-14.6, -21]), hw: 10.6, hh: 15, y: 1, tief: 26 };
  return { f: eck([-13.6, 18.6], [0, 21], [13.6, 18.6], [14, 4], [10.4, -9], [0, -21.4], [-10.4, -9], [-14, 4]), hw: 9.6, hh: 10, y: 4.4, tief: 21.4 };
}
