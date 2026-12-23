// bauen.js – Zubehör für den Generator: Geometrie bauen und merken, einfärben, auf Platten legen, für die Vorschau aufstellen,
// Richtwerte und Prüfbericht. Farben und Stückzahlen ändern die Geometrie nicht – nur Zeichen, Schriften und Größen.
import * as G from '../lib/geo.js';
import { meshCheck, fixDegenerates, plateDensity, SWAP_SECONDS, START_SECONDS } from '../lib/checks.js';
import { umgeklappt, hm } from '../export.js';
import { farbeVon, fmt, safeName, standardCharge, VERSION } from '../params.js';
import { ZUBEHOER, zbWerte, zeichenName } from './katalog.js';
import { STEHT, T, vers, drehZ, mal, folge } from './bau.js';
import { setzeStempel } from './koerper3d.js';
import { baueTurm, M } from './turm.js';
import * as B from './behaelter.js';
import * as L from './gelaende.js';
import * as H from './helfer.js';
import { baueProjekt, projektDatei, stlZip, MASSIV, PLATTE, KASTEN } from './projekt.js';

// ---------------------------------------------------------------------------------------------------------------------
// Baupläne: je Zubehör die Teile mit Plattengruppe, Druckeinstellung und Stückzahl-Schlüssel
// ---------------------------------------------------------------------------------------------------------------------
const teil = (t, gruppe, prozess, stueck = null) => ({ t, gruppe, prozess, stueck });
const alleIn = (p, gruppe, prozess) => ({ p, teile: p.teile.map((t) => teil(t, gruppe, prozess)) });
/** Aufsteller und Bäume: Alle Teile einer Einheit heißen „Name“ oder „Name, …“. */
const nachName = (p, gruppe, prozess, namen) => ({ p, teile: p.teile.map((t) => teil(t, gruppe, prozess, namen.find((n) => t.name === n || t.name.startsWith(n + ', ')))) });
function turm(id, w, dachEinzeln) {
  const p = baueTurm(id, w), n = p.teile.length, hof = p.teile[n - 2], krone = p.teile[n - 1];
  return { p, teile: p.teile.map((t) => (/wand/i.test(t.name) ? teil(t, 'Wände', PLATTE) : t === krone && dachEinzeln ? teil(t, krone.name, KASTEN) : teil(t, dachEinzeln ? `${hof.name} und Rampen` : `${hof.name}, ${krone.name}, Rampen`, KASTEN))), boden: M.boden };
}
const NAMEN = (id) => Object.keys(ZUBEHOER[id].stueck);
const PLAN = {
  wachturm: (w) => turm('burg', w), drache: (w) => turm('drache', w), taverne: (w) => turm('taverne', w, true),
  wappenbox: (w) => alleIn(B.wappenbox(w), 'Box und Deckel', KASTEN), fass: (w) => alleIn(B.wuerfelfass(w), 'Fass und Deckel', { ...KASTEN, wall_loops: '3' }),
  arena: (w) => alleIn(B.wuerfelarena(w), 'Arena', KASTEN), kerker: (w) => alleIn(B.wuerfelkerker(w), 'Kerker', { ...KASTEN, wall_loops: '3' }),
  mauern: (w) => { const p = L.mauerset(w); L.mauerraum(p); return { p, teile: p.teile.map((t) => teil(t, 'Mauern', t.name === 'Bodenplatte' ? PLATTE : MASSIV, t.name)) }; },
  baeume: () => nachName(L.baeume(), 'Bäume', MASSIV, NAMEN('baeume')), lager: () => nachName(L.lagerset(), 'Lager', MASSIV, NAMEN('lager')), ruinen: () => nachName(L.ruinenset(), 'Ruinen', MASSIV, NAMEN('ruinen')),
  huegel: () => nachName(L.huegel(), 'Hügel', { ...KASTEN, sparse_infill_density: '10%' }, NAMEN('huegel')), flaechen: () => nachName(L.flaechen(), 'Flächen', MASSIV, NAMEN('flaechen')),
  ringe: (w) => { const p = H.zustandsringe(parseInt(w.groesse, 10), w.groesse.endsWith('o') ? 'oval' : 'rund'); return { p, teile: p.teile.map((t) => teil(t, 'Ringe', MASSIV, NAMEN('ringe').find((n) => t.name.includes(`„${n}“`)))) }; },
  marschblock: (w) => alleIn(H.marschblock({ reihen: w.reihen, laenge: w.laenge }), 'Marschblock', MASSIV),
  klingen: () => { const e = alleIn(H.messklingen(), 'Messklingen', MASSIV); e.mitten = [[131, 131], [86, 86]]; e.winkel = [45]; return e; }, // 305 mm lang, passt nur schräg auf die Platte
};

