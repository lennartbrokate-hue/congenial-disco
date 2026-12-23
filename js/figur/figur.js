// figur.js – setzt aus Volk, Haltung, Rüstung, Waffen, Kopf und Rücken die Teile einer Figur zusammen.
// Ergebnis: Teile mit Reihenfolge für vorn und hinten (siehe umriss.js), noch in Zeichen-Einheiten.
//
// Zeichenregeln (Version 2, „Klare Kontur“): 1 Einheit sind 0,35 mm im Maßstab 32 mm. Die schwarze Kontur ist
// rund 3 Einheiten breit, Farbflächen und schwarze Einzelheiten mindestens 2,7. Ein Teil unter 6 Einheiten Breite
// verschwindet deshalb in der Kontur. Einzelheiten als Flächen zeichnen, nicht als Striche.
import { spiegel, lage, kasten4, abb, kennlinie } from './formen.js';
import { WAFFEN, NEBEN } from './waffen.js';
import { kopfTeile } from './koepfe.js';
import { koerper } from './koerper.js';
import { ruecken, inHand } from './beiwerk.js';
import { TIERE, baueTier } from './tiere.js';
import { geschirr, anKopf, reiterBeine, reiterUmhang } from './reiter.js';

/**
 * Körpermaße der Völker (Einheiten, ein Mensch ist 100 hoch). Die Rüstungen sind einmal am Menschen gezeichnet und
 * werden auf das Volk umgerechnet: y = Höhen von [Knie, Schritt, Gürtel unten, Gürtel oben, Brust, Halsansatz],
 * x = Breitenfaktoren an [Fuß, Schritt, Taille, Brust, Hals]; bein, arm, hand = Dicke; aL = Armlänge.
 * h: Scheitelhöhe, base: übliche Base im Maßstab 32 mm, ws: Größe der Waffen, gross: große Figur.
 */
export const VOELKER = {
  mensch: { label: 'Mensch', base: 32, h: 107, y: [26, 48, 51.5, 57.5, 70, 80], x: [1, 1, 1, 1, 1], bein: 1, sX: 17.4, sY: 74.4, aL: 1, arm: 1, hand: 1, kY: 91.6, kS: 1.08, ws: 1 },
  elf: { label: 'Elf', base: 32, h: 111, y: [28.5, 52.4, 56, 61.6, 74.4, 84], x: [0.95, 0.92, 0.94, 0.94, 0.94], bein: 0.92, sX: 16, sY: 78.4, aL: 1.05, arm: 0.92, hand: 0.94, kY: 95.6, kS: 1.06, ws: 1 },
  zwerg: { label: 'Zwerg', base: 32, h: 82, y: [15.6, 27.6, 29.6, 37, 47, 56], x: [1.3, 1.45, 1.8, 1.6, 1.3], bein: 1.35, sX: 26, sY: 50.4, aL: 0.84, arm: 1.3, hand: 1.24, kY: 63.6, kS: 1.2, ws: 0.88, vorn: true },
  halbling: { label: 'Halbling', base: 25, h: 72, y: [15.6, 27.4, 29, 35.4, 43, 50], x: [0.92, 0.96, 1.06, 1, 1], bein: 1, sX: 16.6, sY: 45.6, aL: 0.7, arm: 0.92, hand: 0.94, kY: 57, kS: 1.06, ws: 0.82 },
  ork: { label: 'Ork', base: 40, h: 103, y: [23.6, 44.6, 46.6, 53.6, 75, 89], x: [1.62, 1.62, 1.95, 1.8, 1.5], bein: 1.62, sX: 28.4, sY: 79.4, aL: 1.12, arm: 1.42, hand: 1.42, kY: 87, kS: 1, ws: 1.12, vorn: true },
  goblin: { label: 'Goblin', base: 25, h: 70, y: [15, 26, 28, 34.4, 41.6, 48], x: [1, 1, 1.06, 1, 0.9], bein: 0.94, sX: 17.4, sY: 42.6, aL: 0.8, arm: 0.92, hand: 1, kY: 54, kS: 1.28, ws: 0.84, vorn: true },
  skelett: { label: 'Skelett', base: 32, h: 107, y: [26, 48, 51.5, 57.5, 70, 80], x: [0.96, 0.9, 0.86, 0.96, 0.9], bein: 0.76, sX: 17, sY: 74.6, aL: 1.02, arm: 0.74, hand: 0.9, kY: 91.4, kS: 1.06, ws: 1 },
  echse: { label: 'Echsenvolk', base: 32, h: 106, y: [25, 46, 49.4, 55.4, 69, 79], x: [1.16, 1.14, 1.2, 1.2, 1.2], bein: 1.16, sX: 20, sY: 73.4, aL: 1.02, arm: 1.12, hand: 1.1, kY: 91.4, kS: 1.04, ws: 1, schwanz: 'echse' },
  daemon: { label: 'Dämon', base: 32, h: 110, y: [27, 50, 53.4, 59.4, 73, 83], x: [1.06, 1.06, 1.1, 1.24, 1.1], bein: 1.06, sX: 20.4, sY: 77, aL: 1.05, arm: 1.12, hand: 1.08, kY: 94.4, kS: 1.06, ws: 1.02, schwanz: 'daemon' },
  troll: { label: 'Troll', base: 50, gross: true, h: 136, y: [31, 57, 58, 68, 98, 117], x: [2.3, 2.3, 3.3, 2.7, 2.2], bein: 2.2, sX: 43, sY: 104, aL: 1.72, arm: 2.1, hand: 2, kY: 111, kS: 1.5, ws: 1.62, vorn: true },
  minotaurus: { label: 'Minotaurus', base: 50, gross: true, h: 140, y: [36, 64, 67, 75, 99, 114], x: [1.9, 1.8, 2.2, 2.3, 2], bein: 1.74, sX: 36.6, sY: 104.6, aL: 1.5, arm: 1.78, hand: 1.7, kY: 119, kS: 1.42, ws: 1.5, vorn: true, hufe: true },
  golem: { label: 'Steingolem', base: 50, gross: true, h: 136, y: [32, 58, 60, 68, 96, 114], x: [2.1, 2.3, 2.9, 2.6, 2.2], bein: 2.3, sX: 42, sY: 102, aL: 1.6, arm: 2.2, hand: 2.2, kY: 116, kS: 1.44, ws: 1.62, stein: true, vorn: true },
};

