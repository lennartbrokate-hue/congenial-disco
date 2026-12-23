// Zubehör prüfen, ohne Netz und ohne Browser:
//  1. Jedes Teil: Netze geschlossen, höchstens vier Filamente je Platte, alles passt auf die Platte.
//  2. Zusammenbau: Teile überschneiden sich nur an den Klemmrippen; der Deckel des Fasses dreht sich ohne Berührung.
//  3. Zeichen, Schriften, Größen und Stückzahlen: dieselben Prüfungen, dazu Mindestmaße der Farbflächen.
//  4. Zufällige Farben und Stückzahlen verteilen sich ohne Fehler auf die Platten.
// node --import ./test/register.mjs test/zubehoer_test.mjs [alles]     (ohne „alles“: je drei Zeichen statt aller)
import './laden.mjs';
import * as G from '../js/lib/geo.js';
import { ZUBEHOER, ZB_ZEICHEN, zbWerte, zbWuerfeln, zbAusFilamenten, normZubehoer } from '../js/zubehoer/katalog.js';
import { baueForm, bauplan, legeAuf, aufstellung, zbRichtwerte, zbBericht, zbProjektdatei, zbStl, untenVon, formSchluessel } from '../js/zubehoer/bauen.js';
import { lege, drehZ, vers, folge } from '../js/zubehoer/bau.js';
import { normalize, VORLAGEN, VOLK_FARBEN } from '../js/params.js';

let fehler = 0; const melde = (ok, text) => { console.log(ok ? 'ok ' : 'FEHLER', text); if (!ok) fehler++; }, alles = process.argv[2] === 'alles', unten = untenVon(normalize(null));
const inhalt = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };

/** Farbflächen einer Seite: kleinster Fleck und größte Stelle, die schmaler als 0,8 mm ist. */
function mass(teile) {
  let fleck = Infinity, schmal = 0, wo = '';
  for (const { t } of teile) { const oben = G.bbox3(t.ganz())[5] / G.ZU; for (const z of [0.5, Math.round(oben) - 0.5]) for (const k of t.koerper()) { const c = G.track(k.mesh.slice(z)); if (c.isEmpty()) continue; for (const p of c.toPolygons()) { const a = inhalt(p); if (a > 0.02 && a < fleck) { fleck = a; } } const d = G.diff2(c, G.offset2(G.opened(c, 0.8, 16), 0.06, 'Round', 12)).toPolygons().map(inhalt).filter((a) => a > 0); const s = Math.max(0, ...d); if (s > schmal) { schmal = s; wo = `${t.name} ${k.farbe}`; } } }
  return { fleck, schmal, wo };
}
/** Überschneidungen im Zusammenbau (mm³), größte zuerst. */
function stoesse(teile) {
  const L = []; for (const { t } of teile) for (const M of t.lagen) L.push({ n: t.name, m: lege(t.ganz(), M) });
  const bb = L.map((q) => G.bbox3(q.m)), aus = [];
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { if ([0, 1, 2].some((k) => bb[i][k] >= bb[j][k + 3] || bb[j][k] >= bb[i][k + 3])) continue; const v = G.vol3(G.inter3(L[i].m, L[j].m)); if (v > 0.05) aus.push([v, `${L[i].n} / ${L[j].n}`]); }
  return aus.sort((a, b) => b[0] - a[0]);
}
const rechne = (id, w) => { const F = baueForm(id, w, unten), pr = legeAuf(F, w), rw = zbRichtwerte(F, pr); aufstellung(F, w); return { F, pr, rw, p: [...F.probleme, ...pr.probleme, ...(pr.platten.some((q) => q.slots.length > 4) ? ['mehr als vier Filamente'] : [])] }; };

