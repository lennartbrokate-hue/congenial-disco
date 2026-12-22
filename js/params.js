// params.js – Farben, Vorlagen, Standardwerte und Grenzen des Figurengenerators.
// Ohne Geometriekern, damit Oberfläche, Rechenprozess und Tests dieselben Angaben nutzen.
import { VOELKER, HALTUNGEN, RUESTUNGEN, RUECKEN } from './figur/figur.js';
import { WAFFEN, NEBEN } from './figur/waffen.js';
import { HAARE, BAERTE, GESICHTER, KOPFTEILE } from './figur/koepfe.js';
import { EMBLEME } from './figur/embleme.js';

export const VERSION = '1.0';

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
];
export const farbeVon = (id) => PALETTE.find((f) => f.id === id) || (/^#[0-9a-f]{6}$/i.test(id) ? { id, label: 'Eigene Farbe', color: id.toUpperCase(), kind: 'PLA' } : PALETTE[0]);

/** Farbrollen; jede bekommt eins der vier Filamente der Figur. */
export const ROLLEN = {
  linie: 'Kontur und Kern', haut: 'Haut', haar: 'Haare und Bart', stoff: 'Kleidung', akzent: 'Umhang, Besatz', hose: 'Hose', metall: 'Metall',
  leder: 'Leder und Holz', hell: 'Augen, Zähne, Zeichen', sockel: 'Base', boden: 'Boden der Base', rand: 'Rand und Schrift',
};
/** Eigene Namen einzelner Rollen je Volk. */
export const ROLLEN_VOLK = { skelett: { haut: 'Knochen' }, golem: { haut: 'Stein', haar: 'Moos', akzent: 'Runen' }, minotaurus: { haut: 'Fell', hell: 'Hörner, Schnauze' }, daemon: { hell: 'Hörner, Augen' }, echse: { akzent: 'Kamm, Besatz' } };
export const BASEROLLEN = ['sockel', 'boden', 'rand'];

export const BOEDEN = { stein: 'Pflaster', wiese: 'Wiese', erde: 'Erde', holz: 'Dielen', wasser: 'Wasser', lava: 'Lava', glatt: 'Glatt' };
export const BASEFORMEN = { rund: 'Rund', sechseck: 'Sechseck', eckig: 'Eckig' };
export const BASEGROESSEN = [25, 32, 40, 50, 60, 80, 100];
export const MASSSTAEBE = [28, 32, 40, 54, 75];
export const STILE = { comic: 'Comic', pixel: 'Pixel' };

/** mm je Zeichen-Einheit: Im Maßstab 32 mm steht ein Mensch rund 35 mm hoch (32 mm bis zu den Augen). */
export const mmJeEinheit = (massstab) => (massstab * 1.09) / 100;

const R0 = { linie: 1, haut: 2, haar: 1, stoff: 3, akzent: 3, hose: 4, metall: 4, leder: 1, hell: 4, sockel: 1, boden: 4, rand: 3 };
const F = (fil, r = {}) => ({ fil, rollen: { ...R0, ...r } });
/** Standardfarben je Volk: 1 Kontur, 2 Haut, 3 Hauptfarbe, 4 helle Farbe. */
export const VOLK_FARBEN = {
  mensch: F(['schwarz', 'beige', 'marineblau', 'weiss']),
  elf: F(['schwarz', 'beige', 'gruen', 'weiss'], { haar: 4, boden: 3 }),
  zwerg: F(['schwarz', 'beige', 'rot', 'grau'], { haar: 3, hell: 2 }),
  halbling: F(['schwarz', 'beige', 'gruen', 'braun'], { haar: 4, leder: 4, hell: 2, boden: 3, rand: 4 }),
  ork: F(['schwarz', 'gruen', 'rot', 'weiss'], { akzent: 4, boden: 2 }),
  goblin: F(['schwarz', 'gruen', 'braun', 'weiss'], { boden: 3, rand: 2 }),
  skelett: F(['schwarz', 'weiss', 'rot', 'grau'], { hell: 2, boden: 4 }),
  echse: F(['schwarz', 'eisblau', 'rot', 'weiss'], { boden: 2 }),
  daemon: F(['schwarz', 'rot', 'grau', 'weiss'], { boden: 2, rand: 2 }),
  troll: F(['schwarz', 'grau', 'braun', 'weiss'], { boden: 2 }),
  minotaurus: F(['schwarz', 'braun', 'rot', 'beige'], { akzent: 4, boden: 4 }),
  golem: F(['schwarz', 'grau', 'gruen', 'gelb'], { haar: 3, akzent: 4, boden: 3, rand: 4 }),
};

const S0 = { volk: 'mensch', haltung: 'bereit', waffe: 'schwert', neben: 'keine', ruestung: 'waffenrock', kopf: 'ohne', haar: 'kurz', bart: 'kein', gesicht: 'grimmig', ruecken: 'nichts', emblem: 'kein', gespiegelt: false };
const V = (id, label, sp, farben = null, base = {}) => ({ id, label, sp: { ...S0, ...sp }, farben: farben || VOLK_FARBEN[sp.volk || 'mensch'], base });
/** Fertige Figuren zum Loslegen. Namen allgemein halten (keine Marken oder Figuren aus Spielen und Büchern). */
export const VORLAGEN = [
  V('ritter', 'Ritterin', { neben: 'wappenschild', emblem: 'stern', ruecken: 'umhang', haar: 'zopf', gesicht: 'ruhig' }, null, { boden: 'stein' }),
  V('ork', 'Ork-Krieger', { volk: 'ork', waffe: 'axt', haar: 'irokese', ruestung: 'fell', neben: 'rundschild', emblem: 'totenkopf' }, null, { boden: 'wiese' }),
  V('elf', 'Elfen-Bogen', { volk: 'elf', haltung: 'angriff', waffe: 'bogen', haar: 'lang', ruestung: 'leder', ruecken: 'koecher', gesicht: 'ruhig' }, null, { boden: 'wiese' }),
  V('zwerg', 'Zwergen-Hammer', { volk: 'zwerg', waffe: 'hammer', bart: 'zoepfe', kopf: 'helm', ruestung: 'platte', haar: 'glatze' }, null, { boden: 'stein' }),
  V('goblin', 'Goblin', { volk: 'goblin', waffe: 'saebel', haar: 'glatze', ruestung: 'leder', gesicht: 'grinsend', haltung: 'angriff', neben: 'dolch' }, null, { boden: 'erde' }),
  V('skelett', 'Skelettkrieger', { volk: 'skelett', haar: 'glatze', ruestung: 'fell', neben: 'rundschild' }, null, { boden: 'stein' }),
  V('magier', 'Magier', { waffe: 'stab', ruestung: 'robe', kopf: 'zauberhut', bart: 'lang', neben: 'buch', emblem: 'mond' }, F(['schwarz', 'beige', 'marineblau', 'weiss'], { haar: 4 }), { boden: 'stein' }),
  V('daemon', 'Dämon', { volk: 'daemon', waffe: 'sense', haar: 'glatze', ruestung: 'fell', ruecken: 'haut', gesicht: 'grinsend' }, null, { boden: 'lava' }),
  V('troll', 'Troll', { volk: 'troll', waffe: 'keule', haar: 'irokese', ruestung: 'fell' }, null, { boden: 'stein' }),
  V('halbling', 'Halbling', { volk: 'halbling', waffe: 'dolch', haar: 'wild', ruestung: 'wams', gesicht: 'grinsend', neben: 'laterne' }, null, { boden: 'wiese' }),
  V('templer', 'Schwertwache', { haltung: 'wache', waffe: 'grossschwert', ruestung: 'platte', kopf: 'topfhelm' }, F(['schwarz', 'beige', 'rot', 'grau']), { boden: 'stein' }),
  V('echse', 'Echsenjäger', { volk: 'echse', waffe: 'speer', haar: 'glatze', ruestung: 'fell' }, null, { boden: 'wasser' }),
  V('barbarin', 'Barbarin', { waffe: 'doppelaxt', ruestung: 'fell', haar: 'wild', haltung: 'angriff', gesicht: 'wuetend' }, F(['schwarz', 'beige', 'terrakotta', 'grau'], { haar: 3, akzent: 4, hell: 2 }), { boden: 'erde' }),
  V('totenmagier', 'Totenmagier', { volk: 'skelett', waffe: 'sense', haar: 'glatze', ruestung: 'robe', kopf: 'kapuze', neben: 'kugel' }, F(['schwarz', 'weiss', 'dunkelgruen', 'bambusgruen'], { akzent: 4, hell: 2, boden: 3, rand: 4 }), { boden: 'erde' }),
  V('banner', 'Bannerträger', { waffe: 'banner', kopf: 'hoernerhelm', emblem: 'sonne', bart: 'lang', haar: 'glatze' }, F(['schwarz', 'beige', 'rot', 'gelb'], { haar: 1 }), { boden: 'wiese' }),
  V('minotaurus', 'Minotaurus', { volk: 'minotaurus', waffe: 'doppelaxt', ruestung: 'fell', haar: 'glatze' }, null, { boden: 'stein' }),
  V('armbrust', 'Kopfgeldjäger', { waffe: 'armbrust', ruestung: 'leder', kopf: 'federhut', bart: 'schnurr', haltung: 'angriff' }, F(['schwarz', 'beige', 'braun', 'rot'], { akzent: 4, hell: 2, metall: 4, leder: 1, boden: 3, rand: 4 }), { boden: 'holz' }),
  V('golem', 'Steingolem', { volk: 'golem', waffe: 'keine', haar: 'glatze' }, null, { boden: 'wiese' }),
];

const B0 = { form: 'rund', groesse: 0, boden: 'stein', rand: true, text: '' };
export const DEFAULTS = {
  massstab: 32, stil: 'comic', hersteller: '3D-Druckservice Rostock', charge: '', nummern: false,
  figuren: [{ name: 'Ritterin', anzahl: 1, sp: VORLAGEN[0].sp, farben: VORLAGEN[0].farben, base: { ...B0, ...VORLAGEN[0].base } }],
};

/** Neue Figur aus einer Vorlage. */
export function ausVorlage(id) {
  const v = VORLAGEN.find((x) => x.id === id) || VORLAGEN[0];
  return normFigur({ name: v.label, anzahl: 1, sp: v.sp, farben: v.farben, base: { ...B0, ...v.base } });
}

const wahl = (v, liste, def) => (Object.prototype.hasOwnProperty.call(liste, v) ? v : def);
const text = (s, n) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').slice(0, n);

export function normFigur(f0) {
  const f = f0 || {}, s = f.sp || {}, sp = {
    volk: wahl(s.volk, VOELKER, 'mensch'), haltung: wahl(s.haltung, HALTUNGEN, 'bereit'), waffe: wahl(s.waffe, WAFFEN, 'schwert'), neben: wahl(s.neben, NEBEN, 'keine'),
    ruestung: wahl(s.ruestung, RUESTUNGEN, 'waffenrock'), kopf: wahl(s.kopf, KOPFTEILE, 'ohne'), haar: wahl(s.haar, HAARE, 'kurz'), bart: wahl(s.bart, BAERTE, 'kein'),
    gesicht: wahl(s.gesicht, GESICHTER, 'grimmig'), ruecken: wahl(s.ruecken, RUECKEN, 'nichts'), emblem: wahl(s.emblem, EMBLEME, 'kein'), gespiegelt: !!s.gespiegelt,
  };
  const d = VOLK_FARBEN[sp.volk], fa = f.farben || d;
  const fil = [0, 1, 2, 3].map((i) => farbeVon((fa.fil || [])[i] || d.fil[i]).id);
  const rollen = {};
  for (const r of Object.keys(ROLLEN)) { const v = Math.round(+(fa.rollen || {})[r]); rollen[r] = v >= 1 && v <= 4 ? v : d.rollen[r]; }
  const b = { ...B0, ...(f.base || {}) };
  return {
    ...(f.probe ? { probe: f.probe } : {}),
    name: text(f.name || VOELKER[sp.volk].label, 40), anzahl: Math.max(1, Math.min(60, Math.round(+f.anzahl) || 1)), sp, farben: { fil, rollen },
    base: { form: wahl(b.form, BASEFORMEN, 'rund'), groesse: BASEGROESSEN.includes(+b.groesse) ? +b.groesse : 0, boden: wahl(b.boden, BOEDEN, 'stein'), rand: b.rand !== false, text: text(b.text, 24) },
  };
}

export function normalize(p0) {
  const p = p0 || {};
  const figuren = (Array.isArray(p.figuren) && p.figuren.length ? p.figuren : DEFAULTS.figuren).slice(0, 40).map(normFigur);
  return {
    massstab: MASSSTAEBE.includes(+p.massstab) ? +p.massstab : DEFAULTS.massstab, stil: wahl(p.stil, STILE, 'comic'), nummern: !!p.nummern,
    hersteller: text(p.hersteller ?? DEFAULTS.hersteller, 40), charge: text(p.charge, 24), figuren,
  };
}

/** Dicke der Figuren (mm, für das ganze Projekt gleich): wächst mit der größten Figur. */
export function dicke(p) {
  const k = mmJeEinheit(p.massstab);
  const h = Math.max(...p.figuren.map((f) => { const K = VOELKER[f.sp.volk]; return (K.kY + 18 * K.kS) * k; }));
  return h <= 60 ? 3 : h <= 85 ? 4 : 5;
}

/** Größe der Base (mm): gewählt oder die übliche Größe des Volks, passend zum Maßstab. */
export function baseGroesse(f, massstab) {
  if (f.base.groesse) return f.base.groesse;
  const soll = (VOELKER[f.sp.volk].base * massstab) / 32;
  return BASEGROESSEN.reduce((a, b) => (Math.abs(b - soll) < Math.abs(a - soll) ? b : a));
}

const zufall = (a) => a[Math.floor(Math.random() * a.length)];
/** Zufällige, stimmige Figur. volk: festes Volk oder null. */
export function wuerfeln(volk = null) {
  const kleine = Object.keys(VOELKER), v = volk || zufall(kleine);
  const mz = (o, ohne = []) => zufall(Object.keys(o).filter((k) => !ohne.includes(k)));
  const magie = Math.random() < 0.22;
  const w = magie ? zufall(['stab', 'stab', 'sense', 'dolch']) : mz(WAFFEN, ['keine']);
  const sp = {
    volk: v, haltung: zufall(['bereit', 'bereit', 'angriff', 'angriff', 'wache']), waffe: w,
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
  return normFigur({ name: VOELKER[v].label, anzahl: 1, sp, farben: { fil, rollen: d.rollen }, base: { ...B0, boden: zufall(['stein', 'wiese', 'erde', 'holz', 'wasser', 'lava']) } });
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