export const HALTUNGEN = { bereit: 'Bereit', angriff: 'Angriff', wache: 'Wache' };
/** Arten: zu Fuß, auf einem Reittier oder ein Tier allein. */
export const ARTEN = { fuss: 'Zu Fuß', reiter: 'Beritten', tier: 'Tier' };
export { TIERE, POSEN } from './tiere.js';
export { GESCHIRR } from './reiter.js';
export { RUESTUNGEN } from './koerper.js';
export { RUECKEN } from './beiwerk.js';
/** Waffen, auf die sich die Haltung „Wache“ stützen kann. */
const PLANTBAR = new Set(['schwert', 'saebel', 'hackmesser', 'grossschwert', 'axt', 'doppelaxt', 'hammer', 'keule', 'streitkolben']);

/** Unmögliche Kombinationen auflösen (z. B. Bogen und Schild). Rückgabe: neue Angaben und Hinweise. */
export function passend(sp0) {
  const sp = { ...sp0 }, hinweise = [];
  const w = WAFFEN[sp.waffe] || WAFFEN.keine, n = NEBEN[sp.neben] || NEBEN.keine;
  if (sp.art === 'reiter') {
    if (sp.haltung === 'wache') sp.haltung = 'bereit';
    if (n.waffe || (n !== NEBEN.keine && (w.bogen || w.quer || (w.zwei && sp.haltung === 'angriff')))) { sp.neben = 'keine'; hinweise.push(n.waffe ? 'Im Sattel hält die zweite Hand die Zügel – eine zweite Waffe geht nur zu Fuß.' : 'Beide Hände sind an der Waffe – die zweite Hand bleibt frei von Schild und Gegenstand.'); }
    return { sp, hinweise };
  }
  if (sp.haltung === 'wache' && !PLANTBAR.has(sp.waffe)) { sp.haltung = 'bereit'; hinweise.push('Die Haltung „Wache“ stützt sich auf Schwert, Axt, Hammer oder Keule – mit dieser Waffe steht die Figur bereit.'); }
  if (n !== NEBEN.keine && (w.bogen || w.quer || sp.haltung === 'wache' || (w.zwei && sp.haltung === 'angriff'))) { sp.neben = 'keine'; hinweise.push('Beide Hände sind an der Waffe – die zweite Hand bleibt frei von Schild und Gegenstand.'); }
  if (VOELKER[sp.volk].stein) { sp.ruestung = 'stein'; sp.haar = 'glatze'; sp.bart = 'kein'; }
  return { sp, hinweise };
}

