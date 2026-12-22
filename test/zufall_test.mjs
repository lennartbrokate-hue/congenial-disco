// Robustheitstest ohne Netz: viele Zufallsfiguren in allen Maßstäben und beiden Stilen bauen und prüfen.
// node --import ./test/register.mjs test/zufall_test.mjs [Anzahl]
import './laden.mjs';
import { buildModel } from '../js/model.js';
import { pruefen, richtwerte, makeProjectFile, umgeklappt } from '../js/export.js';
import { meshCheck } from '../js/lib/checks.js';
import { wuerfeln, MASSSTAEBE, BASEGROESSEN, BASEFORMEN, BOEDEN } from '../js/params.js';
import { VOELKER } from '../js/figur/figur.js';

const N = +(process.argv[2] || 120), z = (a) => a[Math.floor(Math.random() * a.length)], texte = ['', '', 'Gorak', 'Björn der Große', 'Übermütige Ärztin', 'X'];
let fehler = 0, max = 0, zwei = 0; const stat = {};
for (let i = 0; i < N; i++) {
  const f = wuerfeln(Object.keys(VOELKER)[i % Object.keys(VOELKER).length]);
  f.base.form = z(Object.keys(BASEFORMEN)); f.base.boden = z(Object.keys(BOEDEN)); f.base.text = z(texte); f.base.groesse = Math.random() < 0.3 ? z(BASEGROESSEN) : 0; f.base.rand = Math.random() < 0.8;
  const p = { massstab: z(MASSSTAEBE), stil: i % 4 === 3 ? 'pixel' : 'comic', figuren: [f] };
  const t = Date.now();
  try {
    const r = buildModel(p), pr = pruefen(r), g = r.figuren[0];
    max = Math.max(max, Date.now() - t);
    if (i % 10 === 0) makeProjectFile(r);
    // auch die zusammengelegten Netze der Projektdatei prüfen: geschlossen und nichts umgeklappt
    for (const pl of r.platten) for (const it of pl.items) for (const t of it.teile) { const c = meshCheck(t.arrays.positions, t.arrays.indices); if (c.openEdges || c.dupEdges || c.invertedBodies || umgeklappt(t.arrays.positions, t.arrays.indices) > 0.05) pr.push(`Export ${it.name}, Filament ${t.slot}`); }
    const wechsel = r.platten[0].swaps; stat[wechsel] = (stat[wechsel] || 0) + 1;
    if (r.platten.length > 1) zwei++; // Riesen in 75 mm: Figur und Base passen nicht zusammen auf eine Platte
    if (pr.length || r.platten.length > 2 || !(richtwerte(r).material > 0) || g.meta.D < g.meta.steg) { fehler++; console.log('FEHLER', pr.join('; ') || 'Platten/Werte', 'Platten', r.platten.length, JSON.stringify(p)); }
  } catch (e) { fehler++; console.log('ABBRUCH', e.stack.split('\n').slice(0, 4).join(' | '), JSON.stringify(p)); }
}
console.log(`${N - fehler}/${N} ohne Fehler, längste Rechnung ${max} ms, ${zwei} mit zwei Platten, Farbwechsel je Platte ${JSON.stringify(stat)}`);
process.exit(fehler ? 1 : 0);
