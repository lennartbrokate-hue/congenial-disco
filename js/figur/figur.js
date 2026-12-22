// figur.js – setzt aus Volk, Haltung, Rüstung, Waffen, Kopf und Rücken die Teile einer Figur zusammen.
// Ergebnis: Teile mit Reihenfolge für vorn und hinten (siehe umriss.js), noch in Zeichen-Einheiten.
import { zus, loch, eck, rund, ell, kasten, band, glied, sym, lage, spiegel, paar, kasten4 } from './formen.js';
import { WAFFEN, NEBEN, schildForm } from './waffen.js';
import { emblem } from './embleme.js';
import { kopfTeile } from './koepfe.js';

const D = (f, r, o = {}) => ({ f, r, ...o });
const LIN = { min: 1.7 };

/** Körpermaße der Völker (Einheiten, Mensch = 100 hoch). base: übliche Base im Maßstab 32 mm, ws: Größe der Waffen, gross: große Figur. */
export const VOELKER = {
  mensch: { label: 'Mensch', base: 32, hY: 33, hX: 7.8, fX: 10.8, bein: [6.5, 5.5], sX: 16.6, sY: 58, bO: 64, bB: 16.8, ta: 12.8, arm: [5.8, 5.1, 4.6], hand: 5.8, kY: 80.6, kS: 1, ws: 1 },
  elf: { label: 'Elf', base: 32, hY: 37, hX: 6.9, fX: 9.6, bein: [5.8, 4.8], sX: 15, sY: 62.4, bO: 68, bB: 14.8, ta: 10.8, arm: [5.1, 4.5, 4.1], hand: 5.3, kY: 86.4, kS: 1, ws: 1 },
  zwerg: { label: 'Zwerg', base: 32, hY: 21, hX: 9.2, fX: 12.4, bein: [7.6, 6.8], sX: 20.4, sY: 43, bO: 49, bB: 20.4, ta: 18.4, arm: [7.2, 6.6, 6], hand: 7, kY: 63.6, kS: 1.02, ws: 0.88 },
  halbling: { label: 'Halbling', base: 25, hY: 19, hX: 7.2, fX: 9.8, bein: [6, 5.2], sX: 14, sY: 36.6, bO: 41.6, bB: 14, ta: 13, arm: [5.1, 4.6, 4.3], hand: 5.2, kY: 56.6, kS: 0.98, ws: 0.72 },
  ork: { label: 'Ork', base: 32, hY: 32, hX: 9.8, fX: 13.4, bein: [7.8, 6.6], sX: 23, sY: 58.6, bO: 67, bB: 23, ta: 16.4, arm: [8.2, 7.4, 6.8], hand: 7.6, kY: 81.6, kS: 1.02, ws: 1.08 },
  goblin: { label: 'Goblin', base: 25, hY: 19, hX: 6.6, fX: 9.8, bein: [5, 4.5], sX: 13.4, sY: 35.6, bO: 40.4, bB: 13.4, ta: 12, arm: [4.7, 4.3, 4], hand: 5.4, kY: 55.4, kS: 1, ws: 0.72 },
  skelett: { label: 'Skelett', base: 32, hY: 33, hX: 7.4, fX: 10.6, bein: [4, 3.6], sX: 16, sY: 58, bO: 64, bB: 15.4, ta: 9, arm: [3.7, 3.4, 3.2], hand: 5.2, kY: 82, kS: 1, ws: 1 },
  echse: { label: 'Echsenvolk', base: 32, hY: 33, hX: 8.4, fX: 12, bein: [7, 5.8], sX: 18, sY: 58.6, bO: 65, bB: 18.2, ta: 13.6, arm: [6.2, 5.5, 5], hand: 6, kY: 83.6, kS: 1, ws: 1, schwanz: 'echse' },
  daemon: { label: 'Dämon', base: 32, hY: 34, hX: 8, fX: 11.4, bein: [6.6, 5.5], sX: 17.6, sY: 59, bO: 65, bB: 17.6, ta: 12.8, arm: [6, 5.3, 4.8], hand: 6, kY: 82.8, kS: 1, ws: 1, schwanz: 'daemon' },
  troll: { label: 'Troll', base: 50, gross: true, hY: 40, hX: 16, fX: 21, bein: [13.4, 11.6], sX: 37, sY: 86, bO: 102, bB: 37, ta: 33, arm: [13.4, 12.4, 11.6], hand: 13.4, kY: 112, kS: 1.42, ws: 1.75, bauch: true },
  minotaurus: { label: 'Minotaurus', base: 50, gross: true, hY: 46, hX: 13, fX: 17.4, bein: [11.6, 9.6], sX: 32, sY: 88, bO: 101, bB: 32, ta: 23, arm: [11.8, 10.6, 9.8], hand: 11.2, kY: 121, kS: 1.36, ws: 1.62, hufe: true },
  golem: { label: 'Steingolem', base: 50, gross: true, hY: 40, hX: 17, fX: 21, bein: [13, 13], sX: 37, sY: 86, bO: 101, bB: 34, ta: 24, arm: [13, 12, 12], hand: 14, kY: 117, kS: 1.3, ws: 1.75, stein: true },
};

export const HALTUNGEN = { bereit: 'Bereit', angriff: 'Angriff', wache: 'Wache' };
export const RUESTUNGEN = { waffenrock: 'Waffenrock', platte: 'Plattenrüstung', leder: 'Lederrüstung', wams: 'Wams', robe: 'Robe', fell: 'Fell und Gurt' };
export const RUECKEN = { nichts: 'Nichts', umhang: 'Umhang', koecher: 'Köcher', rucksack: 'Rucksack', federn: 'Federflügel', haut: 'Hautflügel' };
const PLANTBAR = new Set(['schwert', 'saebel', 'hackmesser', 'grossschwert', 'axt', 'doppelaxt', 'hammer', 'keule', 'streitkolben']);

