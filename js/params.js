// params.js – Farben, Vorlagen, Standardwerte und Grenzen des Figurengenerators.
// Ohne Geometriekern, damit Oberfläche, Rechenprozess und Tests dieselben Angaben nutzen.
import { VOELKER, HALTUNGEN, RUESTUNGEN, RUECKEN, ARTEN, TIERE, POSEN, GESCHIRR, reitgroesse, baueFigur } from './figur/figur.js';
import { normZubehoer } from './zubehoer/katalog.js';
import { WAFFEN, NEBEN } from './figur/waffen.js';
import { HAARE, BAERTE, GESICHTER, KOPFTEILE } from './figur/koepfe.js';
import { EMBLEME } from './figur/embleme.js';

export const VERSION = '3.1';

/** Druckwerte (mm) – fest hinterlegt; nach dem ersten Probedruck hier anpassen. */
export const DRUCK = {
  farbtiefe: 0.6, // Farbeinlagen vorn und hinten: 3 Schichten, deckt auch Weiß auf Schwarz
  boden: 0.8, // Boden unter dem Steckschlitz
  huegel: 1.2, // kleiner Fels um den Schlitz, gibt der Figur mehr Halt
  spiel: 0.2, // Luft je Seite zwischen Steg und Schlitz
  rippe: 0.3, // zwei Klemmrippen an der hinteren Schlitzwand
  gravur: 0.4, // Hersteller und Charge auf der Unterseite
};