// 1. und 2. Standard
const formen = {};
for (const id of Object.keys(ZUBEHOER)) {
  const w = zbWerte(id), { F, pr, rw, p } = rechne(id, w), plan = bauplan(id, w); formen[id] = F;
  const je = new Map(); for (const q of plan.teile) { const k = q.stueck && ['baeume', 'lager', 'ruinen'].includes(id) ? q.stueck : ''; je.set(k, [...(je.get(k) || []), q]); }
  const st = ['huegel', 'flaechen', 'ringe'].includes(id) ? [] : [...je.values()].flatMap(stoesse), viel = st.filter(([v]) => v > 2.2), b = zbBericht(F, w, pr, rw, p, unten), d = zbProjektdatei(F, pr, null), s = zbStl(pr);
  melde(!p.length && !viel.length && b.includes('ohne Fehler') && d.bytes.length > 5000 && s.length > 2000 && rw.material > 5, `${ZUBEHOER[id].label}: ${pr.platten.length} Platten, ${rw.platten.map((q) => q.wechsel).join(' + ')} Wechsel, ${rw.material} g, ${Math.round(rw.zeit / 60)} min; Zusammenbau: ${st.length ? `größte Klemmstelle ${st[0][0].toFixed(2)} mm³` : 'keine Berührung'} ${[...p, ...viel.map((q) => q.join(' '))].join('; ')}`);
  G.freeAll();
}
{ // Fass aufschrauben: acht Millimeter je Umdrehung, ohne Berührung
  const [a, d] = bauplan('fass', zbWerte('fass')).teile.map((q) => q.t), A = a.ganz(), D = lege(d.ganz(), d.lagen[0]), dreh = [0, 45, 90, 135, 180, 270, 360, 400].map((w) => G.vol3(G.inter3(A, lege(D, folge(drehZ(w), vers(0, 0, (w / 360) * 8)))))), zug = G.vol3(G.inter3(A, lege(D, vers(0, 0, 2))));
  melde(Math.max(...dreh) < 0.01 && zug > 5, `Deckel des Fasses dreht frei (größte Berührung ${Math.max(...dreh).toFixed(3)} mm³) und hält beim geraden Ziehen (${zug.toFixed(0)} mm³)`); G.freeAll();
}
// 3. Varianten
const zeichen = (id) => (alles ? ZB_ZEICHEN : ['w20', ...ZB_ZEICHEN.slice(1).sort(() => Math.random() - 0.5).slice(0, 2)]).map((zeichen) => ({ zeichen }));
const VAR = {
  wachturm: zeichen(), mauern: zeichen(), fass: zeichen(), arena: zeichen(), wappenbox: [...zeichen(), { text: 'Lennart' }, { text: 'BJÖRN', zeichen: 'krone' }, { text: 'Übermütige Ärzte' }], kerker: [...zeichen(), { text: '' }, { text: 'Pech' }, { text: 'VERRÄTER', zeichen: 'auge' }, { text: '', zeichen: 'totenkopf' }],
  taverne: [{ text: 'Zum Drachen' }, { text: 'KRUG' }, { text: 'Goldener Krug' }], ringe: Object.keys(ZUBEHOER.ringe.groesse.werte).map((groesse) => ({ groesse })), marschblock: [1, 2, 3, 4].flatMap((reihen) => [96, 216].map((laenge) => ({ reihen, laenge }))),
};
for (const [id, L] of Object.entries(VAR)) {
  let kleinster = Infinity, schmal = 0, wo = '', schlecht = []; const std = mass(bauplan(id, zbWerte(id)).teile); G.freeAll();
  for (const v of L) { const w = zbWerte(id, v), { F, p } = rechne(id, w), m = mass(bauplan(id, w).teile); if (p.length || F.hinweise.length) schlecht.push(JSON.stringify(v) + ' ' + [...p, ...F.hinweise].join('; ')); kleinster = Math.min(kleinster, m.fleck); if (m.schmal > schmal) { schmal = m.schmal; wo = `${JSON.stringify(v)} ${m.wo}`; } G.freeAll(); }
  melde(!schlecht.length && kleinster > Math.min(1.2, std.fleck - 0.05) && schmal < Math.max(3, std.schmal + 0.5), `${ZUBEHOER[id].label}, ${L.length} Varianten: kleinster Fleck ${kleinster.toFixed(2)} mm² (Standard ${std.fleck.toFixed(2)}), größte Stelle unter 0,8 mm ${schmal.toFixed(2)} mm² (Standard ${std.schmal.toFixed(2)}) ${wo} ${schlecht.join(' | ')}`);
}
{ const zu = [['wappenbox', 'WWWWWWWWWWWWWWWW'], ['kerker', 'WWWWWWWWWWWW'], ['taverne', 'WWWWWWWWWWWWWW']].filter(([id, text]) => !bauplan(id, zbWerte(id, { text })).p.hinweise.length); melde(!zu.length, `zu lange Schrift wird gemeldet ${zu.join()}`); G.freeAll(); }
// 4. Farben und Stückzahlen
let n = 0, schlecht = [], meist = 0; const zufall = (k) => Math.floor(Math.random() * k);
for (const id of Object.keys(ZUBEHOER)) for (let i = 0; i < 12; i++) {
  const Z = ZUBEHOER[id], w0 = { farben: i % 3 === 2 ? zbAusFilamenten(id, VOLK_FARBEN[Object.keys(VOLK_FARBEN)[zufall(6)]].fil, 'schwarz') : zbWuerfeln(id) }; if (Z.stueck) w0.stueck = Object.fromEntries(Object.keys(Z.stueck).map((k) => [k, zufall(i < 6 ? 3 : 10)]));
  const g = zbWerte(id, w0), w = { ...zbWerte(id), farben: g.farben, stueck: g.stueck }, pr = legeAuf(formen[id], w), rw = zbRichtwerte(formen[id], pr), soll = formen[id].teile.reduce((s, t) => s + (t.stueck ? w.stueck[t.stueck] : 1), 0), ist = pr.platten.reduce((s, q) => s + q.items.length, 0); n++; meist = Math.max(meist, pr.platten.length);
  if (pr.probleme.length || soll !== ist || pr.platten.some((q) => q.slots.length > 4) || !(rw.zeit > 0)) schlecht.push(`${id} ${JSON.stringify(w0)} ${pr.probleme.join('; ')} ${ist}/${soll}`); G.freeAll();
}
melde(!schlecht.length, `${n} zufällige Farben und Stückzahlen, bis ${meist} Platten ${schlecht.slice(0, 3).join(' | ')}`);
{ const z = normZubehoer({ id: 'gibtsnicht', werte: { ringe: { groesse: '40', farben: { heil: 'gibtsnicht' } }, kerker: { text: 'PECH<script>' }, quatsch: {} } }); melde(z.id === 'wachturm' && JSON.stringify(z.werte) === '{"kerker":{"text":"PECHscript"},"ringe":{"groesse":"40"}}', `Einstellungen werden geprüft: ${JSON.stringify(z.werte)}`); }
console.log(fehler ? `\n${fehler} FEHLER` : '\nalles in Ordnung'); process.exit(fehler ? 1 : 0);