/** Unmögliche Kombinationen auflösen (z. B. Bogen und Schild). Rückgabe: neue Angaben und Hinweise. */
export function passend(sp0) {
  const sp = { ...sp0 }, hinweise = [];
  const w = WAFFEN[sp.waffe] || WAFFEN.keine, n = NEBEN[sp.neben] || NEBEN.keine;
  if (sp.haltung === 'wache' && !PLANTBAR.has(sp.waffe)) { sp.haltung = 'bereit'; hinweise.push('Die Haltung „Wache“ stützt sich auf Schwert, Axt, Hammer oder Keule – mit dieser Waffe steht die Figur bereit.'); }
  if (n !== NEBEN.keine && (w.bogen || w.quer || sp.haltung === 'wache' || (w.zwei && sp.haltung === 'angriff'))) { sp.neben = 'keine'; hinweise.push('Beide Hände sind an der Waffe – die zweite Hand bleibt frei von Schild und Gegenstand.'); }
  if (VOELKER[sp.volk].stein) { sp.ruestung = 'stein'; sp.haar = 'glatze'; sp.bart = 'kein'; }
  return { sp, hinweise };
}

// ---------------------------------------------------------------------------
// Haltung: Schultern, Ellbogen, Hände, Lage der Waffe
// ---------------------------------------------------------------------------
function haltung(sp, K) {
  const a = (K.sY - K.hY) / 25, w = WAFFEN[sp.waffe] || WAFFEN.keine, X = K.sX, Y = K.sY;
  const G = { a, weit: 0, rS: [-X + 0.6, Y - 1.4], lS: [X - 0.6, Y - 1.4] };
  // Grundstellung
  G.rE = [-(X + 7.6 * a), Y - 11 * a]; G.rH = [-(X + 11 * a), Y - 21 * a]; G.wD = 5;
  G.lE = [X + 7 * a, Y - 11.4 * a]; G.lH = [X + 9.4 * a, Y - 21.4 * a]; G.nD = -5;
  if (sp.waffe === 'keine') { G.rH = [-(X + 8 * a), Y - 22 * a]; }
  if (sp.haltung === 'angriff') {
    G.weit = 3.4 * a;
    G.rE = [-(X + 9.4 * a), Y + 0.4 * a]; G.rH = [-(X + 13.6 * a), Y + 12.4 * a]; G.wD = w.lang ? 18 : 24;
    G.lE = [X + 8.4 * a, Y - 8.4 * a]; G.lH = [X + 14 * a, Y - 14.4 * a]; G.nD = -16;
    if (w.zwei) { // beidhändig über die Schulter
      G.rH = [-(X + 5.4 * a), Y + 5.4 * a]; G.rE = [-(X + 10.4 * a), Y - 6 * a]; G.wD = 32;
      const u = (32 * Math.PI) / 180, d = 11.4 * K.ws;
      G.lH = [G.rH[0] + Math.sin(u) * d, G.rH[1] - Math.cos(u) * d]; G.lE = [X * 0.42, Y - 15 * a]; G.lVorn = true;
    }
    if (w.lang) { G.rH = [-(X + 13 * a), Y + 3 * a]; G.rE = [-(X + 9 * a), Y - 6.4 * a]; }
  }
  if (w.bogen) {
    if (sp.haltung === 'angriff') { // gespannt, zur Seite gezielt
      G.weit = 3 * a;
      G.lE = [X + 10 * a, Y - 1 * a]; G.lH = [X + 20.5 * a, Y - 0.6 * a];
      G.rH = [X * 0.12, Y - 0.6 * a]; G.rE = [-(X + 8.6 * a), Y - 0.4 * a]; G.rVorn = true; G.spann = true;
    } else { G.lE = [X + 7.6 * a, Y - 9 * a]; G.lH = [X + 13.4 * a, Y - 15.4 * a]; G.rH = [-(X + 5 * a), Y - 22 * a]; G.rE = [-(X + 8.4 * a), Y - 11.4 * a]; }
  }
  if (w.quer) {
    G.quer = sp.haltung === 'angriff' ? 90 : 52;
    G.mitte = sp.haltung === 'angriff' ? [-7 * a, Y - 6.4 * a] : [-5 * a, Y - 17 * a];
    const u = (G.quer * Math.PI) / 180, at = (d) => [G.mitte[0] - Math.sin(u) * d * K.ws, G.mitte[1] + Math.cos(u) * d * K.ws];
    G.rH = at(7); G.lH = at(-13); G.rE = [-(X + 6 * a), Y - 14 * a]; G.lE = [X + 6.4 * a, Y - 15 * a]; G.rVorn = G.lVorn = true;
  }
  if (sp.haltung === 'wache') {
    const hy = Y - 13.6 * a;
    G.rH = [-2.4 * a, hy + 3.6 * a]; G.lH = [2.6 * a, hy - 3.4 * a]; G.rE = [-(X + 5.4 * a), Y - 14 * a]; G.lE = [X + 5.4 * a, Y - 16 * a];
    G.wD = 180; G.rVorn = G.lVorn = true; G.wache = hy;
  }
  return G;
}

// ---------------------------------------------------------------------------
// Rumpf, Beine, Rüstung
// ---------------------------------------------------------------------------
function beineF(K, G, s, r0 = K.bein[0], r1 = K.bein[1]) {
  return glied([s * K.hX, K.hY, r0], [s * (K.hX + (K.fX - K.hX) * 0.55 + G.weit * 0.6), K.hY * 0.5, (r0 + r1) / 2], [s * (K.fX + G.weit), Math.min(8, K.hY * 0.3), r1]);
}
function stiefelF(K, G, s, hoch = 0.42) {
  const x = K.fX + G.weit, r = K.bein[1], h = K.hY * hoch, z = r * 0.62;
  return lage(rund([-r - 0.7, h, 1], [r + 0.9, h, 1], [r + 0.8, h * 0.5], [r + 3.4 + z * 0.6, 5.6], [r + 4 + z, 1.6], [r + 2.4 + z, 0.2, 1], [-r - 0.8, 0.2, 1], [-r - 1.2, 3], [-r - 0.8, h * 0.6]), s * x, 0, 0, s, 1);
}
const rumpfF = (K, x = 0) => sym([0, K.bO], [K.bB * 0.56, K.bO - 0.4], [K.bB + x, K.sY + 1.2], [K.bB + 0.4 + x, K.sY - 6], [K.ta + x, K.hY + (K.sY - K.hY) * 0.36], [K.ta + 0.6 + x, K.hY + 1], [K.ta * 0.7, K.hY - 3.4], [0, K.hY - 4.4]);