/** Bauplan mit den Körpern des Geometriekerns – für die Passprobe in test/zubehoer_test.mjs. */
export const bauplan = (id, w) => PLAN[id](w);

/** Schlüssel der Geometrie: alles außer Farben und Stückzahlen. */
export const formSchluessel = (id, w, unten) => JSON.stringify([id, w.zeichen, w.text, w.groesse, w.reihen, w.laenge, unten]);

const kastenVon = (teile, lagen) => { // Umrisskasten mehrerer Teile in ihren Lagen
  const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  lagen.forEach(([nr, A]) => { for (const k of teile[nr].K) { const P = k.a.positions; for (let i = 0; i < P.length; i += 3) for (let r = 0; r < 3; r++) { const v = A[r] * P[i] + A[4 + r] * P[i + 1] + A[8 + r] * P[i + 2] + A[12 + r]; if (v < b[r]) b[r] = v; if (v > b[r + 3]) b[r + 3] = v; } } });
  return b;
};

/** Geometrie bauen und vom Geometriekern lösen. Ergebnis ist unabhängig von Farben und Stückzahlen. */
export function baueForm(id, w, unten, melde = () => {}) {
  setzeStempel(unten.hersteller, unten.charge);
  melde('Zeichnen');
  const plan = PLAN[id](w), rolle = Object.fromEntries(Object.entries(ZUBEHOER[id].rollen).map(([r, q]) => [q.std, r])), probleme = [];
  const teile = plan.teile.map(({ t, gruppe, prozess, stueck }, nr) => {
    melde(t.name);
    const K = t.koerper().map((k) => {
      const a = G.meshArrays(k.mesh); fixDegenerates(a.positions, a.indices);
      const c = meshCheck(a.positions, a.indices), wer = `${t.name} (${k.farbe})`;
      if (c.openEdges || c.dupEdges) probleme.push(`${wer}: Netz nicht geschlossen`); if (c.invertedBodies) probleme.push(`${wer}: Flächen zeigen nach innen`); if (umgeklappt(a.positions, a.indices) > 0.05) probleme.push(`${wer}: umgeklappte Dreiecke`);
      if (!rolle[k.farbe]) probleme.push(`${wer}: Farbe ohne Rolle`);
      return { rolle: rolle[k.farbe] || 'kontur', ranges: k.ranges, vol: G.vol3(k.mesh), a };
    });
    return { nr, name: t.name, gruppe, prozess, stueck, winkel: plan.winkel, K, lagen: t.lagen.length ? t.lagen : null };
  });
  // Einheiten: was zusammengesteckt auf dem Tisch steht
  const E = new Map();
  for (const t of teile) { const k = t.stueck || (t.lagen && !/^Mess/.test(t.name) ? '' : t.name); if (!E.has(k)) E.set(k, []); for (const A of t.lagen || [/^Mess/.test(t.name) ? STEHT : vers(0, 0, 0)]) E.get(k).push([t.nr, A]); }
  const einheiten = [...E].map(([name, lagen]) => { const b = kastenVon(teile, lagen); return { name, lagen, b, m: [b[3] - b[0], b[4] - b[1], b[5] - b[2]] }; });
  return { id, titel: plan.p.titel, teile, einheiten, mitten: plan.mitten, probleme: [...new Set(probleme)], hinweise: plan.p.hinweise || [] };
}

/**
 * Aufstellung für die Vorschau: { teile: [[Teil-Nummer, Lage], …], stand: [[x, y, Breite, Tiefe], …] (Bodenschatten),
 * kasten: [x0, y0, z0, x1, y1, z1] }. Türme und Dosen stehen fertig da, Sets in Reihen – große hinten.
 */
