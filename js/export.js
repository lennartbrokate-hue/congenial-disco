// export.js – Richtwerte, Prüfbericht, STL-Dateien und Bambu-Studio-Projekt.
import { zipSync } from './vendor.js';
import { meshCheck, fixDegenerates, plateDensity, SWAP_SECONDS, START_SECONDS } from './lib/checks.js';
import { writeSTL } from './lib/stl.js';
import { writeProject } from './lib/b3mf.js';
import { minBreite, minFleck } from './umriss.js';
import { DRUCK, fmt, mmJeEinheit, safeName, baseName, VERSION } from './params.js';

/**
 * Druckeinstellungen, die in der Projektdatei stehen (Abweichungen vom Prozess „0.20mm Standard“):
 * massiv gefüllt (die Farbschichten der Rückseite brauchen eine glatte Unterlage), Arachne für feine
 * Linien, Naht hinten (dort liegt der Steg, der in der Base verschwindet).
 */
export const PROZESS = { sparse_infill_density: '100%', sparse_infill_pattern: 'zig-zag', wall_generator: 'arachne', seam_position: 'back' };

// Richtwerte, geeicht an Testschnitten mit PrusaSlicer (test/p1s.ini) und für Version 2.0 an elf Platten nachgeprüft
// (1 bis 10 Figuren, 28, 32 und 54 mm): Die Gesamtzeit weicht −7 bis +10 % ab. 8 mm³/s im Mittel und 190 s je Teil für die
// vielen kurzen Bahnen, dazu Farbwechsel, Turm und Vorlauf. Echte Drucke stehen aus.
const FLUSS = 8, TEIL_S = 190;

export function richtwerte(res) {
  let g = 0, s = 0;
  const platten = res.platten.map((pl) => {
    const w = {};
    let V = 0;
    for (const it of pl.items) for (const t of it.teile) { V += t.vol; w[t.slot] = (w[t.slot] || 0) + t.vol; }
    const rho = plateDensity(res.filamente, w), teile = (V * rho) / 1000, spuel = (pl.purge * rho) / 1000, turm = pl.turm ? pl.turm.g : 0;
    const fest = START_SECONDS + pl.swaps * SWAP_SECONDS + (pl.turm ? pl.turm.s : 0), druck = V / FLUSS + TEIL_S * pl.items.length, zeit = fest + druck;
    g += teile + spuel + turm; s += zeit;
    return { teile: Math.round(teile * 10) / 10, abfall: Math.round((spuel + turm) * 10) / 10, material: Math.round(teile + spuel + turm), zeit: Math.round(zeit), fest: Math.round(fest), wechsel: pl.swaps, figuren: pl.items.filter((i) => i.art === 'figur').length };
  });
  return { platten, material: Math.round(g), zeit: Math.round(s) };
}

/** Fläche (mm²) umgeklappter, doppelt liegender Dreiecke: auf der Unterseite nach oben, auf der Oberseite nach unten gerichtet. */
export function umgeklappt(P, I) {
  let min = Infinity, max = -Infinity, a = 0;
  for (let i = 2; i < P.length; i += 3) { if (P[i] < min) min = P[i]; if (P[i] > max) max = P[i]; }
  for (let i = 0; i < I.length; i += 3) {
    const p = I[i] * 3, q = I[i + 1] * 3, r = I[i + 2] * 3, z = [P[p + 2], P[q + 2], P[r + 2]];
    const unten = z.every((v) => v < min + 1e-3), oben = z.every((v) => v > max - 1e-3);
    if (!unten && !oben) continue;
    const s = ((P[q] - P[p]) * (P[r + 1] - P[p + 1]) - (P[r] - P[p]) * (P[q + 1] - P[p + 1])) / 2;
    a += Math.max(0, unten ? s : -s);
  }
  return a;
}