/** Rock oder Schoß: von der Taille bis zur Höhe y, unten Breite b. */
const schossF = (K, y, b, zack = 0) => sym([0, K.hY + 9], [K.ta * 0.8, K.hY + 8.4], [K.ta + 1, K.hY + 5, 1], [b, y + 1, 1], [b * 0.5, y - zack], [0, y - (zack ? -0.4 : 0.8)]);
const guertel = (K, r = 'leder') => [D(kasten(-60, K.hY + 4.2 * (K.sY - K.hY) / 25, 60, K.hY + 8.8 * (K.sY - K.hY) / 25), r)];
const schnalle = (K) => { const a = (K.sY - K.hY) / 25, y = K.hY + 6.5 * a; return D(loch(kasten(-4.2 * a, y - 3.5 * a, 4.2 * a, y + 3.5 * a, 1.2 * a), kasten(-1.7 * a, y - 1.2 * a, 1.7 * a, y + 1.2 * a)), 'metall', { l: 0.7 }); };
const schulterF = (K, G, s, r = 1) => { const S = s < 0 ? G.rS : G.lS, a = G.a; return lage(rund([-6.4, -4.6, 1], [-7.4, 2], [-1, 6.8], [6.6, 3.6], [9.4, -5.4, 1], [1.4, -7]), S[0] + s * 0.6 * a, S[1] + 1.6 * a, 0, s * a * r * (K.arm[0] / 5.8) ** 0.5, a * r * (K.arm[0] / 5.8) ** 0.5); };