export function aufstellung(F, w) {
  const E = F.einheiten, S = [], stand = [];
  const stelle = (e, x, y, z = 0) => { S.push(...e.lagen.map(([nr, A]) => [nr, mal(vers(x - (e.b[0] + e.b[3]) / 2, y - (e.b[1] + e.b[4]) / 2, z - e.b[2]), A)])); if (!z) stand.push([x, y, e.m[0], e.m[1]]); };
  if (!w.stueck && E.length === 1) stelle(E[0], 0, 0);
  else if (F.id === 'huegel') { let z = 0; for (const e of E) if (w.stueck[e.name]) { stelle(e, 0, 0, z); z += e.m[2]; } }
  else if (F.id === 'mauern' && ['Mauer mit Banner', 'Torbogen', 'Ruine mit Fenster', 'Ruine, eingestürzt'].some((n) => w.stueck[n])) { // Raum aus vier Mauern, davor eine niedrige Mauer auf Strebepfeilern
    const nr = Object.fromEntries(F.teile.map((t) => [t.name, t.nr]));
    for (const e of E) if (w.stueck[e.name] && F.teile[e.lagen[0][0]].lagen) S.push(...e.lagen);
    const auf = (n, ...Ms) => { if (w.stueck[n]) S.push([nr[n], folge(STEHT, vers(0, -T / 2, 0), ...Ms)]); };
    auf('Niedrige Mauer', vers(0, -92, 0)); if (w.stueck['Niedrige Mauer']) for (const x of [-1, 1]) auf('Strebepfeiler B', drehZ(90), vers((x * L.RASTER) / 2, -92, 0));
    stand.push([0, 0, 96, 96], [0, -92, 96, 40]);
  } else {
    const alle = E.flatMap((e) => Array(w.stueck ? w.stueck[e.name] ?? 1 : 1).fill(e)).slice(0, 40).sort((a, b) => a.m[2] - b.m[2]), hoch = Math.max(...alle.map((e) => e.m[2])) > 30, summe = (i) => alle.reduce((s, e) => s + e.m[i] + 10, 0);
    const je = alle.length <= 3 && hoch ? alle.length : Math.max(1, Math.round(Math.sqrt((alle.length * (hoch ? 3.2 : 1.1) * summe(1)) / summe(0))));
    for (let i = 0, y = 0; i < alle.length; i += je) { const R = alle.slice(i, i + je), tief = Math.max(...R.map((e) => e.m[1])); let x = -R.reduce((s, e) => s + e.m[0] + 10, -10) / 2; y += tief / 2; for (const e of R) { stelle(e, x + e.m[0] / 2, y); x += e.m[0] + 10; } y += tief / 2 + (hoch ? 30 : 10); }
  }
  return { teile: S, stand, kasten: kastenVon(F.teile, S) };
}

/** Filamente zuordnen und auf Druckplatten legen. */
export function legeAuf(F, w) {
  const farbig = F.teile.map((t) => ({ ...t, K: t.K.map((k) => ({ ...k, farbe: w.farben[k.rolle] })) })), n = (t) => (t.stueck ? w.stueck[t.stueck] : 1), gruppen = [];
  for (const t of farbig) { if (!n(t)) continue; let g = gruppen.find((q) => q.name === t.gruppe); if (!g) gruppen.push((g = { name: t.gruppe, mitten: F.mitten, teile: [] })); g.teile.push([t, n(t)]); }
  const pr = baueProjekt(F.titel, gruppen);
  pr.teile = gruppen.flatMap((g) => g.teile);
  return pr;
}