/** Umrechnung vom Menschen auf das Volk: W für Rumpf und Kleidung, B für die Beine, R für Röcke (gehen mit den Beinen mit). */
function umrechnung(K, G) {
  const [kn, hi, gu, go, br, ha] = K.y, [fu, hx, tx, bx, nx] = K.x;
  const Y = kennlinie([[0, 0], [26, kn], [48, hi], [51.5, gu], [57.5, go], [70, br], [80, ha]]);
  const X = kennlinie([[0, fu], [26, fu + (hx - fu) * 0.5], [48, hx], [54.5, tx], [70, bx], [80, nx], [90, nx]]);
  const mitte = kennlinie([[0, 12], [9, 10.3], [26, 9], [50, 7.6]]);
  const schritt = (s, y) => (s < 0 ? -G.fL : G.fR) * Math.max(0, 1 - y / 50);
  return {
    Y, X, W: (f) => abb(f, ([x, y]) => [x * X(Math.max(0, y)), Y(y)]),
    /** f: linkes Bein (x < 0) am Menschen; s = 1 spiegelt es nach rechts. */
    B: (s, f) => abb(f, ([x, y]) => { const c = mitte(y); return [-s * (x + c) * K.bein + s * c * X(Math.max(0, y)) + schritt(s, y), Y(y)]; }),
    R: (f) => abb(f, ([x, y]) => [x * X(Math.max(0, y)) + (schritt(x < 0 ? -1 : 1, y) * Math.min(1, Math.abs(x) / 12)) * 0.8, Y(y)]),
  };
}