function koerper(sp, K, G) {
  const P = [], a = G.a, r = sp.ruestung, T = (z, f, rr, o = {}) => P.push({ z, f, r: rr, ...o });
  const arm = (s) => { const S = s < 0 ? G.rS : G.lS, E = s < 0 ? G.rE : G.lE, H = s < 0 ? G.rH : G.lH; return { S, E, H, z: (s < 0 ? G.rVorn : G.lVorn) ? 34 : 30, zb: (s < 0 ? G.rVorn : G.lVorn) ? 14 : 30 }; };
  const armF = (s, q = [1, 1, 1]) => { const { S, E, H } = arm(s); return glied([...S, K.arm[0] * q[0]], [...E, K.arm[1] * q[1]], [...H, K.arm[2] * q[2]]); };
  const unterarm = (s, q = 1.16, von = 0.36, bis = 0.86) => { const { E, H } = arm(s), m = (t) => [E[0] + (H[0] - E[0]) * t, E[1] + (H[1] - E[1]) * t]; return glied([...m(von), K.arm[1] * q], [...m(bis), K.arm[2] * q]); };
  const hand = (s, rolle) => { const { H, z, zb } = arm(s); T(z + 3, ell(H[0], H[1], K.hand * 0.98, K.hand), rolle, { zb: zb + 3 }); };
  const knochen = sp.volk === 'skelett', barfuss = sp.volk === 'halbling' || sp.volk === 'troll' || sp.volk === 'echse';
  const hufe = K.hufe;

  if (K.stein) return steinkoerper(sp, K, G, P);

  // Beine
  const beinRolle = { waffenrock: 'hose', platte: 'metall', leder: 'hose', wams: 'hose', robe: 'hose', fell: 'haut' }[r];
  const nackt = knochen || K.gross || r === 'fell' || sp.volk === 'echse' || sp.volk === 'halbling';
  for (const s of [-1, 1]) {
    const knie = K.hY * 0.5;
    const bR = nackt && r !== 'platte' && r !== 'waffenrock' ? 'haut' : beinRolle;
    const det = [];
    if (r === 'platte' && K.hY > 25) det.push(D(ell(s * (K.hX + (K.fX - K.hX) * 0.55 + G.weit * 0.6), knie + 1.4 * a, 4.4 * a, 3.6 * a), 'metall', { l: 0.9 }));
    T(10, beineF(K, G, s), bR, { b: det });
    // Füße
    if (hufe) T(12, lage(rund([-K.bein[1] - 1, 12, 1], [K.bein[1] + 1, 12, 1], [K.bein[1] + 4, 0.3, 1], [-K.bein[1] - 4, 0.3, 1]), s * (K.fX + G.weit), 0), 'linie');
    if (hufe) T(11, lage(sym([0, 26], [K.bein[1] + 1.4, 24], [K.bein[1] + 4.6, 13], [K.bein[1] + 1, 8.6, 1], [K.bein[1] * 0.5, 12.6, 1], [0, 8.4, 1]), s * (K.fX + G.weit), 0), 'haar');
    else if (barfuss && r !== 'platte') T(12, zehenF(K, G, s), 'haut', { v: K.hY < 25 ? [] : [D(zehen(K, G, s), 'linie', LIN)], b: sp.volk === 'halbling' ? [D(lage(ell(0, 6.4, 4.4, 1.9), s * (K.fX + G.weit + 0.6), 0), 'haar', { min: 1.6 })] : [] });
    else if (knochen && r !== 'platte') T(12, zehenF(K, G, s), 'haut');
    else T(12, stiefelF(K, G, s, K.hY < 25 ? 0.62 : r === 'fell' ? 0.46 : 0.42), r === 'platte' ? 'metall' : 'leder', { b: r === 'platte' || K.hY < 25 ? [] : [D(kasten(-90, K.hY * 0.42 - 4.4 * Math.min(1, a), 90, K.hY * 0.42 + 4), r === 'fell' ? 'haar' : 'akzent', { l: r === 'fell' ? 0.9 : 0.7, min: 1.2 })] });
  }

  // Rumpf
  const mitte = K.hY + (K.sY - K.hY) * 0.62;
  const muskeln = D(zus(band([[-K.bB * 0.62, mitte + 1.4 * a], [-K.bB * 0.24, mitte - 1.6 * a], [0, mitte]], 1.9), band([[K.bB * 0.62, mitte + 1.4 * a], [K.bB * 0.24, mitte - 1.6 * a], [0, mitte]], 1.9)), 'linie', LIN);
  const ruecken = D(band([[0, K.sY], [0, K.hY + 10 * a]], 1.9, { gerade: true }), 'linie', LIN);
  const gurt = D(band([[-K.bB, K.sY + 3], [K.ta + 3, K.hY + 6 * a]], 4.6 * a, { gerade: true }), 'leder', { l: 0.8 });
  const gurtH = D(band([[K.bB, K.sY + 3], [-K.ta - 3, K.hY + 6 * a]], 4.6 * a, { gerade: true }), 'leder', { l: 0.8 });
  const rippen = () => {
    const h = K.sY - K.hY, y0 = K.sY - 1.6, o = [];
    for (let i = 0; i < 4; i++) { const y = y0 - i * 4.7 * a, b = K.bB * [0.94, 0.9, 0.78, 0.6][i]; o.push(band([[-b, y - 1.6], [-b * 0.5, y + 0.6], [0, y - 0.4], [b * 0.5, y + 0.6], [b, y - 1.6]], 2.9)); }
    return [D(kasten(-90, K.hY - 9, 90, K.sY + 12), 'linie'), D(zus(...o, kasten(-1.9, K.hY - 2, 1.9, K.sY + 4), sym([0, K.hY + 4.4 * a], [6.4 * a, K.hY + 5.4 * a], [9.6 * a, K.hY + 1], [4.4 * a, K.hY - 3.4], [0, K.hY - 2.4])), 'haut'), h ? null : null].filter(Boolean);
  };
  const e = emblem(sp.emblem, 0, K.sY - 7.6 * a, 7.2 * a);
  if (r === 'fell') {
    if (knochen) T(20, rumpfF(K), 'haut', { b: rippen() });
    else if (K.bauch) T(20, sym([0, K.bO], [K.bB * 0.6, K.bO - 1], [K.bB, K.sY - 2], [K.bB + 1, K.sY - 18], [K.ta + 5, K.hY + 16], [K.ta + 3, K.hY + 2], [K.ta * 0.6, K.hY - 8], [0, K.hY - 9]), 'haut', { v: [D(band([[-K.ta * 0.76, K.hY + 21], [0, K.hY + 14.6], [K.ta * 0.76, K.hY + 21]], 2), 'linie', LIN), D(ell(0, K.hY + 8.6, 1.7, 2.4), 'linie', LIN)], h: [ruecken] });
    else T(20, rumpfF(K), 'haut', { v: [muskeln], h: [ruecken] });
    if (!knochen && sp.ruecken !== 'nichts') { P[P.length - 1].v.push(gurt); P[P.length - 1].h.push(gurtH); }
    // Lendenschurz mit Fellrand
    T(22, sym([0, K.hY + 5 * a], [K.ta * 0.9, K.hY + 5 * a], [K.ta + 2.4 * a, K.hY + 1.6 * a, 1], [K.ta + 2.8 * a, K.hY - 9 * a, 1], [K.ta * 0.66, K.hY - 6.4 * a], [K.ta * 0.5, K.hY - 14.6 * a, 1], [0, K.hY - 11 * a]), 'stoff', { b: [D(zus(band([[-K.ta * 0.5, K.hY - 1], [-K.ta * 0.56, K.hY - 9 * a]], 1.9), band([[K.ta * 0.5, K.hY - 1], [K.ta * 0.56, K.hY - 9 * a]], 1.9)), 'linie', LIN)] });
    T(24, sym([0, K.hY + 7.4 * a], [K.ta + 1.6, K.hY + 7.4 * a, 1], [K.ta + 2.4, K.hY + 1.8 * a, 1], [0, K.hY + 1.4 * a]), 'leder', { v: [D(ell(0, K.hY + 4.4 * a, 4 * a, 3.6 * a), 'metall', { l: 0.8 })] });
    // Fellkragen
    const zack = []; const n = 6; for (let i = 0; i <= n; i++) { const t = i / n, x = (K.bB + 5 * a) * (1 - t); zack.push([x, K.sY + 3.4 * a - 7.4 * a * Math.sin(t * 1.4) - (i % 2 ? 0 : 3.4 * a), 1]); }
    if (!knochen && sp.ruecken !== 'umhang') T(36, sym([0, K.bO + 2.6 * a], [K.bB * 0.7, K.bO + 2.4 * a], [K.bB + 6 * a, K.sY + 4.4 * a], ...zack), 'akzent');
  } else if (r === 'robe') {
    const f = sym([0, K.bO], [K.bB * 0.56, K.bO - 0.4], [K.bB, K.sY + 1.2], [K.ta + 2, K.hY + 10 * a], [K.fX + G.weit + 7.4 * a, 7], [K.fX + G.weit + 9 * a, 0.3, 1], [0, 0.3]);
    T(22, f, 'stoff', { v: [D(zus(band([[0, K.sY + 9], [0, -4]], 6.4 * a, { gerade: true, stumpf: true })), 'akzent', { l: 0.7 }), ...guertel(K), D(zus(band([[-7.6 * a, K.hY], [-10 * a, 10 * a]], 1.9), band([[7.6 * a, K.hY], [10 * a, 10 * a]], 1.9)), 'linie', LIN)], h: [...guertel(K), D(zus(band([[0, K.hY], [0, 10 * a]], 1.9), band([[-8 * a, K.hY], [-10 * a, 10 * a]], 1.9), band([[8 * a, K.hY], [10 * a, 10 * a]], 1.9)), 'linie', LIN)], b: [D(kasten(-90, -2, 90, 5.4 * Math.min(1.3, a)), 'akzent', { l: 0.7 })] });
  } else {
    const rolle = { waffenrock: 'stoff', platte: 'metall', leder: 'stoff', wams: 'stoff' }[r];
    const det = [], hin = [];
    if (r === 'platte') {
      det.push(D(band([[0, K.bO], [0, K.hY + 9 * a]], 1.9, { gerade: true }), 'linie', LIN), muskeln);
      hin.push(ruecken, D(zus(band([[-K.bB * 0.7, mitte + 2], [0, mitte - 2], [K.bB * 0.7, mitte + 2]], 1.9)), 'linie', LIN));
      if (e) { det.length = 0; det.push(D(e, 'akzent', { l: 0.9 })); }
    } else if (r === 'waffenrock') { if (e) det.push(D(e, 'hell')); hin.push(ruecken); } else if (r === 'leder') {
      det.push(sp.ruecken === 'nichts' ? D(zus(band([[0, K.bO], [0, K.hY + 9 * a]], 1.9, { gerade: true }), ...(a > 0.9 ? [0, 1, 2] : [0, 1]).map((i) => band([[-3.6 * a, K.sY - (1.4 + i * 5) * a], [3.6 * a, K.sY - (1.4 + i * 5) * a]], 1.9, { gerade: true, stumpf: true }))), 'linie', LIN) : gurt); hin.push(sp.ruecken === 'nichts' ? ruecken : gurtH);
    } else if (r === 'wams') {
      det.push(D(eck([-7 * a, K.bO + 3], [7 * a, K.bO + 3], [0, K.sY - 7.4 * a]), knochen ? 'haut' : 'hell', { l: 0.8 }), D(band([[0, K.sY - 7.4 * a], [0, K.hY + 9 * a]], 1.9, { gerade: true }), 'linie', LIN)); hin.push(ruecken);
    }
    // Schoß
    const y = { waffenrock: K.hY * 0.42, platte: K.hY * 0.7, leder: K.hY * 0.62, wams: K.hY * 0.6 }[r], b = K.ta + { waffenrock: 3.6, platte: 4.6, leder: 3.8, wams: 4.4 }[r] * a + G.weit * 0.5;
    const falten = D(zus(band([[-b * 0.42, K.hY + 2], [-b * 0.5, y + 1]], 1.9), band([[b * 0.42, K.hY + 2], [b * 0.5, y + 1]], 1.9)), 'linie', LIN);
    const saum = D(kasten(-90, y - 4, 90, y + 3.6 * a), 'akzent', { l: 0.7 });
    const kurz = K.hY < 25;
    T(18, schossF(K, y, b), r === 'platte' ? 'stoff' : rolle, { b: kurz ? [] : r === 'waffenrock' ? [saum, D(band([[0, K.hY], [0, y - 3]], 2.2, { gerade: true, stumpf: true }), 'linie', LIN)] : r === 'wams' ? [falten, saum] : [falten] });
    T(20, rumpfF(K), rolle, { v: [...det, ...guertel(K), schnalle(K)], h: [...hin, ...guertel(K)] });
    if (r === 'platte' && !kurz) T(21, schossF({ ...K, hY: K.hY - 1 }, K.hY * 0.86, b - 1.6), 'metall', { v: [falten, ...guertel(K), schnalle(K)], h: [falten, ...guertel(K)] });
  }

  // Arme, Hände, Schultern
  for (const s of [-1, 1]) {
    const { z, zb } = arm(s);
    if (r === 'robe') {
      const { S, E, H } = arm(s), d = Math.atan2(H[1] - E[1], H[0] - E[0]), nx = -Math.sin(d), ny = Math.cos(d), q = K.arm[2] * 1.95;
      T(z, zus(glied([...S, K.arm[0]], [...E, K.arm[1] * 1.1]), eck([E[0] + nx * K.arm[1] * 1.1, E[1] + ny * K.arm[1] * 1.1], [E[0] - nx * K.arm[1] * 1.1, E[1] - ny * K.arm[1] * 1.1], [H[0] - nx * q, H[1] - ny * q], [H[0] + nx * q, H[1] + ny * q])), 'stoff', { zb, b: [D(band([[H[0] - nx * q * 1.2, H[1] - ny * q * 1.2], [H[0] + nx * q * 1.2, H[1] + ny * q * 1.2]], 4.4 * Math.min(1.3, a), { gerade: true, stumpf: true }), 'akzent', { l: 0.7 })] });
      hand(s, 'haut');
      continue;
    }
    const rolle = { waffenrock: 'metall', platte: 'metall', leder: 'stoff', wams: 'stoff', fell: 'haut' }[r];
    T(z, armF(s), knochen && r !== 'platte' && r !== 'waffenrock' ? 'haut' : rolle, { zb });
    if (!(knochen && r === 'fell')) T(z + 1, unterarm(s, r === 'platte' ? 1.22 : 1.14), { waffenrock: 'leder', platte: 'metall', leder: 'leder', wams: 'leder', fell: 'leder' }[r], { zb: zb + 1, b: r === 'platte' ? [] : [] });
    hand(s, r === 'platte' ? 'metall' : 'haut');
    if (r === 'platte') { T(z + 3.5, schulterF(K, G, s, 1.12), 'metall', { zb: Math.max(zb, 30) + 3.5, b: [D(lage(band([[-8, -4.4], [0, -6.6], [9, -5]], 3.6), (s < 0 ? G.rS : G.lS)[0] + s * 0.6 * a, (s < 0 ? G.rS : G.lS)[1] + 1.6 * a, 0, s * a, a), 'akzent', { l: 0.7 })] }); }
    if (r === 'leder' || r === 'waffenrock') T(z + 3.5, schulterF(K, G, s, 0.92), r === 'leder' ? 'akzent' : 'metall', { zb: Math.max(zb, 30) + 3.5 });
    if (r === 'wams') T(z + 0.5, lage(ell(0, 0, K.arm[0] * 1.28, K.arm[0] * 1.2), (s < 0 ? G.rS : G.lS)[0] + s * 1.4 * a, (s < 0 ? G.rS : G.lS)[1] - 1 * a), 'stoff', { zb: zb + 0.5, b: [] });
  }
  // Hals und Kragen
  if (!K.gross && !knochen) T(23, kasten(-5, K.bO - 6, 5, K.kY - 10, 2), 'haut', { l: 0.8 });
  if (knochen) T(23, kasten(-3, K.bO - 6, 3, K.kY - 10, 1.4), 'haut', { l: 0.8 });
  return P;
}

