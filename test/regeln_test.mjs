// Zeichenregeln der Figuren prüfen, ohne Netz und ohne Browser:
//  1. Waffen, Schilde und alles in den Händen liegen vorn und hinten über Ohren und Hörnern (alle Kombinationen).
//  2. Mindestmaße wie bei den Untersetzern (Wissensspeicher 09): Farbflächen und schwarze Stege mindestens 1,0 mm breit,
//     Spitzen und Kerben laufen höchstens kurz bis auf 0,5 mm aus (je Stelle bis 2 mm²), Farbflecken ab 3 mm². Unter 32 mm
//     Maßstab gelten die Maße im selben Verhältnis kleiner (Zufallsfiguren in jedem Maßstab).
//  3. Jede Figur ist ein Stück, im Umriss nirgends schmaler als 1,4 mm.
// node --import ./test/register.mjs test/regeln_test.mjs [Figuren je Maßstab]
import './laden.mjs';
import { opened, closed, offset2, diff2, union2, freeAll } from '../js/lib/geo.js';
import { umriss, flaechen, minBreite, minFleck } from '../js/umriss.js';
import { baueFigur, VOELKER, HALTUNGEN } from '../js/figur/figur.js';
import { WAFFEN, NEBEN } from '../js/figur/waffen.js';
import { KOPFTEILE } from '../js/figur/koepfe.js';
import { wuerfeln, mmJeEinheit, MASSSTAEBE } from '../js/params.js';

let fehler = 0; const melde = (ok, text) => { console.log(ok ? 'ok ' : 'FEHLER', text); if (!ok) fehler++; };

// 1. Reihenfolge der Teile
let n = 0; const falsch = new Set();
for (const volk of Object.keys(VOELKER)) for (const haltung of Object.keys(HALTUNGEN)) for (const waffe of Object.keys(WAFFEN)) for (const neben of Object.keys(NEBEN)) for (const kopf of ['ohne', 'hoernerhelm']) {
  const { teile } = baueFigur({ volk, haltung, waffe, neben, ruestung: 'waffenrock', kopf: KOPFTEILE[kopf] ? kopf : 'ohne', haar: 'kurz', bart: 'kein', gesicht: 'grimmig', ruecken: 'nichts', emblem: 'kein', gespiegelt: false });
  const ohr = teile.filter((t) => t.ohr), hand = teile.filter((t) => t.waffe);
  if (!ohr.length || !hand.length) continue;
  n++;
  if (Math.max(...ohr.map((t) => t.z)) >= Math.min(...hand.map((t) => t.z)) || Math.max(...ohr.map((t) => t.zb ?? t.z)) >= Math.min(...hand.map((t) => t.zb ?? t.z))) falsch.add(`${volk}/${waffe}/${neben}/${haltung}/${kopf}`);
}
melde(!falsch.size && n > 1000, `Waffen liegen immer über Ohren und Hörnern: ${n} Kombinationen ${[...falsch].slice(0, 5).join(', ')}`);

// 2. und 3. Breiten (0,04 mm Luft fürs Runden)
const N = +(process.argv[2] || 24), inhalt = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };
const groesstes = (cs) => Math.max(0, ...opened(cs, 0.08, 6).toPolygons().map(inhalt)); // haarfeine Ränder vom Runden zählen nicht
for (const massstab of MASSSTAEBE) {
  const k = mmJeEinheit(massstab), W = minBreite(k) - 0.04, fleck = minFleck(k), m = { spitze: 0, kerbe: 0, duenn: 0, spalt: 0, rand: 0, klein: Infinity, arm: 0 }; let stuecke = 1, seiten = 0, wo = '';
  for (let i = 0; i < N; i++) {
    const f = wuerfeln(Object.keys(VOELKER)[i % Object.keys(VOELKER).length]), { teile } = baueFigur(f.sp), sil = umriss(teile, k);
    stuecke = Math.max(stuecke, sil.toPolygons().filter((p) => inhalt(p) > 0).length);
    m.arm = Math.max(m.arm, groesstes(diff2(sil, opened(sil, 1.36, 16))));
    for (const hinten of [false, true]) {
      const F = flaechen(teile, k, f.farben.rollen, hinten, { umriss: sil }); if (!F.size) continue;
      const alle = union2([...F.values()]); seiten++;
      for (const c of F.values()) {
        const s = groesstes(diff2(c, opened(c, W, 16))); if (s > m.spitze) { m.spitze = s; wo = `${f.sp.volk} ${hinten ? 'hinten' : 'vorn'}`; }
        m.duenn = Math.max(m.duenn, groesstes(diff2(c, opened(c, 0.5, 16))));
        for (const p of c.toPolygons()) { const a = inhalt(p); if (a > 0) m.klein = Math.min(m.klein, a); }
      }
      m.kerbe = Math.max(m.kerbe, groesstes(diff2(closed(alle, W, 16), alle))); m.spalt = Math.max(m.spalt, groesstes(diff2(closed(alle, 0.5, 16), alle)));
      m.rand = Math.max(m.rand, groesstes(diff2(alle, offset2(sil, -W * 0.94, 'Round', 16))));
    }
    freeAll();
  }
  const z = (v) => v.toFixed(2);
  melde(m.spitze < 2 && m.kerbe < 2 && m.duenn < 0.25 && m.spalt < 0.25 && m.rand < 0.25 && m.klein > fleck - 0.05 && stuecke === 1 && m.arm < 0.8,
    `${massstab} mm, ${seiten} Seiten: größte Stelle unter ${z(W)} mm – Farbe ${z(m.spitze)} mm² (${wo}), schwarz ${z(m.kerbe)} mm²; unter 0,5 mm ${z(m.duenn)} und ${z(m.spalt)} mm²; kleinster Fleck ${z(m.klein)} mm² (Soll ${z(fleck)}); Umriss unter 1,36 mm ${z(m.arm)} mm²; ein Stück: ${stuecke === 1 ? 'ja' : 'nein'}`);
}
console.log(fehler ? `\n${fehler} FEHLER` : '\nalles in Ordnung');
process.exit(fehler ? 1 : 0);
