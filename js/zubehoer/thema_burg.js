// thema_burg.js – Wachturm aus Quadern mit Banner, Schießscharten und Efeu.
import * as G from '../lib/geo.js';
import { T, E, SPIEL, Teil, male, rechteck, vieleck, flaecheVon, vers } from './bau.js';
import { quader, strich, bogenForm, keilsteine, efeu, w20klein, pflaster, form, eck, lage, zus } from './muster.js';
import { wappen } from './behaelter.js';
import { stempel, mauerkranz, bodenfarbe, schlitz, SCHLITZ_TIEF } from './koerper3d.js';

const stein = (feld, zuf, o) => ({ f: quader(feld, zuf, o), r: 'grau', l: 0 });
const scharte = (x, y) => [{ f: eck([x - 6, y - 14], [x + 6, y - 14], [x + 7.4, y - 9], [x + 7.4, y + 11], [x + 4.6, y + 15.4], [x - 4.6, y + 15.4], [x - 7.4, y + 11], [x - 7.4, y - 9]), r: 'grau', b: [{ f: eck([x - 1.7, y - 9.4], [x + 1.7, y - 9.4], [x + 2.6, y - 5], [x + 1.7, y - 1], [x + 1.7, y + 9.4], [x - 1.7, y + 9.4], [x - 1.7, y - 1], [x - 2.6, y - 5]), r: 'linie' }] }];
/** Rundbogenfenster mit Gitter und Sims. */
const fenster = (x, y, licht = null) => [
  { f: eck([x - 13.2, y - 1], [x - 13.2, y + 14.6], [x - 9.6, y + 22.6], [x, y + 28], [x + 9.6, y + 22.6], [x + 13.2, y + 14.6], [x + 13.2, y - 1]), r: 'linie', l: 0 },
  { f: lage(keilsteine(7, 13, 21, 4.6, { luft: 0.2, unten: 0.6, n: 5, fuge: 1.4 }), x, y), r: 'grau', l: 0 },
  { f: bogenForm(7, 13, 21, x, y), r: 'linie', l: 0 },
  { f: zus(...[-3.3, 3.3].map((d) => eck([x + d - 0.9, y + 1.4], [x + d + 0.9, y + 1.4], [x + d + 0.9, y + 15.4], [x + d - 0.9, y + 15.4]))), r: licht || 'grau', l: 0 },
  { f: eck([x - 11, y - 4.4], [x + 11, y - 4.4], [x + 11, y - 0.4], [x - 11, y - 0.4]), r: 'grau' }];
const kragsteine = (B) => { const L = [{ f: eck([-B, 149], [B, 149], [B, 161], [-B, 161]), r: 'linie', l: 0 }], n = Math.round((2 * B) / 12), w = (2 * B) / n; for (let i = 0; i < n; i++) { const x = -B + (i + 0.5) * w; L.push({ f: eck([x - 2.6, 150.4], [x + 2.6, 150.4], [x + 4.4, 155], [x + 4.4, 160], [x - 4.4, 160], [x - 4.4, 155]), r: 'grau', l: 0 }); } return L; };