const zehenF = (K, G, s) => { const r = K.bein[1], h = K.hY * 0.26, q = r * 0.75; return lage(rund([-r * 0.9, h + 2], [r * 0.8, h + 2.4], [r + 3.4 + q, 6 + r * 0.3], [r + 5 + q, 2.4], [r + 3.4 + q, 0.2, 1], [-r - 1.8, 0.2, 1], [-r - 1.8, 4]), s * (K.fX + G.weit), 0, 0, s, 1); };
const zehen = (K, G, s) => { const r = K.bein[1], q = r * 0.75, u = Math.max(1, r / 6); return lage(zus(...[0, 1].map((i) => band([[r * 0.4 + i * (r * 0.5 + q * 0.6), 0], [r * 0.46 + i * (r * 0.5 + q * 0.6), 3.6 * u]], 1.8, { gerade: true, stumpf: true }))), s * (K.fX + G.weit), 0, 0, s, 1); };

/** Steingolem: kantige Blöcke, Risse und leuchtende Runen. */
function steinkoerper(sp, K, G, P) {
  const T = (z, f, r, o = {}) => P.push({ z, f, r, ...o });
  const block = (p, q, b0, b1) => { const d = Math.atan2(q[1] - p[1], q[0] - p[0]), nx = -Math.sin(d), ny = Math.cos(d), ux = Math.cos(d), uy = Math.sin(d); const L = Math.hypot(q[0] - p[0], q[1] - p[1]); const at = (t, n) => [p[0] + ux * t * L + nx * n, p[1] + uy * t * L + ny * n]; return eck(at(-0.12, b0 * 0.7), at(0.2, b0), at(0.85, b1), at(1.08, b1 * 0.6), at(1.1, -b1 * 0.7), at(0.8, -b1), at(0.1, -b0), at(-0.14, -b0 * 0.6)); };
  const riss = (pts) => D(band(pts, 2, { gerade: true }), 'linie', LIN);
  for (const s of [-1, 1]) {
    const x = s * (K.fX + G.weit);
    T(10, block([s * K.hX, K.hY + 2], [x, 14], 13, 12.4), 'haut', { b: [riss([[s * K.hX - 4, 30], [s * K.hX + 2, 25], [s * K.hX - 1, 20]])] });
    T(12, lage(eck([-14, 0.3], [18, 0.3], [18.4, 8], [12, 15], [-10, 15.4], [-15, 9]), x, 0, 0, s, 1), 'haut', { b: [D(lage(ell(-6, 14.6, 6, 2.6), x, 0, 0, s, 1), 'haar', { min: 1.6 })] });
    const S = s < 0 ? G.rS : G.lS, E = s < 0 ? G.rE : G.lE, H = s < 0 ? G.rH : G.lH, vorn = s < 0 ? G.rVorn : G.lVorn, z = vorn ? 34 : 30, zb = vorn ? 14 : 30;
    T(z, block(S, E, 11, 10.4), 'haut', { zb });
    T(z + 1, block(E, H, 13, 12), 'haut', { zb: zb + 1, b: [riss([[E[0] - 5, E[1] + 2], [E[0] + 1, E[1] - 4], [E[0] - 2, E[1] - 9]])] });
    T(z + 3, lage(eck([-13, -9], [-4, -14], [9, -13], [14, -4], [12, 9], [2, 13], [-10, 11], [-14, 2]), H[0], H[1]), 'haut', { zb: zb + 3, b: [riss([[H[0] - 5, H[1] - 14], [H[0] - 4, H[1] - 5]]), riss([[H[0] + 3, H[1] - 14], [H[0] + 3, H[1] - 5]])] });
    T(z + 4, lage(eck([-16, -9], [-15, 6], [-6, 14], [7, 14.6], [15, 6], [17, -9], [4, -12]), S[0] + s * 3, S[1] + 4, 0, s, 1), 'haut', { zb: Math.max(30, zb) + 4, b: [D(lage(eck([-16, 4], [-8, 16], [8, 17], [15, 7], [8, 8], [2, 5.4], [-4, 9], [-10, 4]), S[0] + s * 3, S[1] + 4, 0, s, 1), 'haar', { l: 0.8 })] });
  }
  const e = emblem(sp.emblem === 'kein' ? 'flamme' : sp.emblem, 0, K.sY - 19, 13);
  T(20, eck([-26, K.bO], [-10, K.bO + 3], [14, K.bO + 1.4], [29, K.bO - 6], [36, K.sY - 8], [30, K.sY - 27], [18, K.sY - 38], [-14, K.sY - 39], [-29, K.sY - 28], [-35, K.sY - 6]), 'haut', { v: [D(e, 'akzent', { l: 1.1 }), riss([[-30, 74], [-22, 70], [-24, 62]]), riss([[24, 92], [20, 84], [27, 78]])], h: [riss([[-20, 96], [-12, 86], [-18, 76]]), riss([[8, 60], [14, 72], [6, 80], [12, 92]])] });
  T(16, eck([-23, K.hY + 12], [22, K.hY + 13], [25, K.hY + 1], [15, K.hY - 9], [-13, K.hY - 10], [-25, K.hY]), 'haut', { b: [riss([[-6, K.hY + 12], [-2, K.hY + 4], [-7, K.hY - 2]])] });
  return P;
}

