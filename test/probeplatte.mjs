// Probeplatte: Figur, Reiter und die Steckverbindungen des Zubehörs auf einer Platte, in den vier Filamenten der Stadtkarten.
// node --import ./test/register.mjs test/probeplatte.mjs aus.3mf [vorschau512.png vorschau128.png]
import fs from 'node:fs';
import './laden.mjs';
import * as G from '../js/lib/geo.js';
import { ausVorlage, normalize, VERSION } from '../js/params.js';
import { buildModel } from '../js/model.js';
import { pruefen } from '../js/export.js';
import { zbWerte } from '../js/zubehoer/katalog.js';
import { baueForm, untenVon } from '../js/zubehoer/bauen.js';
import { baueProjekt, projektDatei, MASSIV } from '../js/zubehoer/projekt.js';
export const FIL = ['schwarz', 'weiss', 'marineblau', 'gruen'];
/** Figuren und Zubehör-Teile im gemeinsamen Format von projekt.js. */
export function probe() {
  const unten = untenVon(normalize(null)), F = ['ritter', 'pferderitter', 'ork'].map((id) => { const v = ausVorlage(id); v.farben.fil = FIL; return v; });
  for (const v of F) Object.assign(v.farben.rollen, { haut: 2, metall: 2, hell: 4, fell: 2, fell2: 2, auge: 3, huf: 4, decke: 3 }); // weiße Rüstung, weißes Pferd, grünes Wappen
  F[2].farben = { fil: FIL, rollen: { ...F[2].farben.rollen, haut: 4, stoff: 3, akzent: 3, leder: 3, holz: 2, metall: 2, hell: 2 } };
  for (const v of F) v.farben = { fil: FIL, rollen: { ...v.farben.rollen, boden: 2 } }; // Felsen aller Bases in einer Farbe: spart zwölf Wechsel
  const r = buildModel({ massstab: 32, figuren: F }), teile = [], fehler = pruefen(r); let nr = 0;
  for (const g of r.figuren) for (const [art, T] of [[g.f.name, g.figur], [`Base ${g.f.name}`, g.sockel[0].teile]]) teile.push([{ nr: nr++, name: art, prozess: MASSIV, K: T.map((t) => ({ rolle: `Filament ${t.slot}`, farbe: g.f.farben.fil[t.slot - 1], ranges: t.ranges, vol: t.vol, a: t.arrays })) }, 1]);
  const farbe = { stein: 'weiss', banner: 'marineblau', efeu: 'gruen', boese: 'gruen', heil: 'gruen', schutz: 'marineblau', kontur: 'schwarz' };
  for (const [id, was] of [['mauern', /^Strebepfeiler/], ['ringe', /geschützt|brennt/]]) { const Z = baueForm(id, zbWerte(id), unten); fehler.push(...Z.probleme); for (const t of Z.teile) if (was.test(t.name)) teile.push([{ ...t, nr: nr++, prozess: MASSIV, K: t.K.map((k) => ({ ...k, farbe: farbe[k.rolle] })) }, 1]); }
  const pr = baueProjekt(`Probeplatte ${VERSION}`, [{ name: 'Probeplatte', teile }]); pr.probleme.push(...fehler);
  return pr;
}
if (process.argv[2]) {
  const pr = probe(), [, , aus, a, b] = process.argv, th = a ? [new Uint8Array(fs.readFileSync(a)), new Uint8Array(fs.readFileSync(b))] : null;
  fs.writeFileSync(aus, projektDatei(pr, th, `Probeplatte ${VERSION}: Figur, Reiter und Steckverbindungen des Zubehörs. Eigenes Design (3D-Druckservice Rostock).`).bytes);
  console.log(pr.probleme.length ? pr.probleme : 'ohne Fehler', pr.platten.map((p) => `${p.items.length} Teile, ${p.slots.length} Filamente, ${p.swaps} Wechsel, Turm ${p.turm ? p.turm.g.toFixed(1) + ' g' : '-'}`), pr.platten.flatMap((p) => p.items.map((i) => i.name)).join(', ')); G.freeAll();
}