const M = (id, label, color) => ({ id, label, color, kind: 'PLA-Matte' });
const B = (id, label, color) => ({ id, label, color, kind: 'PLA' });
/** Filamente der Standardpalette (Wissensspeicher Dokument 08): PLA Matte, kräftige Töne in PLA Basic. */
export const PALETTE = [
  M('schwarz', 'Schwarz', '#000000'), M('weiss', 'Weiß', '#FFFFFF'), M('grau', 'Grau', '#9B9EA0'), M('beige', 'Beige', '#E8DBB7'),
  M('braun', 'Braun', '#AE835B'), M('terrakotta', 'Terrakotta', '#B15533'), M('rot', 'Rot', '#DE4343'), B('gelb', 'Sonnenblumen-Gelb', '#FEC600'),
  M('gruen', 'Grün', '#61C680'), M('dunkelgruen', 'Dunkelgrün', '#68724D'), B('bambusgruen', 'Bambusgrün', '#00AE42'), B('tuerkis', 'Türkis', '#00B1B7'),
  M('eisblau', 'Eisblau', '#A3D8E1'), M('marineblau', 'Marineblau', '#0078BF'), B('nachtblau', 'Nachtblau', '#0A2989'), B('magenta', 'Magenta', '#EC008C'),
  B('rotbasic', 'Rot kräftig', '#C12E1F'), B('kobaltblau', 'Kobaltblau', '#0056B8'),
];
export const farbeVon = (id) => PALETTE.find((f) => f.id === id) || (/^#[0-9a-f]{6}$/i.test(id) ? { id, label: 'Eigene Farbe', color: id.toUpperCase(), kind: 'PLA' } : PALETTE[0]);

/** Farbrollen; jede bekommt eins der vier Filamente der Figur. */
export const ROLLEN = {
  linie: 'Kontur und Kern', haut: 'Haut', haar: 'Haare und Bart', stoff: 'Kleidung', akzent: 'Umhang, Besatz', hose: 'Hose und Ärmel', metall: 'Metall',
  leder: 'Leder und Stiefel', holz: 'Holz und Griffe', hell: 'Augen, Zähne, Zeichen',
  fell: 'Fell des Tiers', fell2: 'Schnauze und Bauch', maehne: 'Mähne und Schweif', kopf: 'Kopf', horn: 'Zähne', auge: 'Augen des Tiers', huf: 'Hufe', decke: 'Satteldecke', fels: 'Felsen',
  sockel: 'Base', boden: 'Boden der Base', rand: 'Rand und Schrift',
};
export const TIERROLLEN = ['fell', 'fell2', 'maehne', 'kopf', 'horn', 'auge', 'huf', 'decke', 'fels'];
/** Eigene Namen einzelner Rollen je Volk. */
export const ROLLEN_VOLK = { skelett: { haut: 'Knochen' }, golem: { haut: 'Stein', haar: 'Moos', akzent: 'Runen' }, minotaurus: { haut: 'Fell', hell: 'Hörner, Schnauze' }, daemon: { hell: 'Hörner, Augen' }, echse: { akzent: 'Kamm, Besatz' } };
/** Eigene Namen je Tier; allein: Rollen, die bei einem Tier ohne Reiter anders heißen. */
export const ROLLEN_TIER = {
  wolf: { horn: 'Zähne' }, baer: { horn: 'Zähne und Krallen' }, wildschwein: { maehne: 'Borstenkamm', fell2: 'Rüssel', horn: 'Hauer' }, hirsch: { fell2: 'Brust und Schwanz', horn: 'Geweih' }, loewe: { maehne: 'Mähne und Quaste' },
  spinne: { fell: 'Panzer und Beine', fell2: 'Zeichnung', horn: 'Fänge' }, adler: { fell: 'Gefieder', fell2: 'Bauch und Schwanz', horn: 'Schnabel und Krallen' },
  allein: { fell: 'Fell', auge: 'Augen', leder: 'Sattel und Riemen', metall: 'Panzer und Borte', hell: 'Zeichen' },
};
export const BASEROLLEN = ['sockel', 'boden', 'rand'];

export const BOEDEN = { stein: 'Pflaster', wiese: 'Wiese', erde: 'Erde', holz: 'Dielen', wasser: 'Wasser', lava: 'Lava', glatt: 'Glatt' };
export const BASEFORMEN = { rund: 'Rund', oval: 'Länglich', sechseck: 'Sechseck', eckig: 'Eckig' };
export const BASEGROESSEN = [25, 32, 40, 50, 60, 80, 100];
/** Längliche Bases in den üblichen Größen für Reiter: Länge -> Tiefe (mm). */
export const OVAL = { 60: 35, 75: 42, 90: 52, 105: 70, 120: 92 };
export const groessenFuer = (form) => (form === 'oval' ? Object.keys(OVAL).map(Number) : BASEGROESSEN);
export const baseBreite = (form, D) => (form === 'oval' ? OVAL[D] || Math.round(D * 0.58) : D);
export const baseName = (form, D) => (form === 'oval' ? `${D} × ${baseBreite(form, D)} mm` : `${D} mm`);
export const MASSSTAEBE = [28, 32, 40, 54, 75];

/** mm je Zeichen-Einheit: Im Maßstab 32 mm steht ein Mensch rund 35 mm hoch (32 mm bis zu den Augen). */
export const mmJeEinheit = (massstab) => (massstab * 1.09) / 100;

const R0 = { linie: 1, haut: 2, haar: 1, stoff: 3, akzent: 3, hose: 1, metall: 4, leder: 3, holz: 1, hell: 4, sockel: 1, boden: 4, rand: 3, fell: 4, fell2: 2, maehne: 1, kopf: 2, horn: 2, auge: 2, huf: 1, decke: 3, fels: 4 };
const F = (fil, r = {}) => ({ fil, rollen: { ...R0, ...r } });
/** Standardfarben je Volk: 1 Kontur, 2 Haut, 3 Hauptfarbe, 4 Metall oder heller Ton. Gedeckte Töne, dazu eine kräftige Farbe. */
export const VOLK_FARBEN = {
  mensch: F(['schwarz', 'beige', 'rotbasic', 'grau'], { hell: 2 }),
  elf: F(['schwarz', 'beige', 'dunkelgruen', 'weiss'], { haar: 4, akzent: 4, holz: 2, boden: 3 }),
  zwerg: F(['schwarz', 'beige', 'terrakotta', 'grau'], { haar: 3 }),
  halbling: F(['schwarz', 'beige', 'dunkelgruen', 'braun'], { haar: 4, leder: 4, holz: 4, hell: 2, boden: 3 }),
  ork: F(['schwarz', 'dunkelgruen', 'terrakotta', 'beige'], { akzent: 4, holz: 3, boden: 3 }),
  goblin: F(['schwarz', 'dunkelgruen', 'braun', 'grau'], { holz: 3, boden: 3 }),
  skelett: F(['schwarz', 'beige', 'rotbasic', 'grau'], { hell: 2, leder: 4 }),
  echse: F(['schwarz', 'tuerkis', 'terrakotta', 'beige'], { holz: 3 }),
  daemon: F(['schwarz', 'rotbasic', 'grau', 'beige'], { boden: 3 }),
  troll: F(['schwarz', 'grau', 'braun', 'beige'], { holz: 3 }),
  minotaurus: F(['schwarz', 'braun', 'rotbasic', 'beige'], { akzent: 4 }),
  golem: F(['schwarz', 'grau', 'dunkelgruen', 'gelb'], { haar: 3, akzent: 4, boden: 3 }),
};

/** Standardfarben der Tiere ohne Reiter: 1 Kontur, 2 Fell, 3 und 4 Mähne, Zeichnung, Augen und Geschirr. */
const A = (fil, r = {}) => F(fil, { fell: 2, fell2: 3, maehne: 3, kopf: 3, horn: 4, auge: 4, huf: 3, decke: 3, fels: 3, ...r });
export const TIER_FARBEN = {
  pferd: A(['schwarz', 'braun', 'terrakotta', 'beige'], { fell2: 4 }),
  wolf: A(['schwarz', 'grau', 'weiss', 'gelb'], { horn: 3, leder: 4, metall: 3, decke: 4, hell: 1, boden: 2 }),
  baer: A(['schwarz', 'terrakotta', 'beige', 'weiss'], { boden: 3 }),
  wildschwein: A(['schwarz', 'braun', 'terrakotta', 'beige'], { boden: 2 }),
  hirsch: A(['schwarz', 'braun', 'beige', 'dunkelgruen'], { horn: 3, auge: 1, huf: 1, leder: 4, metall: 3, decke: 4, hell: 3 }),
  loewe: A(['schwarz', 'beige', 'terrakotta', 'weiss'], { fell2: 4, boden: 2 }),
  spinne: A(['schwarz', 'grau', 'rotbasic', 'gelb'], { boden: 2 }),
  adler: A(['schwarz', 'braun', 'beige', 'gelb'], { boden: 3 }),
};
// Welche der vier Farben eines Reiters am besten zu seinem Tier passt: in dieser Reihenfolge gesucht
const FELL = {
  pferd: ['braun', 'grau', 'terrakotta', 'weiss', 'beige'], wolf: ['grau', 'weiss', 'eisblau', 'braun', 'beige'], baer: ['terrakotta', 'braun', 'grau', 'weiss', 'beige'], wildschwein: ['terrakotta', 'braun', 'grau', 'beige'],
  hirsch: ['braun', 'beige', 'terrakotta', 'weiss', 'grau'], loewe: ['beige', 'gelb', 'braun', 'terrakotta', 'weiss'], spinne: ['grau', 'nachtblau', 'braun', 'dunkelgruen', 'beige'],
}, HELL = ['weiss', 'beige', 'gelb', 'eisblau', 'grau', 'braun'], BLICK = ['gelb', 'rotbasic', 'rot', 'weiss', 'beige', 'tuerkis', 'grau', 'braun'], MAEHNE = ['terrakotta', 'braun', 'rotbasic', 'rot', 'gelb', 'dunkelgruen', 'grau', 'weiss'];
/** Farbrollen des Tiers passend zu den vier Filamenten eines Reiters. */
export function tierRollen(tier, fil, r) {
  const nimm = (liste, ohne) => { for (const id of liste) { const i = fil.indexOf(id) + 1; if (i && !ohne.includes(i)) return i; } return [4, 3, 2, 1].find((i) => !ohne.includes(i)); };
  const fell = nimm(FELL[tier] || FELL.pferd, [r.linie]), anders = nimm(HELL, [r.linie, fell]), hell = tier === 'spinne' || HELL.includes(fil[anders - 1]) ? anders : fell; // ohne zweites helles Filament bleiben Schnauze und Geweih in der Fellfarbe
  return { fell, fell2: hell, kopf: hell, horn: hell, auge: nimm(BLICK, [r.linie, fell]), maehne: tier === 'loewe' ? nimm(MAEHNE, [r.linie, fell]) : r.linie, huf: r.linie, decke: r.stoff !== fell && r.stoff !== r.linie ? r.stoff : nimm(MAEHNE, [r.linie, fell]), fels: r.boden };
}

const S0 = { art: 'fuss', tier: 'pferd', pose: 'steht', geschirr: 'sattel', volk: 'mensch', haltung: 'bereit', waffe: 'schwert', neben: 'keine', ruestung: 'waffenrock', kopf: 'ohne', haar: 'kurz', bart: 'kein', gesicht: 'grimmig', ruecken: 'nichts', emblem: 'kein', gespiegelt: false };
const V = (id, label, sp, farben = null, base = {}) => ({ id, label, sp: { ...S0, ...sp }, farben: farben || VOLK_FARBEN[sp.volk || 'mensch'], base });
/** Reiter: Farben des Volks, dazu die passenden Rollen für das Tier. */
const VR = (id, label, tier, sp, farben = null, base = {}, r = {}) => { const f = farben || VOLK_FARBEN[sp.volk || 'mensch']; return V(id, label, { art: 'reiter', tier, ...sp }, { fil: f.fil, rollen: { ...f.rollen, ...tierRollen(tier, f.fil, f.rollen), ...r } }, { form: 'oval', ...base }); };
const VT = (tier, sp = {}, base = {}) => V('tier_' + tier, TIERE[tier].label, { art: 'tier', tier, geschirr: 'nichts', ...sp }, TIER_FARBEN[tier], { form: tier === 'adler' ? 'rund' : 'oval', ...base });
/** Fertige Figuren zum Loslegen. Namen allgemein halten (keine Marken oder Figuren aus Spielen und Büchern). */
export const VORLAGEN = [
  V('ritter', 'Ritterin', { neben: 'wappenschild', ruecken: 'umhang', haar: 'lang' }, null, { boden: 'stein' }),
  V('ork', 'Ork-Krieger', { volk: 'ork', waffe: 'doppelaxt', haar: 'zopf', ruestung: 'fell' }, null, { boden: 'erde' }),
  V('elf', 'Elfenjäger', { volk: 'elf', haltung: 'angriff', waffe: 'bogen', haar: 'lang', ruestung: 'leder', ruecken: 'koecher', gesicht: 'ruhig' }, null, { boden: 'wiese' }),
  V('zwerg', 'Kampfzwerg', { volk: 'zwerg', waffe: 'hammer', bart: 'zoepfe', kopf: 'helm', ruestung: 'platte', haar: 'glatze' }, null, { boden: 'stein' }),
  V('goblin', 'Goblin', { volk: 'goblin', waffe: 'saebel', haar: 'glatze', ruestung: 'leder', gesicht: 'grinsend', haltung: 'angriff', neben: 'dolch' }, null, { boden: 'erde' }),
  V('skelett', 'Skelettkrieger', { volk: 'skelett', haar: 'glatze', ruestung: 'fell', neben: 'rundschild' }, null, { boden: 'stein' }),
  V('magier', 'Magier', { waffe: 'stab', ruestung: 'robe', kopf: 'zauberhut', bart: 'lang', neben: 'buch' }, F(['schwarz', 'beige', 'kobaltblau', 'grau'], { haar: 4, akzent: 4, hell: 2 }), { boden: 'stein' }),
  V('daemon', 'Dämon', { volk: 'daemon', waffe: 'sense', haar: 'glatze', ruestung: 'fell', ruecken: 'haut', gesicht: 'wuetend' }, F(['schwarz', 'rotbasic', 'grau', 'beige'], { boden: 2 }), { boden: 'lava' }),
  V('troll', 'Troll', { volk: 'troll', waffe: 'keule', haar: 'irokese', ruestung: 'fell' }, null, { boden: 'stein' }),
  V('halbling', 'Halbling', { volk: 'halbling', waffe: 'dolch', haar: 'wild', ruestung: 'wams', gesicht: 'grinsend', neben: 'laterne' }, null, { boden: 'wiese' }),
  V('templer', 'Königswache', { haltung: 'wache', waffe: 'grossschwert', ruestung: 'platte', kopf: 'topfhelm' }, null, { boden: 'stein' }),
  V('echse', 'Echsenjäger', { volk: 'echse', waffe: 'speer', haar: 'glatze', ruestung: 'fell' }, F(['schwarz', 'tuerkis', 'terrakotta', 'beige'], { holz: 3, boden: 2 }), { boden: 'wasser' }),
  V('barbar', 'Barbar', { waffe: 'doppelaxt', ruestung: 'fell', haar: 'wild', bart: 'kurz', haltung: 'angriff', gesicht: 'wuetend' }, F(['schwarz', 'beige', 'terrakotta', 'grau'], { haar: 3, akzent: 4, holz: 3, boden: 3 }), { boden: 'erde' }),
  V('totenmagier', 'Totenmagier', { volk: 'skelett', waffe: 'sense', haar: 'glatze', ruestung: 'robe', kopf: 'kapuze', neben: 'kugel' }, F(['schwarz', 'beige', 'dunkelgruen', 'tuerkis'], { akzent: 4, metall: 2, hell: 2, boden: 3 }), { boden: 'wiese' }),
  V('banner', 'Bannerträger', { waffe: 'banner', kopf: 'hoernerhelm', emblem: 'krone', haar: 'glatze' }, null, { boden: 'stein' }),
  V('minotaurus', 'Minotaurus', { volk: 'minotaurus', haltung: 'angriff', waffe: 'doppelaxt', ruestung: 'fell', haar: 'glatze' }, null, { boden: 'stein' }),
  V('armbrust', 'Kopfgeldjäger', { waffe: 'armbrust', ruestung: 'leder', kopf: 'federhut', bart: 'schnurr', haltung: 'angriff' }, F(['schwarz', 'beige', 'braun', 'rotbasic'], { akzent: 4, metall: 4, leder: 3, stoff: 1, hell: 2, boden: 3 }), { boden: 'holz' }),
  V('golem', 'Steingolem', { volk: 'golem', waffe: 'keine', haar: 'glatze' }, null, { boden: 'wiese' }),
  VR('pferderitter', 'Ritterin zu Pferd', 'pferd', { neben: 'wappenschild', ruecken: 'umhang', haar: 'lang', geschirr: 'decke', emblem: 'sonne' }, null, { boden: 'stein' }),
  VR('lanzenreiter', 'Lanzenreiter', 'pferd', { waffe: 'speer', haltung: 'angriff', kopf: 'topfhelm', ruestung: 'platte', neben: 'wappenschild', emblem: 'krone', geschirr: 'decke', pose: 'laeuft' }, null, { boden: 'stein' }, { fell: 1, maehne: 1, huf: 4, holz: 2 }),
  VR('wolfsreiter', 'Wolfsreiter', 'wolf', { volk: 'goblin', waffe: 'speer', haltung: 'angriff', haar: 'glatze', ruestung: 'leder', gesicht: 'grinsend', pose: 'laeuft' }, null, { boden: 'erde' }, { decke: 2, holz: 3, auge: 3 }),
  VR('keilerreiter', 'Eberreiter', 'wildschwein', { volk: 'ork', waffe: 'doppelaxt', haar: 'zopf', ruestung: 'fell' }, null, { boden: 'erde' }, { decke: 2 }),
  VR('baerenreiter', 'Bärenreiter', 'baer', { volk: 'zwerg', waffe: 'hammer', bart: 'zoepfe', kopf: 'helm', ruestung: 'platte', haar: 'glatze', geschirr: 'decke', emblem: 'turm' }, null, { boden: 'stein' }, { decke: 4 }),
  VR('hirschreiter', 'Hirschreiter', 'hirsch', { volk: 'elf', haltung: 'angriff', waffe: 'bogen', haar: 'lang', ruestung: 'leder', ruecken: 'koecher', gesicht: 'ruhig' }, null, { boden: 'wiese' }, { auge: 1, huf: 3 }),
  VR('loewenreiter', 'Löwenreiter', 'loewe', { waffe: 'banner', emblem: 'sonne', kopf: 'krone', ruestung: 'platte', geschirr: 'decke', ruecken: 'umhang' }, null, { boden: 'stein' }),
  VR('spinnenreiter', 'Spinnenreiter', 'spinne', { volk: 'goblin', waffe: 'axt', haar: 'glatze', ruestung: 'fell', gesicht: 'grinsend' }, null, { boden: 'erde' }),
  VR('todesreiter', 'Todesreiter', 'pferd', { volk: 'skelett', waffe: 'sense', haar: 'glatze', ruestung: 'robe', kopf: 'kapuze', geschirr: 'nichts', pose: 'angriff' }, F(['schwarz', 'beige', 'dunkelgruen', 'tuerkis'], { akzent: 4, metall: 2, hell: 2, boden: 3 }), { boden: 'wiese' }, { fell: 1, maehne: 4, auge: 4, huf: 4 }),
  VT('wolf', {}, { boden: 'stein' }), VT('pferd', {}, { boden: 'wiese' }), VT('baer', { pose: 'angriff' }, { boden: 'erde' }), VT('wildschwein', {}, { boden: 'erde' }),
  VT('hirsch', {}, { boden: 'wiese' }), VT('loewe', {}, { boden: 'erde' }), VT('adler', {}, { boden: 'stein' }), VT('spinne', {}, { boden: 'stein' }),
];

const B0 = { form: 'rund', groesse: 0, boden: 'stein', rand: false, text: '' };
export const DEFAULTS = {
  massstab: 32, hersteller: '3D-Druckservice Rostock', charge: '', nummern: false,
  figuren: [{ name: 'Ritterin', anzahl: 1, sp: VORLAGEN[0].sp, farben: VORLAGEN[0].farben, base: { ...B0, ...VORLAGEN[0].base } }],
};

/** Neue Figur aus einer Vorlage. */
export function ausVorlage(id) {
  const v = VORLAGEN.find((x) => x.id === id) || VORLAGEN[0];
  return normFigur({ name: v.label, anzahl: 1, sp: v.sp, farben: v.farben, base: { ...B0, ...v.base } });
}

const wahl = (v, liste, def) => (Object.prototype.hasOwnProperty.call(liste, v) ? v : def);
const text = (s, n) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').slice(0, n);

/** Standardfarben einer Figur: vom Volk, bei Tieren vom Tier, bei Reitern beides. */
export function standardFarben(sp) {
  if (sp.art === 'tier') return TIER_FARBEN[sp.tier] || TIER_FARBEN.wolf;
  const d = VOLK_FARBEN[sp.volk];
  return sp.art === 'reiter' ? { fil: d.fil, rollen: { ...d.rollen, ...tierRollen(sp.tier, d.fil, d.rollen) } } : d;
}
/** Vorlagen und Völker, die bis Version 3.0 anders hießen – nur beim Laden alter Stände, damit eigene Namen frei bleiben. */
const FRUEHER = { 'Elfen-Bogen': 'Elfenjäger', 'Zwergen-Hammer': 'Kampfzwerg', Schwertwache: 'Königswache', Keilerreiter: 'Eberreiter', Echsenvolk: 'Echse' };
export const neueNamen = (p) => (p && Array.isArray(p.figuren) ? { ...p, figuren: p.figuren.map((f) => (f && f.name ? { ...f, name: FRUEHER[f.name] || String(f.name).replace(/^Echsenvolk auf /, 'Echse auf ') } : f)) } : p);
export const figurName = (sp) => (sp.art === 'tier' ? TIERE[sp.tier].label : sp.art === 'reiter' ? `${VOELKER[sp.volk].label} auf ${TIERE[sp.tier].label}` : VOELKER[sp.volk].label);

export function normFigur(f0) {
  const f = f0 || {}, s = f.sp || {}, sp = {
    art: wahl(s.art, ARTEN, 'fuss'), tier: wahl(s.tier, TIERE, 'pferd'), pose: wahl(s.pose, POSEN, 'steht'), geschirr: wahl(s.geschirr, GESCHIRR, 'sattel'), volk: wahl(s.volk, VOELKER, 'mensch'), haltung: wahl(s.haltung, HALTUNGEN, 'bereit'), waffe: wahl(s.waffe, WAFFEN, 'schwert'), neben: wahl(s.neben, NEBEN, 'keine'),
    ruestung: wahl(s.ruestung, RUESTUNGEN, 'waffenrock'), kopf: wahl(s.kopf, KOPFTEILE, 'ohne'), haar: wahl(s.haar, HAARE, 'kurz'), bart: wahl(s.bart, BAERTE, 'kein'),
    gesicht: wahl(s.gesicht, GESICHTER, 'grimmig'), ruecken: wahl(s.ruecken, RUECKEN, 'nichts'), emblem: wahl(s.emblem, EMBLEME, 'kein'), gespiegelt: !!s.gespiegelt,
  };
  if (sp.art === 'reiter') { if (VOELKER[sp.volk].gross) sp.art = 'fuss'; else if (!TIERE[sp.tier].reit) sp.tier = 'pferd'; }
  const d = standardFarben(sp), fa = f.farben || d;
  const fil = [0, 1, 2, 3].map((i) => farbeVon((fa.fil || [])[i] || d.fil[i]).id);
  const rollen = {};
  for (const r of Object.keys(ROLLEN)) { const v = Math.round(+(fa.rollen || {})[r]); rollen[r] = v >= 1 && v <= 4 ? v : d.rollen[r]; }
  const b = { ...B0, ...(f.base || {}) };
  return {
    name: text(f.name || figurName(sp), 40), anzahl: Math.max(1, Math.min(60, Math.round(+f.anzahl) || 1)), sp, farben: { fil, rollen },
    base: { form: wahl(b.form, BASEFORMEN, 'rund'), groesse: groessenFuer(wahl(b.form, BASEFORMEN, 'rund')).includes(+b.groesse) ? +b.groesse : 0, boden: wahl(b.boden, BOEDEN, 'stein'), rand: !!b.rand, text: text(b.text, 24) },
  };
}

export function normalize(p0) {
  const p = p0 || {};
  const figuren = (Array.isArray(p.figuren) && p.figuren.length ? p.figuren : DEFAULTS.figuren).slice(0, 40).map(normFigur);
  return {
    massstab: MASSSTAEBE.includes(+p.massstab) ? +p.massstab : DEFAULTS.massstab, nummern: !!p.nummern,
    hersteller: text(p.hersteller ?? DEFAULTS.hersteller, 40), charge: text(p.charge, 24), figuren,
    bereich: p.bereich === 'zubehoer' ? 'zubehoer' : 'figuren', zubehoer: normZubehoer(p.zubehoer),
  };
}

/** Höhe in Zeichen-Einheiten: bis zum Scheitel, bei Tieren bis zur höchsten Stelle. */
export const figurHoehe = (sp) => (sp.art === 'fuss' ? VOELKER[sp.volk].h : baueFigur(sp).hoehe);
/** Dicke der Figuren (mm, für das ganze Projekt gleich): wächst mit der größten Figur. */
export function dicke(p) {
  const k = mmJeEinheit(p.massstab);
  const h = Math.max(...p.figuren.map((f) => figurHoehe(f.sp) * k));
  return h <= 60 ? 3 : h <= 85 ? 4 : 5;
}

/** Längster Steg (mm), der bei dieser Base noch genug Wand übrig lässt. T: Dicke der Figur. */
export function maxSteg(form, D, T) {
  const r = D / 2 - 1.2, b = T / 2 + DRUCK.spiel;
  if (form === 'oval') { const t = baseBreite(form, D) / 2 - 1.2; return 2 * (r * Math.sqrt(1 - (b / t) ** 2) - 2.2); }
  if (form === 'eckig') return 2 * (r - 2.2);
  if (form === 'sechseck') return 2 * (r / 0.93 - b / Math.sqrt(3) - 2.6);
  return 2 * (Math.sqrt(Math.max(0, r * r - b * b)) - 2.2);
}
/** So weit dürfen die Füße über den Steg hinausragen, ohne dass es auffällt. */
export const FUSS_FREI = 2;
/** Größe der Base (mm): gewählt oder die übliche Größe von Volk oder Tier im Maßstab – bei breitem Stand die nächstgrößere. */
export function baseGroesse(f, massstab, T = 3) {
  if (f.base.groesse) return f.base.groesse;
  const G = groessenFuer(f.base.form), sp = f.sp, q = sp.art === 'reiter' ? Math.max(1, reitgroesse(sp.volk, sp.tier)) : 1;
  const soll = ((sp.art === 'fuss' ? VOELKER[sp.volk].base : TIERE[sp.tier].base * q) * massstab) / 32, breit = 2 * Math.max(...baueFigur(sp).fuss.map(Math.abs)) * mmJeEinheit(massstab);
  let i = G.reduce((a, b, n) => (Math.abs(b - soll) < Math.abs(G[a] - soll) ? n : a), 0);
  while (i < G.length - 1 && breit > maxSteg(f.base.form, G[i], T) + FUSS_FREI) i++;
  return G[i];
}

const zufall = (a) => a[Math.floor(Math.random() * a.length)];
const BODENWAHL = ['stein', 'wiese', 'erde', 'holz', 'wasser', 'lava'];
/** Zufälliges Tier. tier: festes Tier oder null. */
export function wuerfelTier(tier = null) {
  const t = tier || zufall(Object.keys(TIERE)), d = TIER_FARBEN[t], fil = d.fil.slice(), frei = PALETTE.map((f) => f.id).filter((id) => !fil.includes(id));
  if (Math.random() < 0.5) fil[2 + Math.floor(Math.random() * 2)] = zufall(frei);
  const sp = { ...S0, art: 'tier', tier: t, pose: zufall(Object.keys(POSEN)), geschirr: zufall(['nichts', 'nichts', 'nichts', 'halsband', 'sattel', 'decke', 'panzer']), emblem: zufall(Object.keys(EMBLEME)), gespiegelt: Math.random() < 0.3 };
  return normFigur({ name: TIERE[t].label, anzahl: 1, sp, farben: { fil, rollen: d.rollen }, base: { ...B0, form: t === 'adler' ? 'rund' : 'oval', boden: zufall(BODENWAHL) } });
}
/** Zufälliger Reiter: Figur zu Fuß würfeln und in den Sattel setzen. */
export function wuerfelReiter(volk = null, tier = null) {
  const v = volk || zufall(Object.keys(VOELKER).filter((k) => !VOELKER[k].gross)), t = tier || zufall(Object.keys(TIERE).filter((k) => TIERE[k].reit)), f = wuerfeln(v);
  const sp = { ...f.sp, art: 'reiter', tier: t, pose: zufall(Object.keys(POSEN)), geschirr: zufall(['sattel', 'sattel', 'decke', 'decke', 'panzer', 'nichts']) };
  if (sp.haltung === 'wache') sp.haltung = 'bereit';
  return normFigur({ ...f, name: figurName(sp), sp, farben: { fil: f.farben.fil, rollen: { ...f.farben.rollen, ...tierRollen(t, f.farben.fil, f.farben.rollen) } }, base: { ...f.base, form: 'oval' } });
}
/** Irgendeine Figur: meist zu Fuß, manchmal beritten oder ein Tier. */
export const wuerfelAlles = () => { const z = Math.random(); return z < 0.6 ? wuerfeln() : z < 0.82 ? wuerfelReiter() : wuerfelTier(); };
/** Zufällige, stimmige Figur zu Fuß. volk: festes Volk oder null. */
export function wuerfeln(volk = null) {
  const kleine = Object.keys(VOELKER), v = volk || zufall(kleine);
  const mz = (o, ohne = []) => zufall(Object.keys(o).filter((k) => !ohne.includes(k)));
  const magie = Math.random() < 0.22;
  const w = magie ? zufall(['stab', 'stab', 'sense', 'dolch']) : mz(WAFFEN, ['keine']);
  const sp = {
    ...S0, volk: v, haltung: zufall(['bereit', 'bereit', 'angriff', 'angriff', 'wache']), waffe: w,
    neben: magie ? zufall(['buch', 'kugel', 'trank', 'keine']) : zufall(['keine', 'keine', 'rundschild', 'wappenschild', 'turmschild', 'dolch', 'axt', 'fackel', 'laterne']),
    ruestung: magie ? 'robe' : zufall(['waffenrock', 'platte', 'leder', 'wams', 'fell']), kopf: magie ? zufall(['zauberhut', 'kapuze', 'ohne', 'stirnband']) : zufall(['ohne', 'ohne', 'ohne', ...Object.keys(KOPFTEILE).filter((k) => k !== 'zauberhut')]),
    haar: mz(HAARE), bart: zufall(['kein', 'kein', 'kein', 'schnurr', 'kurz', 'lang', 'zoepfe']), gesicht: mz(GESICHTER), ruecken: zufall(['nichts', 'nichts', 'umhang', 'umhang', 'koecher', 'rucksack', 'federn', 'haut']),
    emblem: mz(EMBLEME), gespiegelt: Math.random() < 0.3,
  };
  if (v === 'elf') { sp.bart = 'kein'; if (sp.haar === 'glatze') sp.haar = 'lang'; }
  if (v === 'zwerg' && sp.bart === 'kein') sp.bart = zufall(['lang', 'zoepfe']);
  if (w === 'bogen' || w === 'armbrust') { sp.neben = 'keine'; if (w === 'bogen') sp.ruecken = 'koecher'; }
  if (['goblin', 'skelett', 'echse'].includes(v)) { sp.haar = zufall(['glatze', 'glatze', 'irokese']); sp.bart = 'kein'; }
  if (VOELKER[v].gross) { if (sp.ruecken === 'koecher' || sp.ruecken === 'rucksack') sp.ruecken = 'nichts'; if (sp.ruestung === 'robe') sp.ruestung = 'fell'; }
  // Hauptfarbe neu mischen, Haut und Kontur bleiben beim Volk
  const d = VOLK_FARBEN[v], fil = d.fil.slice(), frei = PALETTE.map((f) => f.id).filter((id) => !fil.includes(id) && !['beige', 'nachtblau'].includes(id));
  if (Math.random() < 0.75) fil[2] = zufall(frei);
  return normFigur({ name: VOELKER[v].label, anzahl: 1, sp, farben: { fil, rollen: d.rollen }, base: { ...B0, boden: zufall(BODENWAHL) } });
}

/** Chargencode wie im Wissensspeicher (Datum-Drucker), falls keiner eingegeben ist. */
export function standardCharge(d = new Date()) {
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-P1S`;
}
export const fmt = (v, d = 0) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
/** Dateiname ohne Umlaute und Sonderzeichen. */
export function safeName(s) {
  s = String(s || '').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue');
  return s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^_+|_+$/g, '') || 'Figur';
}