// ---------------------------------------------------------------------------
// Rücken, Schwanz, Waffen
// ---------------------------------------------------------------------------
function ruecken(sp, K, G) {
  const P = [], a = G.a, id = sp.ruecken, T = (z, zb, f, r, o = {}) => P.push({ z, zb, f, r, ...o });
  if (id === 'umhang') {
    const u = Math.max(3, K.hY * 0.1), b = K.sX + 9 * a;
    const f = sym([0, K.bO + 1.6 * a], [K.bB * 0.7, K.bO + 1.4 * a], [K.sX + 4.6 * a, K.sY], [K.sX + 6.4 * a, K.sY - 14 * a], [b + 1.6 * a, u + 6 * a], [b + 2 * a, u, 1], [b * 0.62, u + 2.6 * a], [b * 0.4, u - 0.6, 1], [0, u + 2 * a]);
    const zopf = (sp.haar === 'zopf' || sp.haar === 'lang') && !['kapuze', 'topfhelm'].includes(sp.kopf); // langes Haar fällt über den Umhang: Zeichen tiefer setzen
    const e = emblem(sp.emblem, 0, zopf ? K.hY + 0.5 * a : K.sY - 13 * a, (zopf ? 9.4 : 11.4) * a);
    const falten = zus(band([[-b * 0.4, K.hY + 6], [-b * 0.4, u + 3]], 1.9), band([[b * 0.4, K.hY + 6], [b * 0.4, u + 3]], 1.9), e ? null : band([[0, K.sY - 10], [0, u + 5]], 1.9), band([[-b * 0.72, K.sY - 10 * a], [-b * 0.8, u + 5]], 1.9), band([[b * 0.72, K.sY - 10 * a], [b * 0.8, u + 5]], 1.9));
    T(-10, 60, f, 'akzent', { h: [D(falten, 'linie', LIN), ...(e ? [D(e, 'hell')] : [])] });
    T(38, 61, sym([0, K.bO + 2.4 * a], [K.bB * 0.62, K.bO + 2.8 * a], [K.sX + 1.4 * a, K.sY + 3.4 * a], [K.sX - 4 * a, K.sY - 1.4 * a], [K.bB * 0.36, K.sY + 0.4 * a], [0, K.sY - 3.4 * a]), 'akzent', { v: [D(ell(0, K.sY - 0.4 * a, 2.9 * a), 'metall', { l: 0.8, min: 1.7 })] });
  } else if (id === 'koecher') {
    const w = -24, x = K.sX * 0.72, y = K.sY - 9 * a, q = K.ws;
    const pfeile = zus(...[-5, 0.4, 5.8].map((d, i) => rund([d - 2.9, 26 + i, 1], [d, 37 + i * 1.6, 1], [d + 2.9, 26 + i, 1], [d + 1.6, 20], [d - 1.6, 20])));
    T(-9, 61, lage(pfeile, x, y, w, q), 'hell', { b: [] });
    T(-8, 62, lage(kasten(-8, -24, 8, 21, 3), x, y, w, q), 'leder', { b: [D(lage(zus(kasten(-10, 13.4, 10, 18), kasten(-10, -20, 10, -15.4)), x, y, w, q), 'akzent', { l: 0.7 })] });
  } else if (id === 'rucksack') {
    T(-9, 61, kasten(-K.sX - 1.4 * a, K.bO - 1 * a, K.sX + 1.4 * a, K.bO + 9.4 * a, 4.6 * a), 'akzent', { b: [D(zus(kasten(-K.sX * 0.62 - 1, 0, -K.sX * 0.62 + 1, 200), kasten(K.sX * 0.62 - 1, 0, K.sX * 0.62 + 1, 200)), 'linie', LIN)] });
    T(-8, 62, kasten(-K.sX + 1 * a, K.hY + 5 * a, K.sX - 1 * a, K.bO, 5 * a), 'leder', { h: [D(kasten(-K.sX + 6 * a, K.hY + 7.6 * a, K.sX - 6 * a, K.hY + 16 * a, 2 * a), 'leder', { l: 1 }), D(kasten(-90, K.sY - 7.4 * a, 90, K.sY - 4.4 * a), 'linie', LIN), D(kasten(-3 * a, K.sY - 11 * a, 3 * a, K.sY - 3 * a, 1), 'metall', { l: 0.8 })] });
  } else if (id === 'federn') {
    const q = K.gross ? 1.5 : 1, y = K.sY - 4 * a;
    const fl = rund([6, 0, 1], [14, 15], [26, 27], [40, 33], [50, 31, 1], [47.4, 21, 1], [49, 12, 1], [43.4, 5.4, 1], [43, -5, 1], [35.6, -8.6, 1], [33, -18, 1], [25, -17.4, 1], [19.4, -24, 1], [13, -17], [6, -9, 1]);
    const det = zus(band([[14, 4], [26, 14], [40, 21]], 1.9), band([[18, -3], [28, 4], [41, 9]], 1.9), band([[17, -10], [26, -5], [36, -2.4]], 1.9));
    T(-12, 58, lage(paar(fl), 0, y, 0, q * a ** 0.5), 'hell', { b: [D(lage(paar(det), 0, y, 0, q * a ** 0.5), 'linie', LIN)] });
  } else if (id === 'haut') {
    const q = K.gross ? 1.5 : 1, y = K.sY - 4 * a;
    const fl = rund([5, 2, 1], [16, 17], [28, 34, 1], [40, 30], [54, 17, 1], [46, 13.4], [43.4, 1, 1], [36, 3.4], [30.6, -9.4, 1], [23, -3], [15, -14, 1], [11, -8], [5, -8, 1]);
    const det = zus(band([[27.6, 31], [36, 18], [43, 3]], 1.9), band([[27, 30], [28.4, 12], [30.4, -6]], 1.9), band([[25, 28], [19, 8], [15.4, -10]], 1.9));
    T(-12, 58, lage(paar(fl), 0, y, 0, q * a ** 0.5), 'akzent', { b: [D(lage(paar(det), 0, y, 0, q * a ** 0.5), 'linie', LIN)] });
  }
  if (K.schwanz) {
    const x = K.fX + G.weit;
    if (K.schwanz === 'echse') T(-4, 23, band([[0, K.hY - 1], [x + 8, 12], [x + 20, 7.4], [x + 29, 15], [x + 28, 27], [x + 22.6, 32.4]], (t) => 11.4 - 8.4 * t), 'haut', { b: [D(zus(...[0.36, 0.5, 0.64, 0.78].map((t) => ell([0, x + 8, x + 20, x + 29][Math.min(3, Math.floor(t * 4))] + 2, 200, 1))), 'linie', LIN)] });
    if (K.schwanz === 'daemon') { T(-4, 23, band([[0, K.hY], [x + 9, 15], [x + 21, 12.4], [x + 27, 22], [x + 22, 33]], (t) => 6.4 - 2.4 * t), 'haut'); T(-3, 24, lage(rund([0, 9.4, 1], [7, 1.4], [0, -3], [-7, 1.4]), x + 21, 36, 14), 'haut'); }
  }
  return P;
}