// ---------------------------------------------------------------------------
// Haltung: Schultern (S), Ellbogen (E), Hände (H), Lage der Waffe, Stand der Füße
// ---------------------------------------------------------------------------
function haltung(sp, K) {
  const a = K.aL, w = WAFFEN[sp.waffe] || WAFFEN.keine, n = NEBEN[sp.neben] || NEBEN.keine, q = K.ws;
  const S = (s) => [s * K.sX, K.sY], ab = (s, x, y) => [s * (K.sX + x * a), K.sY + y * a];
  // Füße: links steht das Standbein, rechts ist leicht ausgestellt
  const weit = Math.sqrt(K.x[0]) * Math.min(1, K.h / 94), G = { a, s: q, fL: 0, fR: 5 * weit, rS: S(-1), lS: S(1), spann: false };
  const setze = (arm, E, H) => { G[arm + 'E'] = E; G[arm + 'H'] = H; };
  // Schildarm und freie Hand: hängend, zur Faust geballt
  setze('l', ab(1, 3.6, -16.6), ab(1, 6.6, -32.6));
  if (n.schild) setze('l', ab(1, 5, -16), ab(1, 6, -27));
  else if (n.hoch) { setze('l', ab(1, 8, -17), ab(1, 17.4, -8)); G.nD = -8; } // hochgehalten
  else if (n.vorn) { setze('l', ab(1, 5.4, -17), ab(1, -3, -19)); G.nD = -4; } // vor der Brust
  else if (n.waffe) { setze('l', ab(1, 3.4, -16.4), ab(1, 9, -32)); G.nD = -senkrecht(n.waffe, G.lH[1], q); }
  else if (n.unten) setze('l', ab(1, 9, -14.6), ab(1, 20, -6)); // Laterne: seitlich angehoben, sie hängt frei neben dem Körper
  // Waffenarm
  if (sp.waffe === 'keine') setze('r', ab(-1, 3.6, -16.6), ab(-1, 6.6, -32.6));
  else if (w.lang || (w.schwer && sp.haltung === 'bereit')) { setze('r', ab(-1, 8.4, -18), ab(-1, 19, -8.6)); G.wD = 3; G.stehend = true; }
  else if (w.hoch) { setze('r', ab(-1, 7.4, -17.4), ab(-1, 14, -9)); G.wD = 14; }
  else if (w.gross) { setze('r', ab(-1, 5.6, -16.4), ab(-1, 15, -29)); G.wD = 6; } // Klinge aufrecht neben dem Körper
  else { setze('r', ab(-1, 3, -16.4), ab(-1, 9, -32.6)); G.wD = 180 - senkrecht(sp.waffe, G.rH[1], q); }
  if (sp.haltung === 'angriff') {
    G.fL = 7 * weit; G.fR = 11 * weit;
    if (w.zwei) { // beidhändig schräg vor dem Körper, Spitze links oben
      const u = (36 * Math.PI) / 180, m = [-1.5 * a, K.sY - 21 * a], at = (d) => [m[0] - Math.sin(u) * d * q, m[1] + Math.cos(u) * d * q];
      G.rH = at(5.6); G.lH = at(-9); G.rE = ab(-1, 6, -16); G.lE = ab(1, 6.4, -17); G.rVorn = G.lVorn = true; G.wD = 36; G.schraeg = m;
    } else if (sp.waffe === 'banner') { setze('r', ab(-1, 11.4, -9), ab(-1, 15.4, 5.4)); G.wD = 6; } // steiler: das Tuch soll nicht zu weit ausladen
    else if (w.lang) { setze('r', ab(-1, 12.6, -9), ab(-1, 19.6, 5)); G.wD = 15; }
    else if (w.schwer) { setze('r', ab(-1, 14.6, -4), ab(-1, 20.6, 11)); G.wD = 14; }
    else if (sp.waffe !== 'keine' && !w.bogen && !w.quer) { setze('r', ab(-1, 14, -3.4), ab(-1, 18, 12.6)); G.wD = 21; }
    else if (sp.waffe === 'keine') setze('r', ab(-1, 13, -6), ab(-1, 19, 9));
    if (n.schild) setze('l', ab(1, 8.4, -12), ab(1, 12.6, -20));
    if (n.waffe) { setze('l', ab(1, 9, -13), ab(1, 20, -19)); G.nD = -62; }
    if (n === NEBEN.keine && !w.zwei) setze('l', ab(1, 9.6, -13.6), ab(1, 21, -17));
  }
  if (w.bogen) {
    if (sp.haltung === 'angriff') { // gespannt, zur Seite gezielt
      setze('l', ab(1, 13, -2), ab(1, 27, -1)); G.rH = [K.sX * 0.1, K.sY - 1 * a]; G.rE = ab(-1, 11.4, -4); G.rVorn = true; G.spann = true;
    } else { setze('l', ab(1, 7.4, -16), ab(1, 16, -23)); setze('r', ab(-1, 3.4, -16.6), ab(-1, 8, -32)); }
  }
  if (w.quer) {
    const hoch = sp.haltung === 'angriff', breit = Math.max(0, K.sX - 17.4 * a); G.quer = hoch ? 90 : 54; G.mitte = hoch ? [-6 * a - breit * 0.9, K.sY - 8 * a] : [-4 * a - breit * 0.4, K.sY - 24 * a];
    const u = (G.quer * Math.PI) / 180, at = (d) => [G.mitte[0] - Math.sin(u) * d * q, G.mitte[1] + Math.cos(u) * d * q];
    G.rH = at(9); G.lH = at(-12); G.rE = ab(-1, 6.4, -15); G.lE = ab(1, 6.8, -16.4); G.rVorn = G.lVorn = true;
  }
  if (sp.art === 'reiter') { // im Sattel: Waffe immer über dem Tier, freie Hand am Zügel
    const auf = sp.haltung === 'angriff';
    G.stehend = false; G.reiter = true;
    if (n === NEBEN.keine && !w.bogen && !w.quer && !(w.zwei && auf)) setze('l', ab(1, 4.6, -16.4), ab(1, -4, -27));
    if (w.bogen || w.quer || (w.zwei && auf) || sp.waffe === 'keine') { /* wie zu Fuß */ } else if (w.lang && auf && sp.waffe !== 'banner') { setze('r', ab(-1, 5.4, -16.6), ab(-1, -11, -22)); G.lanze = LANZE[sp.tier] ?? -100; G.wD = G.lanze; G.rVorn = true; } // Lanze eingelegt
    else if (w.lang) { setze('r', ab(-1, 9.4, -15.6), ab(-1, 21, -9)); G.wD = 7; }
    else if (!auf) { setze('r', ab(-1, 9.6, -14.4), ab(-1, 21, -4)); G.wD = w.schwer || w.gross ? 9 : 20; }
    return G;
  }
  if (sp.haltung === 'wache') {
    G.fL = 2.4 * weit; G.fR = 4.6 * weit; G.wache = K.sY - 14.6 * a;
    G.rH = [-3 * a, G.wache]; G.lH = [3 * a, G.wache - 5.4 * a]; G.rE = ab(-1, 7.2, -18.4); G.lE = ab(1, 7.2, -19); G.rVorn = G.lVorn = true; G.wD = 180;
  }
  return G;
}
/** Eingelegte Lanze (Grad gegen die Senkrechte): unter dem Kopf des Tiers hindurch, beim Wildschwein über ihn hinweg. */
const LANZE = { pferd: -100, hirsch: -101, wolf: -107, baer: -117, loewe: -116, wildschwein: -83, spinne: -78 };
/** Winkel gegen die Senkrechte, unter dem eine gesenkte Waffe gerade über dem Boden endet. */
function senkrecht(id, y, q) {
  const L = Math.max(...WAFFEN[id].teile(0, {}).map((t) => kasten4(t.f)[3])) * q;
  return Math.max(24, Math.min(76, (Math.acos(Math.min(1, Math.max(0.1, (y - 3.4) / L))) * 180) / Math.PI));
}

