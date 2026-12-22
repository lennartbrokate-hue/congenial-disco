// Stilproben: aus Teilen (Umriss + Rolle + Schatten) werden druckbare Farbflächen in verschiedenen Stilen.
// Licht kommt von links oben. Alle Maße in mm, nichts schmaler als B = 0,8 mm.
import * as G from '../lib/geo.js';
import { flaeche2 } from '../umriss.js';
import { ritterin, ork, KANTE } from './figuren.js';
export const B = 0.8, K32 = 32 * 1.09 / 100;
const { union2, diff2, inter2, offset2, opened, closed, clean2, simplify2, empty2 } = G;
const fl = flaeche2;
const schieb = (cs, x, y) => G.translate2(cs, x, y);

/**
 * teile: von hinten nach vorn sortiert. Felder: f Umriss, r Rolle, kerb [Formen] immer schwarz (Augen, Fugen),
 * farb [{ f, r, l }] Farbflecken, schatten [Formen] nur bei hartem Licht schwarz, licht [Formen] ersetzt das automatische Licht.
 */
export function flaechenStil(teile, k, farbe, stil, sil) {
  const w = stil.kontur, F = new Map(), linie = farbe.linie;
  const weg = (cs) => { for (const [s, a] of F) F.set(s, diff2(a, cs)); };
  const dazu = (slot, cs) => { if (!slot || slot === linie || cs.isEmpty()) return; for (const [s, a] of F) if (s !== slot) F.set(s, diff2(a, cs)); F.set(slot, F.has(slot) ? union2([F.get(slot), cs]) : cs); };
  const formen = (l) => (l && l.length ? union2(l.map((f) => fl(f, k))) : null);
  const L = Math.SQRT1_2;
  for (const t0 of teile) {
    const t = { ...t0, ...(t0[stil.art] || (stil.art === 'zinn' && t0.holz) || {}) }; // Abweichungen je Stil: holz: {…}, riss: {…}
    const S = fl(t.f, k); if (S.isEmpty()) continue;
    const lw = (t.l ?? 1) * w;
    weg(lw > 0 ? offset2(S, lw / 2, 'Miter') : S);
    const innen = lw > 0 ? offset2(S, -lw / 2, 'Miter') : S;
    const faerbe = (form, rolle, klein, voll) => {
      const r = stil.rolle ? stil.rolle(rolle, t) : rolle, slot = farbe[r];
      if (!slot || slot === linie) return;
      let a = form;
      const sch = formen(t.schatten);
      if (stil.art === 'flach' || voll) { dazu(slot, a); return; }
      if (stil.art === 'holz') {
        const d = (t.tiefe ?? stil.tiefe) * (klein ? 0.5 : 1);
        if (d > 0) a = inter2(a, schieb(a, -d * L, d * L));
        if (sch) a = diff2(a, sch);
        dazu(slot, a); return;
      }
      if (stil.art === 'zinn') {
        // Metall und Haut in zwei Tönen (hell | mittel) ohne schwarze Linie dazwischen, Stoff nur im Licht farbig
        const zwei = (stil.zwei || ['metall', 'klinge', 'hell', 'glanz']).includes(rolle) || (rolle === 'haut' && farbe.haut === farbe.hell);
        if (!zwei) { if (sch) a = diff2(a, sch); dazu(slot, a); return; }
        dazu(farbe.mittel, a);
        dazu(farbe.hell, opened(sch ? diff2(a, sch) : a, B, 12));
        return;
      }
      if (stil.art === 'riss') {
        if (t.voll || klein) { dazu(slot, sch ? diff2(a, sch) : a); return; }
        const g = stil.glanz * (t.glanzB ?? 1);
        dazu(slot, diff2(a, schieb(a, g * L, -g * L)));
      }
    };
    if (t.licht && stil.art !== 'flach') { const r = stil.rolle ? stil.rolle(t.r, t) : t.r; dazu(farbe[r], inter2(formen(t.licht), innen)); } else faerbe(innen, t.r);
    const kb = formen(t.kerb); if (kb) weg(inter2(kb, S));
    for (const d of t.farb || []) {
      let D = inter2(fl(d.f, k), innen); if (D.isEmpty()) continue;
      const dl = (d.l ?? 0) * w;
      if (dl > 0) { weg(inter2(offset2(D, dl / 2, 'Miter'), innen)); D = offset2(D, -dl / 2, 'Miter'); } else weg(D);
      faerbe(D, d.r, true, d.voll);
    }
    if (stil.art !== 'flach') { const ks = formen(t.kerbLicht); if (ks) weg(inter2(ks, S)); }
  }
  const rand = offset2(sil, -Math.max(B, w * 0.8), 'Round', 16);
  for (const [s, a] of F) F.set(s, inter2(a, rand));
  return sauber(F);
}
/** Nichts schmaler als B: Farben öffnen, schwarze Stege zwischen den Farben ebenfalls (sonst schließen). */
function sauber(F) {
  const out = new Map();
  for (const [s, a] of F) out.set(s, clean2(opened(a, B, 14), 0.8));
  // schwarze Stege unter B zwischen den Farben: an die größere Nachbarfarbe geben – nur gleiche Farbe verbindet sich
  const slots = [...out.keys()].sort((a, b) => out.get(b).area() - out.get(a).area());
  for (const s of slots) {
    let z = closed(out.get(s), B * 0.96, 14);
    for (const q of slots) if (q !== s) z = diff2(z, out.get(q));
    z = simplify2(clean2(opened(z, B * 0.98, 14), 0.8), 0.012);
    for (const q of slots) if (q !== s && slots.indexOf(q) < slots.indexOf(s)) z = diff2(z, out.get(q));
    out.set(s, z);
  }
  for (const [s, a] of out) if (a.isEmpty()) out.delete(s);
  return out;
}
/** Umriss: alle Teile, um die halbe Kontur erweitert, enge Spalten zu, nichts schmaler als 1,6 mm. */
export function umrissStil(teile, k, w) {
  let s = offset2(union2(teile.map((t) => fl(t.f, k))), w / 2, 'Miter');
  s = opened(closed(s, 1.4, 16), 1.5, 16);
  const b = G.bounds2(s);
  s = inter2(s, G.rect2(b[2] - b[0] + 4, b[3] + 2, (b[0] + b[2]) / 2, (b[3] + 2) / 2));
  return clean2(simplify2(s, 0.012), 4);
}
export const STILE = {
  kontur: { name: 'A  Klare Kontur', art: 'flach', kontur: 1.05 },
  holz: { name: 'B  Holzschnitt', art: 'holz', kontur: 0.9, tiefe: 0.35 },
  holzk: { name: 'B2 Holzschnitt mit Keilen', art: 'holz', kontur: 0.9, tiefe: 0.35, keile: 1 },
  zinn: { name: 'C  Zinnfigur', art: 'zinn', kontur: 0.9 },
  riss: { name: 'C  Schattenriss', art: 'riss', kontur: 0.9, glanz: 1.5 },
};