function inHand(sp, K, G) {
  const P = [], w = WAFFEN[sp.waffe] || WAFFEN.keine, q = K.ws, a = G.a;
  const setze = (teile, x, y, dreh, s, z, zb) => {
    teile.forEach((t, i) => {
      const L = (f) => lage(f, x, y, dreh, s, Math.abs(s));
      P.push({ z: z + i * 0.05, zb: zb + i * 0.05, f: L(t.f), r: t.r, l: t.l, b: (t.b || []).map((d) => ({ ...d, f: L(d.f), min: d.min ? d.min * Math.abs(s) : 0 })) });
    });
  };
  const bodenLaenge = (H, dreh) => (H[1] - 1.2) / Math.max(0.5, Math.cos((dreh * Math.PI) / 180)) / q; // langer Schaft bis zum Boden
  if (sp.waffe !== 'keine') {
    if (w.bogen) {
      const H = G.lH;
      setze(w.teile(), H[0], H[1], 0, q, 31.5, 31.5);
      const bogen = P[P.length - 3 + 0];
      if (G.spann) {
        // gespannte Sehne und Pfeil
        const o = [H[0] - 9.6 * q, H[1] + 41 * q], u = [H[0] - 9.6 * q, H[1] - 41 * q], z = [G.rH[0] + 1.5, G.rH[1]];
        bogen.f = zus(band([o, z], 1.2, { gerade: true }), band([u, z], 1.2, { gerade: true })); bogen.z = 33; bogen.zb = 13;
        const y = G.rH[1], x1 = H[0] + 13 * q;
        P.push({ z: 36.5, zb: 16.5, f: kasten(G.rH[0] - 3, y - 2.3, x1, y + 2.3), r: 'hell' });
        P.push({ z: 36.6, zb: 16.6, f: eck([x1 + 12 * q, y], [x1 - 1.4, y + 6.4 * q], [x1 - 1.4, y - 6.4 * q]), r: 'metall' });
      } else {
        // Pfeil in der freien Hand
        const R = G.rH;
        P.push({ z: 31.2, zb: 31.2, f: lage(kasten(-2.3, -16, 2.3, 24), R[0], R[1], 12, q), r: 'leder' });
        P.push({ z: 31.3, zb: 31.3, f: lage(eck([0, 36], [6.2, 22.6], [-6.2, 22.6]), R[0], R[1], 12, q), r: 'metall' });
        P.push({ z: 31.3, zb: 31.3, f: lage(eck([0, -9.4], [5.6, -14.4], [5.6, -25], [0, -20.6], [-5.6, -25], [-5.6, -14.4]), R[0], R[1], 12, q), r: 'hell' });
      }
    } else if (w.quer) setze(w.teile(), G.mitte[0], G.mitte[1], G.quer, q, 33, 9);
    else if (G.wache !== undefined) {
      const T0 = w.teile(40, sp), top = Math.max(...T0.map((t) => kasten4(t.f)[3])), s = Math.min(q * 1.1, (G.wache - 1.6) / top);
      setze(T0, 0, (top * s) + 1.4, 180, s, 33, 9);
      const gy = top * s + 1.4; // Hände an den Griff
      G.rH[1] = gy + 3 * a; G.lH[1] = gy - 3.6 * a;
    } else {
      const H = G.rH, u = w.lang ? bodenLaenge(H, G.wD) : 0;
      const Tn = w.teile(u, sp), vorne = w.zwei && sp.haltung === 'angriff';
      setze(Tn, H[0], H[1], G.wD, q, vorne ? 33 : 31.5, vorne ? 9 : 31.5);
    }
  }
  const n = NEBEN[sp.neben] || NEBEN.keine, H = G.lH;
  if (n.schild) {
    const S = schildForm(sp.neben), s = K.gross ? 1.5 : Math.max(0.84, Math.min(1.06, q * 1.04)), x = H[0] - 1.4 * a, y = Math.max(H[1] + 1.4 * a, -kasten4(S.f)[1] * s + 1.4), L = (f) => lage(f, x, y, 0, s);
    const e = emblem(sp.emblem, 0, S.y, S.r);
    const v = [D(L(S.feld), 'stoff', { l: 0.8 })];
    if (sp.neben === 'rundschild' && !e) v.push(D(L(ell(0, 0, 5.4)), 'metall', { l: 0.9 }));
    if (sp.neben !== 'rundschild' && !e) v.push(D(L(zus(kasten(-1.8, -30, 1.8, 30), kasten(-20, 3, 20, 6.6))), 'metall'));
    if (e) v.push(D(L(e), 'hell'));
    P.push({ z: 62, zb: 6, f: L(S.f), r: 'metall', rb: 'leder', v, h: [D(L(zus(kasten(-1, -30, 1, 30), kasten(-9.4, -30, -7.6, 30), kasten(7.6, -30, 9.4, 30))), 'linie', LIN), D(L(kasten(-14, -2.6, 14, 2.6)), 'metall', { l: 0.7 })] });
  } else if (n.waffe) {
    const Tn = WAFFEN[n.waffe].teile(0, sp).map((t) => ({ ...t, f: spiegel(t.f), b: (t.b || []).map((d) => ({ ...d, f: spiegel(d.f) })) }));
    setze(Tn, H[0], H[1], G.nD, q, 31.5, 31.5);
  } else if (n.teile) setze(n.teile(sp), H[0] + (sp.neben === 'buch' ? 1.4 * a : 0), H[1], sp.neben === 'laterne' ? 0 : G.nD * 0.6, q, sp.neben === 'buch' || sp.neben === 'kugel' ? 34 : 31.5, sp.neben === 'buch' || sp.neben === 'kugel' ? 13 : 31.5);
  return P;
}