/**
 * Figur aufbauen. sp: Angaben (volk, haltung, waffe, neben, ruestung, kopf, haar, bart, gesicht, ruecken, emblem, gespiegelt).
 * Ergebnis: { teile, hoehe (Scheitel), kasten: [x0, y0, x1, y1], fuss: [x0, x1], hinweise }.
 */
export function baueFigur(sp0) {
  if (sp0.art === 'tier') return baueTierfigur(sp0);
  if (sp0.art === 'reiter' && !VOELKER[sp0.volk].gross && TIERE[sp0.tier]?.reit) return baueReiter(sp0);
  const { sp, hinweise } = passend(sp0);
  const K = VOELKER[sp.volk] || VOELKER.mensch, G = haltung(sp, K), U = umrechnung(K, G);
  const hand = inHand(sp, K, G); // zuerst: „Wache“ passt die Hände an die Waffe an
  let teile = [...ruecken(sp, K, G, U), ...koerper(sp, K, G, U), ...hand];
  const zu = K.vorn ? 14 : 0; // Kopf sitzt bei gebeugten Völkern vor den Schultern
  const bogen = WAFFEN[sp.waffe].bogen;
  for (const t of kopfTeile(sp)) {
    if (t.wind && bogen && sp.ruecken === 'koecher') continue; // sonst liegen Haar und Pfeile übereinander
    const dreht = t.wind && bogen; // beim Bogen weht das Haar von der Sehne weg
    teile.push({ ...drehe(t, (f) => lage(dreht ? spiegel(f) : f, 0, K.kY, 0, K.kS), K.kS), z: t.z > 30 ? t.z + zu : t.z });
  }
  if (sp.gespiegelt) teile = teile.map((t) => drehe(t, spiegel, 1));
  teile = teile.filter((t) => t.f.a.length);
  // Mitte zwischen den Füßen auf die Mitte der Base setzen
  const f = teile.filter((t) => t.fuss).map((t) => kasten4(t.f)), x0 = Math.min(...f.map((b) => b[0])), x1 = Math.max(...f.map((b) => b[2])), m = (x0 + x1) / 2;
  teile = teile.map((t) => drehe(t, (g) => lage(g, -m, 0), 1));
  const kb = teile.map((t) => kasten4(t.f)).reduce((A, B) => [Math.min(A[0], B[0]), Math.min(A[1], B[1]), Math.max(A[2], B[2]), Math.max(A[3], B[3])]);
  return { teile, sp, hoehe: K.h, kasten: kb, fuss: [x0 - m, x1 - m], hinweise };
}

/** Teil samt Einzelheiten mit fn umrechnen; s: Größenfaktor für die Strichbreiten. */
export function drehe(t, fn, s = 1) {
  const D = (ds) => (ds || []).map((d) => ({ ...d, f: fn(d.f), s: d.s ? d.s * s : 0 }));
  return { ...t, f: fn(t.f), b: D(t.b), v: D(t.v), h: D(t.h), g: D(t.g) };
}

