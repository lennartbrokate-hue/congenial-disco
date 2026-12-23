// Robustheitstest ohne Netz: viele Zufallsfiguren in allen Maßstäben bauen und prüfen.
// node --import ./test/register.mjs test/zufall_test.mjs [Anzahl]
import './laden.mjs';
import { buildModel } from '../js/model.js';
import { pruefen, richtwerte, makeProjectFile, umgeklappt } from '../js/export.js';
import { meshCheck } from '../js/lib/checks.js';
import { wuerfeln, wuerfelReiter, wuerfelTier, MASSSTAEBE, groessenFuer, BASEFORMEN, BOEDEN } from '../js/params.js';
import { VOELKER, TIERE } from '../js/figur/figur.js';

const N = +(process.argv[2] || 120), z = (a) => a[Math.floor(Math.random() * a.length)], texte = ['', '', 'Gorak', 'Björn der Große', 'Übermütige Ärztin', 'X'];
let fehler = 0, max = 0, zwei = 0, riesen = 0; const stat = {};
for (let i = 0; i < N; i++) {
  const V = Object.keys(VOELKER), VK = V.filter((v) => !VOELKER[v].gross), TI = Object.keys(TIERE), j = Math.floor(i / 3); // zu Fuß, beritten und Tiere im Wechsel
  const f = i % 3 === 0 ? wuerfeln(V[j % V.length]) : i % 3 === 1 ? wuerfelReiter(VK[j % VK.length], TI.filter((t) => TIERE[t].reit)[j % 7]) : wuerfelTier(TI[j % TI.length]);
  f.base.form = z(Object.keys(BASEFORMEN)); f.base.boden = z(Object.keys(BOEDEN)); f.base.text = z(texte); f.base.groesse = Math.random() < 0.3 ? z(groessenFuer(f.base.form)) : 0; f.base.rand = Math.random() < 0.8;
  const p = { massstab: z(MASSSTAEBE), figuren: [f] };
  const t = Date.now();
  try {
    const r = buildModel(p), pr = pruefen(r), g = r.figuren[0];
    max = Math.max(max, Date.now() - t);
    if (i % 10 === 0) makeProjectFile(r);
    // auch die zusammengelegten Netze der Projektdatei prüfen: geschlossen und nichts umgeklappt
    for (const pl of r.platten) for (const it of pl.items) for (const t of it.teile) { const c = meshCheck(t.arrays.positions, t.arrays.indices); if (c.openEdges || c.dupEdges || c.invertedBodies || umgeklappt(t.arrays.positions, t.arrays.indices) > 0.05) pr.push(`Export ${it.name}, Filament ${t.slot}`); }
    const wechsel = r.platten[0].swaps; stat[wechsel] = (stat[wechsel] || 0) + 1;
    if (r.platten.length > 1) zwei++; // Riesen in 75 mm: Figur und Base passen nicht zusammen auf eine Platte
    // Riesen in 75 mm mit weit ausladendem Banner passen nicht auf die Platte – das meldet die Seite, es ist kein Rechenfehler
    const zu = pr.indexOf('Teile passen nicht auf die Platte'); if (zu >= 0 && p.massstab === 75 && (f.sp.art !== 'fuss' || VOELKER[f.sp.volk].gross)) { pr.splice(zu, 1); riesen++; }
    if (pr.length || r.platten.length > 2 || !(richtwerte(r).material > 0) || g.meta.D < g.meta.steg) { fehler++; console.log('FEHLER', pr.join('; ') || 'Platten/Werte', 'Platten', r.platten.length, JSON.stringify(p)); }
  } catch (e) { fehler++; console.log('ABBRUCH', e.stack.split('\n').slice(0, 4).join(' | '), JSON.stringify(p)); }
}
console.log(`${N - fehler}/${N} ohne Fehler, längste Rechnung ${max} ms, ${zwei} mit zwei Platten, ${riesen} Riesen in 75 mm zu groß für die Platte, Farbwechsel je Platte ${JSON.stringify(stat)}`);
process.exit(fehler ? 1 : 0);