export const burg = {
  titel: 'Würfelturm „Wachturm“', saat: 11, kontur: 1.5, keil: 'grau',
  vorn(zuf, o = {}) {
    const tor = bogenForm(27, 38, 56, 0, -1), z = w20klein(9.8, 1.5, 0, 112), wa = wappen(o, 9.4, 0, 112);
    return {
      tor,
      teile: [
        stein([-37, 0, 37, 150], zuf), ...kragsteine(37),
        { f: lage(form([[-35.8, -2], [-35.8, 41], [-25.4, 57.4], [0, 67.2], [25.4, 57.4], [35.8, 41], [35.8, -2]])), r: 'linie', l: 0 },
        { f: lage(keilsteine(27, 38, 56, 6, { luft: 1.4, unten: 1, n: 15 }), 0, -1), r: 'grau', l: 0 },
        ...scharte(-24.5, 88), ...scharte(24.5, 88), ...scharte(-24.5, 128), ...scharte(24.5, 128),
        { f: eck([-14.5, 139.4], [14.5, 139.4], [14.5, 143], [-14.5, 143]), r: 'grau' },
        { f: eck([-12, 139], [12, 139], [12, 72], [0, 82], [-12, 72]), r: 'rotbasic', b: wa ? [] : [{ f: z.umriss, r: 'linie' }] },
        { f: wa || z.flaechen, r: 'grau', l: wa ? 0.7 : 0 },
        ...efeu([[33, 2], [31, 24], [35, 46], [31, 62], [35, 78]], zuf, { s: 1.05 }),
      ],
    };
  },
  hinten(zuf) { return { teile: [stein([-37, 0, 37, 150], zuf), ...kragsteine(37), ...fenster(0, 96), ...fenster(-16, 40), ...fenster(16, 40), ...efeu([[-33, 2], [-29, 30], [-34, 58], [-28, 84], [-33, 108]], zuf, { s: 1.1 }), ...efeu([[24, 1], [33, 12], [35, 24]], zuf, { s: 1.05 })] }; },
  seite(zuf, rechts) { const s = rechts ? 1 : -1; return { teile: [stein([-30, 0, 30, 150], zuf), ...kragsteine(29.6), ...fenster(0, 92), ...scharte(-13, 46), ...scharte(13, 46), ...efeu(rechts ? [[-26, 1], [-22, 22], [-27, 40]] : [[22, 1], [27, 26], [21, 52], [26, 74], [20, 92]], zuf, { s: 1.05 })] }; },
  hof({ loecher, M, zuf }) {
    const H = M.boden, P = [[-43, 69], [-43, -2], [-56, -16], [-56, -74], [-40, -92], [40, -92], [56, -74], [56, -16], [43, -2], [43, 69]], p = new Teil('Vorhof'), sil = G.poly2([P]);
    const hof = G.poly2([[[-41, -3.4], [-60, -10], [-60, -96], [60, -96], [60, -10], [41, -3.4]]]);
    const stand = G.union2(loecher.map((l) => schlitz(l)));
    const F = male([{ f: form(...pflaster(110, 11, zuf, 0.6).map((c) => c.map(([x, y]) => [x, y - 12]))), r: 'grau', l: 0 }], G.diff2(sil, G.offset2(stand, 1.2, 'Miter')), 1.5, 6);
    const ring = G.inter2(G.diff2(sil, G.offset2(sil, -4, 'Miter')), hof);
    F.set('grau', G.union2([G.diff2(F.get('grau'), G.offset2(ring, 1.2, 'Miter')), ring]));
    bodenfarbe(p, sil, H, F, 'schwarz', G.union3([G.slab(stand, H - SCHLITZ_TIEF, H), G.slab(stempel(0, 34, 5.2), 0, 0.4)]));
    mauerkranz(p, { P: P.slice().reverse(), dick: 4, z0: H, hoch: 10.4, zinne: 5.6, breit: 10, luecke: 8, reihe: 5.4, wo: hof, zuf });
    p.bei(vers(0, 0, -H));
    return p;
  },
  krone({ loecher, M, zuf }) {
    const p = new Teil('Zinnenkranz'), P = [[-43, 69], [-43, -9], [43, -9], [43, 69]], sil = G.poly2([P]), RT = 3.4;
    const loch = G.poly2([[[-26, 4], [26, 4], [26, 56], [-26, 56]]]), stand = G.union2(loecher.map((l) => schlitz(l))), platte = G.diff2(sil, loch);
    // Farbzonen wie beim Vorhof: bis 3,4 mm schwarz, dann grau, Zinnenkappen ab 19,4 mm – so liegen beide ohne Mehrwechsel auf einer Platte
    p.dazu('schwarz', G.diff3(G.slab(platte, 0, RT), G.slab(stand, 0, 2.4)), [0, RT]);
    mauerkranz(p, { P: P.slice().reverse(), dick: 4.4, z0: RT, hoch: 8.4, zinne: 8.2, breit: 12, luecke: 9, reihe: 5.4, zuf });
    return p;
  },
};