const rahmen4 = (teile) => teile.map((t) => kasten4(t.f)).reduce((A, B) => [Math.min(A[0], B[0]), Math.min(A[1], B[1]), Math.max(A[2], B[2]), Math.max(A[3], B[3])]);
/** Fertig machen: spiegeln und so auf die Base setzen, dass Füße und Gewicht über ihr liegen. */
function aufstellen(teile, sp, hoehe, hinweise) {
  teile = teile.filter((t) => t.f.a.length);
  if (sp.gespiegelt) teile = teile.map((t) => drehe(t, spiegel, 1));
  const f = teile.filter((t) => t.fuss).map((t) => kasten4(t.f)), x0 = Math.min(...f.map((b) => b[0])), x1 = Math.max(...f.map((b) => b[2])), K = rahmen4(teile), m = ((x0 + x1) / 2) * 0.6 + ((K[0] + K[2]) / 2) * 0.4;
  teile = teile.map((t) => drehe(t, (g) => lage(g, -m, 0), 1));
  return { teile, sp, hoehe, kasten: rahmen4(teile), fuss: [x0 - m, x1 - m], hinweise };
}
/** Tier mit Geschirr, vergrößert um q. */
function tierMitGeschirr(sp, q, reiter) {
  const T = baueTier(sp.tier, { pose: sp.pose, reiter }), extra = geschirr(sp.tier, T, { geschirr: sp.geschirr, emblem: sp.emblem, reiter, sitz0: T.sitz0, umhang: reiter && sp.ruecken === 'umhang' && !sp.gespiegelt });
  const teile = [...T.teile, ...extra.filter((e) => e.f)];
  if (T.A) anKopf(teile, extra, T.A);
  return { ...T, teile: q === 1 ? teile : teile.map((t) => drehe(t, (f) => lage(f, 0, 0, 0, q), q)), sitz: T.sitz && T.sitz.map((v) => v * q) };
}
/** Tier allein: wildes Tier oder Begleiter. */
function baueTierfigur(sp0) {
  const sp = { ...sp0 }, id = TIERE[sp.tier] ? sp.tier : 'wolf';
  sp.tier = id;
  const T = tierMitGeschirr(sp, 1, false);
  return aufstellen(T.teile, sp, Math.max(...T.teile.map((t) => kasten4(t.f)[3])), []);
}
/** Größe des Reittiers: wächst mit dem Volk; kleine Tiere sind als Reittier größer als in der Wildnis. */
const REITGROESSE = { pferd: 1, hirsch: 1.04, baer: 1.12, loewe: 1.26, wolf: 1.32, wildschwein: 1.26, spinne: 1.24 };
export const reitgroesse = (volk, tier) => Math.max(0.8, (VOELKER[volk].h / 107) ** 0.5) * REITGROESSE[tier];

/** Reiter: Oberkörper wie zu Fuß, aber im Sattel; Beine an den Flanken. */
function baueReiter(sp0) {
  const { sp, hinweise } = passend(sp0), K = VOELKER[sp.volk], q = reitgroesse(sp.volk, sp.tier), T = tierMitGeschirr(sp, q, true), G = haltung(sp, K), U = umrechnung(K, G);
  const w = WAFFEN[sp.waffe] || WAFFEN.keine, hand = inHand(sp, K, G);
  // vom stehenden Körper bleiben Rumpf, Arme, Gürtel und Hals – Beine und Röcke haben vorn und hinten dieselbe Lage unter 19,5
  let R = [...koerper(sp, K, G, U).filter((t) => !(t.fuss || (t.z === t.zb && t.z < 19.5))), ...hand];
  if (sp.ruecken === 'umhang') R.push(...reiterUmhang(sp, K, U.Y, Math.max(K.x[3], (K.sX + 5 * K.arm) / 22.4)));
  else R.push(...ruecken({ ...sp }, { ...K, schwanz: null }, G, U));
  const zu = K.vorn ? 14 : 0;
  for (const t of kopfTeile(sp)) {
    if (t.wind && w.bogen && sp.ruecken === 'koecher') continue;
    R.push({ ...drehe(t, (f) => lage(t.wind ? spiegel(f) : f, 0, K.kY, 0, K.kS), K.kS), z: t.z > 30 ? t.z + zu : t.z }); // Haar weht nach hinten
  }
  if (w.bogen) R = R.map((t) => drehe(t, spiegel, 1)); // Schütze zielt über die Kruppe nach hinten
  // auf den Sattel setzen: Hüfte auf die Sitzfläche, beim Aufbäumen leicht mit nach hinten geneigt
  const [sx, sy] = T.sitz, hy = K.y[1], neig = T.kipp * 0.3, hoch = 2.5 * q, S = (f) => lage(lage(f, 0, -hy), sx, sy + hoch, neig);
  R = R.map((t) => ({ ...drehe(t, S, 1), zb: t.zb < 19 ? t.zb - 30 : t.zb })); // was vor dem Reiter ist, liegt von hinten gesehen hinter dem Tier
  const B = reiterBeine(sp, K, sx, sy + hoch, TIERE[sp.tier].vorn).map((t) => (T.kipp ? drehe(t, (f) => lage(lage(f, -sx, -sy - hoch), sx, sy + hoch, T.kipp * 0.7), 1) : t));
  return aufstellen([...T.teile, ...B, ...R], sp, sy + hoch + K.h - hy, hinweise);
}