// ---------------------------------------------------------------------------------------------------------------------
// Richtwerte und Prüfbericht
// ---------------------------------------------------------------------------------------------------------------------
/** Geeicht an Testschnitten mit PrusaSlicer (P1S, 0,20 mm): [gedrucktes ÷ gezeichnetes Volumen, mm³ je Sekunde] je Plattengruppe. */
export const RICHT = {
  wachturm: { Wände: [0.737, 7.51], 'Vorhof, Zinnenkranz, Rampen': [0.674, 7.43] }, drache: { Wände: [0.736, 8.21], 'Unterkiefer, Stachelkamm, Rampen': [0.644, 7.84] },
  taverne: { Wände: [0.737, 8.27], 'Vorplatz und Rampen': [0.657, 8.71], Dach: [0.411, 6.54] }, wappenbox: { 'Box und Deckel': [0.553, 9.78] }, fass: { 'Fass und Deckel': [0.807, 7.51] },
  arena: { Arena: [0.594, 7.62] }, kerker: { Kerker: [0.757, 5.97] }, mauern: { Mauern: [1.016, 6.25], Bodenplatte: [0.728, 8.27] }, baeume: { Bäume: [1.017, 6.89] }, lager: { Lager: [1.023, 6.49] },
  ruinen: { Ruinen: [1.023, 6.48] }, huegel: { Hügel: [0.293, 7.69] }, flaechen: { Flächen: [1.01, 9.94] }, ringe: { Ringe: [1.02, 7.96] }, marschblock: { Marschblock: [1.013, 9.02] }, klingen: { Messklingen: [1.01, 9.21] },
};
const richt = (F, t) => (RICHT[F.id] || {})[t.name] || (RICHT[F.id] || {})[t.gruppe] || [t.prozess.sparse_infill_density === '100%' ? 1 : 0.6, 8];
export function zbRichtwerte(F, pr) {
  let g = 0, s = 0;
  const platten = pr.platten.map((pl) => {
    const w = {}; let druck = 0, V = 0;
    for (const it of pl.items) { const [f, q] = richt(F, F.teile[it.nr]); for (const t of it.l.teile) { const v = t.vol * f; V += v; druck += v / q; w[t.slot] = (w[t.slot] || 0) + v; } }
    const rho = plateDensity(pr.filamente, w), teile = (V * rho) / 1000, abfall = (pl.purge * rho) / 1000 + (pl.turm ? pl.turm.g : 0), zeit = START_SECONDS + pl.swaps * SWAP_SECONDS + (pl.turm ? pl.turm.s : 0) + druck;
    g += teile + abfall; s += zeit;
    return { name: pl.name, teile: Math.round(teile * 10) / 10, abfall: Math.round(abfall * 10) / 10, zeit: Math.round(zeit), wechsel: pl.swaps, stueck: pl.items.length };
  });
  return { platten, material: Math.round(g), zeit: Math.round(s) };
}
const mal3 = (m) => m.map((v) => Math.round(v)).join(' × ');
/** Maße in Worten: zusammengebaut oder das größte Teil. */
export function masse(F, w) {
  const E = F.einheiten.filter((e) => !w.stueck || w.stueck[e.name]);
  if (F.id === 'huegel') return `unten ${mal3(E[0].m.slice(0, 2))} mm, ${fmt(E.reduce((s, e) => s + e.m[2], 0))} mm hoch`;
  if (E.length === 1) return `${mal3(E[0].m)} mm`;
  if (F.id === 'mauern' || F.id === 'flaechen' || F.id === 'ringe') return `je Teil bis ${mal3([0, 1, 2].map((i) => Math.max(...F.teile.filter((t) => w.stueck[t.stueck]).map((t) => { const b = kastenVon(F.teile, [[t.nr, vers(0, 0, 0)]]); return b[i + 3] - b[i]; }))).slice(0, 2))} mm`;
  return `${fmt(Math.min(...E.map((e) => e.m[2])))} bis ${fmt(Math.max(...E.map((e) => e.m[2])))} mm hoch`;
}
export function zbHinweise(F, w) {
  const Z = ZUBEHOER[F.id], h = [...F.hinweise], K = w.farben.kontur, gleich = Object.entries(w.farben).filter(([r, f]) => r !== 'kontur' && f === K).map(([r]) => Z.rollen[r].label);
  if (gleich.length) h.push(`${gleich.join(' und ')}: gleiche Farbe wie die Kontur – dort ist von der Zeichnung nichts zu sehen.`);
  return h;
}
export const zbDatei = (F, w) => `${ZUBEHOER[F.id].datei}${w.groesse ? `_${parseInt(w.groesse, 10)}mm${w.groesse.endsWith('o') ? '_laenglich' : ''}` : ''}${w.text && ZUBEHOER[F.id].text && w.text !== ZUBEHOER[F.id].text.std ? '_' + safeName(w.text) : ''}`;
export const zbProjektdatei = (F, pr, thumbs) => projektDatei(pr, thumbs, `${F.titel}. Eigenes Design (Figurengenerator ${VERSION}, 3D-Druckservice Rostock).`);
export const zbStl = (pr) => stlZip(pr.teile);