/** Netze prüfen: geschlossen, richtig orientiert, keine umgeklappten Dreiecke, Figur aus einem Stück, Steg passt in die Base. */
export function pruefen(res) {
  const probleme = [];
  for (const g of res.figuren) {
    const wer = g.f.name;
    for (const t of [...g.figur, ...g.sockel.flatMap((s) => s.teile)]) {
      if (t.geprueft == null) { fixDegenerates(t.arrays.positions, t.arrays.indices); const c = meshCheck(t.arrays.positions, t.arrays.indices); t.geprueft = c.openEdges || c.dupEdges ? 'Netz nicht geschlossen' : c.invertedBodies ? 'Flächen zeigen nach innen' : umgeklappt(t.arrays.positions, t.arrays.indices) > 0.05 ? 'umgeklappte Dreiecke' : ''; }
      if (t.geprueft) probleme.push(`${wer}: ${t.geprueft} (Filament ${t.slot})`);
    }
    if (g.meta.stuecke !== 1) probleme.push(`${wer}: besteht aus ${g.meta.stuecke} einzelnen Stücken`);
    if (g.passt > 0.05) probleme.push(`${wer}: Steg und Base überschneiden sich um ${fmt(g.passt, 2)} mm³`);
  }
  for (const pl of res.platten) if (pl.items.some((i) => i.zuGross)) probleme.push('Teile passen nicht auf die Platte');
  return [...new Set(probleme)];
}

const titel = (res) => (res.figuren.length === 1 ? res.figuren[0].f.name : `Trupp mit ${res.figuren.reduce((s, g) => s + g.f.anzahl, 0)} Figuren`);
export const dateiname = (res) => `${safeName(titel(res))}_${res.params.massstab}mm`;

/** Bambu-Studio-Projekt. thumbs: [png512, png128] oder null. */
export function makeProjectFile(res, thumbs = null) {
  const F = res.filamente;
  const plates = res.platten.map((pl, i) => ({
    name: res.platten.length > 1 ? `Figuren ${i + 1}` : 'Figuren',
    tower: pl.turmPos, first: pl.erste,
    objects: pl.items.map((it) => ({
      name: it.name, x: (it.rect[0] + it.rect[2]) / 2, y: (it.rect[1] + it.rect[3]) / 2,
      parts: it.teile.map((t) => ({ name: F[t.slot - 1].label, slot: t.slot, positions: t.arrays.positions, indices: t.arrays.indices })),
    })),
  }));
  return writeProject({
    title: titel(res), plates, thumbs: thumbs ? plates.map((_, i) => (i ? null : thumbs)) : null,
    description: `${titel(res)}, Maßstab ${res.params.massstab} mm. Eigenes Design (Figurengenerator ${VERSION}, 3D-Druckservice Rostock).`,
    filaments: F.map((f) => ({ color: f.color, label: f.label, kind: f.kind })),
    process: { enable_prime_tower: res.platten.some((p) => p.turm) ? '1' : '0', ...PROZESS },
  });
}

/** STL: je Figur und Base ein Ordner, darin jede Farbe einzeln – alle Teile eines Objekts am selben Ursprung. */
export function makeStlZip(res) {
  const files = {}, F = res.filamente;
  const gesehen = new Set();
  for (const pl of res.platten) for (const it of pl.items) {
    const g = res.figuren[it.fig], key = it.fig + it.art + (it.art === 'base' ? it.name : '');
    if (gesehen.has(key)) continue;
    gesehen.add(key);
    const ordner = `${String(it.fig + 1).padStart(2, '0')}_${safeName(g.f.name)}/${it.art === 'figur' ? `Figur_${g.f.anzahl}x` : `${safeName(it.name)}${g.sockel.length > 1 ? '' : `_${g.f.anzahl}x`}`}`;
    for (const t of it.teile) files[`${ordner}/${safeName(F[t.slot - 1].label)}.stl`] = writeSTL([{ ...t.arrays, offset: [0, 0, 0] }]);
  }
  return zipSync(files, { level: 6 });
}

export const hm = (s) => { const m = Math.round(s / 60); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };

export function zusammenbau(res) {
  return [
    'Figur von oben in den Schlitz der Base drücken – zwei kleine Rippen halten sie. Vorn ist die Seite mit dem Gesicht, die Schrift der Base zeigt nach vorn.',
    'Für den Spieltisch einen Tropfen Sekundenkleber in den Schlitz geben, dann sitzt sie dauerhaft.',
    ...(res.platten.length > 1 ? ['Jede Druckplatte braucht höchstens vier Filamente. Vor der nächsten Platte die Spulen im AMS wechseln, wenn Bambu Studio andere Farben anzeigt.'] : []),
  ];
}

export function reportText(res, probleme, rw) {
  const p = res.params, L = [];
  L.push(`Figurengenerator ${VERSION} – Prüfbericht`, `Erstellt: ${new Date().toISOString()}`, '');
  L.push(`Projekt: ${titel(res)}`, `Maßstab ${p.massstab} mm, Dicke der Figuren ${fmt(res.T, 1)} mm, Charge ${res.charge}`, `Mindestmaße der Figuren: Linien und Farbflächen ${fmt(minBreite(mmJeEinheit(p.massstab)), 2)} mm breit, Farbflecken ${fmt(minFleck(mmJeEinheit(p.massstab)), 1)} mm² (Wissensspeicher 09; kleiner nur im Maßstab 28 mm)`, '');
  for (const g of res.figuren) {
    const m = g.meta;
    L.push(`${g.f.anzahl}× ${g.f.name}: ${fmt(m.hoehe, 1)} mm hoch (bis zum Scheitel ${fmt(m.scheitel, 1)} mm), ${fmt(m.breite, 1)} mm breit, Kontur ${fmt(m.kontur, 2)} mm`);
    L.push(`  Base ${baseName(m.form, m.D)}, Steg ${fmt(m.steg, 1)} × ${fmt(res.T, 1)} × ${fmt(m.tief, 1)} mm, Spiel ${fmt(DRUCK.spiel, 2)} mm je Seite, Klemmrippen ${fmt(g.klemm, 2)} mm³, sonst ${fmt(g.passt, 2)} mm³ Überschneidung`);
    L.push(`  Filamente: ${[...g.ids].map((id) => res.filamente.find((f) => f.id === id).label).join(', ')}`);
  }
  L.push('');
  res.platten.forEach((pl, i) => {
    const r = rw.platten[i];
    L.push(`Platte ${i + 1}: ${r.figuren} Figuren mit Base, Filamente ${pl.slots.map((s) => res.filamente[s - 1].label).join(', ')}`);
    L.push(`  ${pl.swaps} Farbwechsel, ca. ${fmt(r.teile, 1)} g Teile und ${fmt(r.abfall, 1)} g Spülabfall, ca. ${hm(r.zeit)}`);
    L.push(`  Erste Schicht in der Reihenfolge ${pl.erste.map((s) => res.filamente[s - 1].label).join(', ')} (größte Fläche zuerst)`);
  });
  L.push('', `Gesamt (Richtwert aus Testschnitten, noch nicht an echten Drucken geprüft): ca. ${rw.material} g, ${hm(rw.zeit)}`);
  L.push('', 'Druckeinstellungen in der Projektdatei: 0,20 mm, massiv, Wandgenerator Arachne, Naht hinten, Textured PEI Plate, keine Stützen, kein Rand.');
  L.push('', 'Zusammenbau:', ...zusammenbau(res).map((s) => '  - ' + s));
  L.push('', 'Hinweise:', ...(res.warnungen.length ? res.warnungen.map((w) => '  - ' + w) : ['  keine']));
  L.push('', 'Prüfung:', ...(probleme.length ? probleme.map((w) => '  - ' + w) : ['  ohne Fehler']));
  L.push('', 'Recht: eigene, allgemeine Fantasy-Figuren. Keine Namen, Zeichen oder Figuren aus Spielen, Büchern und Filmen verwenden – auch nicht im Angebot (Wissensspeicher 03, 04, 20).');
  L.push('Kleinteile: nicht für Kinder unter 3 Jahren. Als Sammler- und Modellbauartikel für Erwachsene gedacht, nicht als Spielzeug (vor einem Verkauf klären, Wissensspeicher 03).');
  return L.join('\n');
}