/** Filamente und Zuordnung je Figur und Stil. */
export const FIGUREN = {
  ritterin: { name: 'Ritterin', zeichne: ritterin, fuss: [-24, 32], base: 32, farben: {
    norm: { fil: ['schwarz', 'beige', '#C12E1F', 'grau'], rollen: { linie: 1, haar: 1, leder: 1, haut: 2, stoff: 3, umhang: 3, metall: 4, klinge: 4, hell: 4, glanz: 4 } },
    holz: { fil: ['schwarz', 'beige', '#C12E1F', 'grau'], rollen: { linie: 1, haar: 1, leder: 1, haut: 2, stoff: 3, umhang: 3, metall: 2, klinge: 2, hell: 2, glanz: 2 } },
    zinn: { fil: ['schwarz', 'weiss', '#C12E1F', 'grau'], rollen: { linie: 1, haar: 1, leder: 1, haut: 2, stoff: 3, umhang: 3, metall: 4, klinge: 4, hell: 2, mittel: 4, glanz: 4 } } } },
  ork: { name: 'Ork', zeichne: ork, fuss: [-30, 48], base: 40, farben: {
    norm: { fil: ['schwarz', 'dunkelgruen', 'terrakotta', 'beige'], rollen: { linie: 1, haar: 1, leder: 3, schuh: 3, gurt: 1, haut: 2, stoff: 3, hose: 1, fell: 4, metall: 4, klinge: 4, hell: 4, auge: 4 } },
    holz: { fil: ['schwarz', 'beige', 'dunkelgruen', 'grau'], rollen: { linie: 1, haar: 1, leder: 2, schuh: 2, gurt: 1, haut: 3, stoff: 2, hose: 1, fell: 2, metall: 2, klinge: 2, hell: 2, auge: 2 } },
    zinn: { fil: ['schwarz', 'weiss', 'dunkelgruen', 'grau'], rollen: { linie: 1, haar: 1, leder: 4, schuh: 4, gurt: 1, haut: 3, stoff: 4, hose: 1, fell: 4, metall: 4, klinge: 4, hell: 2, mittel: 4, auge: 2 } } } },
};
export const farbenVon = (figur, stil) => { const X = FIGUREN[figur].farben; return X[STILE[stil].art] || X.norm; };
/** Zeichnung einer Stilprobe in derselben Form wie zeichnung() in model.js: Umriss, Farben vorn; die Rückseite bleibt schwarz. */
export function probeZeichnung({ figur, stil }, k) {
  const S = STILE[stil], X = FIGUREN[figur]; KANTE.art = S.keile ? 'keile' : 'gerade';
  const Z = X.zeichne(), sil = umrissStil(Z.teile, k, S.kontur);
  return { fig: { hinweise: [], hoehe: Z.hoehe, fuss: X.fuss, teile: Z.teile, hals: 0 }, k, sil, mitte: Z.mitte || 0, vorn: flaechenStil(Z.teile, k, farbenVon(figur, stil).rollen, S, sil), hinten: new Map() };
}