export function zbBericht(F, w, pr, rw, probleme, unten) {
  const Z = ZUBEHOER[F.id], Q = [], wahl = [];
  if (w.zeichen) wahl.push(`Zeichen ${zeichenName(w.zeichen)}`); if (w.text) wahl.push(`Schrift „${w.text}“`); if (w.groesse) wahl.push(`für Bases mit ${Z.groesse.werte[w.groesse]}${w.groesse.endsWith('o') ? ' mm' : ''}`); if (w.reihen) wahl.push(`${w.reihen} Reihen, ${w.laenge} mm lang`);
  Q.push(`Figurengenerator ${VERSION} – Prüfbericht Zubehör`, `Erstellt: ${new Date().toISOString()}`, '', `Projekt: ${F.titel}${wahl.length ? ' – ' + wahl.join(', ') : ''}`, `Größe: ${masse(F, w)}, Charge ${unten.charge}`, '');
  for (const [t, n] of pr.teile) { const b = kastenVon(F.teile, [[t.nr, vers(0, 0, 0)]]); Q.push(`${n}× ${t.name}: ${[0, 1, 2].map((i) => fmt(b[i + 3] - b[i], 1)).join(' × ')} mm, ${[...new Set(t.K.map((k) => farbeVon(k.farbe).label))].join(', ')}, ${t.prozess.sparse_infill_density === '100%' ? 'massiv' : t.prozess.sparse_infill_density + ' Füllung'}`); }
  Q.push('');
  pr.platten.forEach((pl, i) => { const r = rw.platten[i]; Q.push(`Platte ${i + 1}, ${pl.name}: ${pl.items.length} Teile, Filamente ${pl.slots.map((s) => pr.filamente[s - 1].label).join(', ')}`, `  ${pl.swaps} Farbwechsel, ca. ${fmt(r.teile, 1)} g Teile und ${fmt(r.abfall, 1)} g Abfall, ca. ${hm(r.zeit)}`, `  Erste Schicht in der Reihenfolge ${pl.erste.map((s) => pr.filamente[s - 1].label).join(', ')} (größte Fläche zuerst)`); });
  Q.push('', `Gesamt (Richtwert aus Testschnitten, noch nicht an echten Drucken geprüft): ca. ${rw.material} g, ${hm(rw.zeit)}`, '', 'Druckeinstellungen: 0,20 mm, Wandgenerator Arachne, Naht hinten, Textured PEI Plate, keine Stützen, kein Rand. Füllung und volle Schichten stehen je Teil in der Projektdatei.');
  Q.push('', 'Zusammenbau:', ...Z.bau.map((s) => '  - ' + s), '', 'Hinweise:', ...(zbHinweise(F, w).length ? zbHinweise(F, w).map((s) => '  - ' + s) : ['  keine']), '', 'Prüfung:', ...(probleme.length ? probleme.map((s) => '  - ' + s) : ['  ohne Fehler']));
  Q.push('', 'Recht: eigene, allgemeine Fantasy-Motive. Keine Namen, Figuren oder Logos aus Spielen, Büchern und Filmen verwenden – auch nicht im Angebot (Wissensspeicher 04, 22).', 'Kleinteile: nicht für Kinder unter 3 Jahren. Vor einem Verkauf Register und Spielzeug-Frage klären (Wissensspeicher 03, 22).');
  return Q.join('\n');
}
/** Hersteller und Charge, wie sie unter die Teile kommen. */
export const untenVon = (p) => ({ hersteller: p.hersteller, charge: p.charge || standardCharge() });
export { zbWerte };