/**
 * Figur aufbauen. sp: Angaben (volk, haltung, waffe, neben, ruestung, kopf, haar, bart, gesicht, ruecken, emblem, gespiegelt).
 * Ergebnis: { teile, hoehe (Scheitel), kasten: [x0, y0, x1, y1], fuss: [x0, x1], hinweise }.
 */
export function baueFigur(sp0) {
  const { sp, hinweise } = passend(sp0);
  const K = VOELKER[sp.volk] || VOELKER.mensch, G = haltung(sp, K);
  const hand = inHand(sp, K, G); // zuerst: „Wache“ passt die Hände an die Waffe an
  let teile = [...ruecken(sp, K, G), ...koerper(sp, K, G), ...hand];
  for (const t of kopfTeile(sp)) {
    const L = (f) => lage(f, 0, K.kY, 0, K.kS), M = (ds) => (ds || []).map((d) => ({ ...d, f: L(d.f), min: d.min ? d.min * K.kS : 0 }));
    teile.push({ ...t, f: L(t.f), v: M(t.v), h: M(t.h), b: M(t.b) });
  }
  if (sp.gespiegelt) teile = teile.map((t) => ({ ...t, f: spiegel(t.f), v: (t.v || []).map((d) => ({ ...d, f: spiegel(d.f) })), h: (t.h || []).map((d) => ({ ...d, f: spiegel(d.f) })), b: (t.b || []).map((d) => ({ ...d, f: spiegel(d.f) })) }));
  teile = teile.filter((t) => t.f.a.length);
  const kb = teile.map((t) => kasten4(t.f)).reduce((A, B) => [Math.min(A[0], B[0]), Math.min(A[1], B[1]), Math.max(A[2], B[2]), Math.max(A[3], B[3])]);
  const x = K.fX + G.weit + K.bein[1] + 4;
  return { teile, sp, hoehe: K.kY + 18 * K.kS, hals: K.kY - 19 * K.kS, kasten: kb, fuss: [-x, x], hinweise };
}
