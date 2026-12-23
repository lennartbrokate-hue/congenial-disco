// thema_drache.js – Drachenschlund: Der Turm ist ein Drachenkopf, die Würfel rollen aus dem Maul in den Unterkiefer.
// Eigene Zeichnung, allgemeines Fabelwesen (keine Figur aus einem Spiel, Buch oder Film).
import * as G from '../lib/geo.js';
import { T, E, SPIEL, Teil, male, rechteck, vieleck, flaecheVon, vers } from './bau.js';
import { schuppen, strich, form, eck, lage, zus, abb, loch } from './muster.js';
import { stempel, bodenfarbe, schlitz, SCHLITZ_TIEF } from './koerper3d.js';

const sp = (f) => abb(f, ([x, y]) => [-x, y]);
const beide = (t) => [t, { ...t, f: sp(t.f), b: (t.b || []).map((d) => ({ ...d, f: sp(d.f) })) }];
const haut = (feld) => schuppen(feld, { b: 14.8, h: 11 }).map((f) => ({ f, r: 'rotbasic', l: 0.85 }));

export const drache = {
  titel: 'Würfelturm „Drachenschlund“', saat: 3, kontur: 1.6, keil: 'rotbasic',
  vorn() {
    // Maul: Öffnung mit Zähnen von oben (Zähne bleiben stehen, sie gehören zum Umriss)
    const maul = eck([-27, -1], [-27, 36], [-23.5, 48.6], [-20, 37.4], [-16.4, 51.4], [-10.6, 52.6], [-7.6, 42], [-4.2, 53.4], [4.2, 53.4], [7.6, 42], [10.6, 52.6], [16.4, 51.4], [20, 37.4], [23.5, 48.6], [27, 36], [27, -1]);
    const horn = eck([30, 118], [37, 112], [47, 118], [56, 131], [60, 148], [58.5, 170], [54, 156], [47, 143], [37, 134], [29, 131]);
    const ohr = eck([34, 96], [52, 105], [61, 100], [55, 93], [60, 84], [50, 82], [52, 72], [42, 73], [36, 68]);
    const wange = eck([31, 80], [45, 73], [39, 65], [50, 55], [40, 51], [48, 39], [39, 36], [45, 22], [37, 19], [36.4, 0], [28.4, 0], [28.4, 37], [30, 58]);
    const umriss = [horn, sp(horn), ohr, sp(ohr), wange, sp(wange)].map((f) => G.inter2(G.offset2(flaecheVon(f), 0.8, 'Miter'), rechteck(-90, 0, 90, 200)));
    return {
      tor: maul, umriss,
      teile: [
        { f: eck([-37, 0], [37, 0], [37, 160], [-37, 160]), r: 'linie', l: 0 },
        ...haut([-37, 0, 37, 160]),
        ...beide({ f: horn, r: 'beige', b: [{ f: strich([[35, 122], [42, 131]], 1.6), r: 'linie' }, { f: strich([[43, 120], [50, 134.5]], 1.6), r: 'linie' }, { f: strich([[52, 126], [55, 143]], 1.6), r: 'linie' }] }),
        ...beide({ f: ohr, r: 'rotbasic', b: [{ f: strich([[36, 90], [52, 98.5]], 1.6), r: 'linie' }, { f: strich([[36, 82], [51, 86.5]], 1.6), r: 'linie' }] }),
        ...beide({ f: wange, r: 'rotbasic' }),
        // Stirn und Nasenrücken
        { f: eck([-37, 128], [-30, 139], [-16, 133], [-8, 144], [0, 136], [8, 144], [16, 133], [30, 139], [37, 128], [36, 101], [27, 88], [20, 76], [-20, 76], [-27, 88], [-36, 101]), r: 'rotbasic' },
        { f: eck([-7.6, 131], [0, 124], [7.6, 131], [10.4, 112], [7, 98], [8.6, 78], [0, 72], [-8.6, 78], [-7, 98], [-10.4, 112]), r: 'rotbasic', b: [{ f: strich([[-6.6, 117], [0, 111], [6.6, 117]], 1.6), r: 'linie' }, { f: strich([[-5.4, 104], [0, 98.6], [5.4, 104]], 1.6), r: 'linie' }, { f: strich([[-5.4, 91], [0, 85.6], [5.4, 91]], 1.6), r: 'linie' }] },
        // Augenhöhle, Auge, Braue
        ...beide({ f: eck([10.5, 97], [17, 92], [27, 95], [33.4, 107], [24, 111], [14, 106]), r: 'linie', l: 0.6 }),
        ...beide({ f: eck([13.4, 98.4], [18, 95], [25.6, 97.4], [30, 105], [22.6, 107], [15.6, 103.6]), r: 'gelb', l: 0, b: [{ f: eck([21.4, 93.6], [23.6, 101], [21.6, 108.4], [19.6, 101]), r: 'linie' }] }),
        ...beide({ f: eck([8, 105], [13, 107.6], [25, 114], [37, 112], [35.6, 121], [22, 124.6], [10, 117]), r: 'rotbasic' }),
        // Schnauze mit Nüstern
        { f: eck([-35, 66], [-28, 76], [-14, 84], [0, 87], [14, 84], [28, 76], [35, 66], [34, 54], [27, 49.6], [16, 54.6], [0, 56.4], [-16, 54.6], [-27, 49.6], [-34, 54]), r: 'rotbasic', b: [{ f: strich([[-29, 60.6], [-15, 62.4], [0, 60.4], [15, 62.4], [29, 60.6]], 1.7), r: 'linie' }] },
        ...beide({ f: eck([7, 69.4], [12, 67], [18.6, 69.8], [20.6, 75.4], [14, 77.8], [8.4, 75]), r: 'linie', l: 0 }),
        ...beide({ f: eck([5, 67.4], [8.6, 64.8], [15, 64.4], [21.6, 68], [18.6, 70], [12, 67.2], [7, 69.6], [8.4, 75.4], [5.6, 73.8]), r: 'rotbasic', l: 0 }),
        // Zähne im Oberkiefer: über der Öffnung angesetzt
        ...[-20, 20].map((x) => ({ f: eck([x - 5.2, 55], [x - 3.6, 49], [x, 35.2], [x + 3.6, 49], [x + 5.2, 55]), r: 'beige' })),
        ...[-7.6, 7.6].map((x) => ({ f: eck([x - 4.6, 56.4], [x - 3, 52.8], [x, 40], [x + 3, 52.8], [x + 4.6, 56.4]), r: 'beige' })),
      ],
    };
  },
  hinten() {
    const zacke = (y, s = 1) => ({ f: lage(eck([0, 15], [7.6, 2], [6, -8], [0, -12], [-6, -8], [-7.6, 2]), 0, y, 0, s), r: 'beige', b: [{ f: lage(strich([[0, -6], [0, 6]], 1.7), 0, y, 0, s), r: 'linie' }] });
    return { teile: [...haut([-37, 0, 37, 160]), ...[18, 46, 74, 102, 130].map((y, i) => zacke(y, 1.02 - i * 0.03))] };
  },
  seite(zuf, rechts) {
    const s = rechts ? -1 : 1; // Flügelansatz: Finger laufen nach hinten (links außen gesehen nach links)
    const F = (...p) => eck(...p.map(([x, y]) => [x * s, y]));
    return { teile: [...haut([-30, 0, 30, 160]),
      { f: F([25, 126], [28, 112], [23, 92], [20, 66], [12, 74], [8, 38], [0, 52], [-7, 26], [-14, 46], [-22, 34], [-23, 66], [-28, 78], [-26, 104], [-28, 118], [-4, 134]), r: 'beige', b: [{ f: zus(strich([[22 * s, 118], [8 * s, 41]], 2.2), strich([[20 * s, 119], [-7 * s, 29]], 2.2), strich([[18 * s, 120], [-21.4 * s, 37]], 2.2), strich([[16 * s, 121], [-27 * s, 80]], 2.2)), r: 'linie' }] },
      { f: F([29, 134], [29.4, 118], [22, 110], [1, 126], [-20, 113], [-27, 98], [-29, 118], [-23, 131], [0, 143], [16, 136]), r: 'rotbasic', b: [{ f: strich([[22 * s, 126], [0, 134.6], [-18 * s, 124]], 1.8), r: 'linie' }] },
      { f: F([-22, 131], [-28.6, 146], [-15, 135.4]), r: 'beige' }] };
  },
  hof({ loecher, M }) {
    // Unterkiefer als Schale: rote Lefze, Zunge auf schwarzem Rachen, Zähne auf dem Rand
    const H = M.boden, P = [[43, 69], [-43, 69], [-43, -1], [-55, -16], [-55, -58], [-44, -82], [-22, -98], [22, -98], [44, -82], [55, -58], [55, -16], [43, -1]], p = new Teil('Unterkiefer'), sil = G.poly2([P]);
    const kiefer = G.poly2([[[-41, -3.4], [-60, -8], [-60, -102], [60, -102], [60, -8], [41, -3.4]]]), stand = G.union2(loecher.map((l) => schlitz(l))), dick = 5.4;
    const ring = G.inter2(G.diff2(sil, G.offset2(sil, -dick, 'Miter')), kiefer);
    const zunge = [{ f: eck([-15, -4], [15, -4], [18, -30], [17, -52], [25, -68], [21, -82], [11, -74], [0, -63], [-11, -74], [-21, -82], [-25, -68], [-17, -52], [-18, -30]), r: 'rotbasic', b: [{ f: strich([[0, -8], [0, -54]], 1.9), r: 'linie' }] }];
    const F = male(zunge, G.diff2(sil, G.offset2(ring, 1.4, 'Miter')), 1.6, 6);
    F.set('rotbasic', G.union2([F.get('rotbasic'), ring]));
    bodenfarbe(p, sil, H, F, 'schwarz', G.union3([G.slab(stand, H - SCHLITZ_TIEF, H), G.slab(stempel(0, 34, 5.2), 0, 0.4)]));
    // Lefze: 12 mm hoch, außen mit Schuppenkerben; darauf Zähne als Pyramiden
    const hoch = 8.4, aussen = G.poly2([P.slice().reverse()]), kerben = [], n = P.length;
    const seiten = []; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; if (Math.min(a[1], b[1]) < -2 && !(a[1] > 0 || b[1] > 0)) seiten.push([a, b]); }
    let wand = G.slab(ring, H, H + hoch);
    const zaehne = [];
    for (const [a, b] of seiten) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], N = [d[1], -d[0]], z = Math.max(1, Math.round(L / 11));
      for (let i = 0; i < z; i++) {
        const s = ((i + 0.5) * L) / z, m = [a[0] + d[0] * s, a[1] + d[1] * s], w = L / z;
        // Kerbe zwischen den Schuppen (dreieckig, 0,8 mm tief)
        const q = [a[0] + (d[0] * i * L) / z, a[1] + (d[1] * i * L) / z];
        kerben.push(G.slab(G.poly2([[[q[0] + N[0] * 0.5 - d[0] * 0.9, q[1] + N[1] * 0.5 - d[1] * 0.9], [q[0] + N[0] * 0.5 + d[0] * 0.9, q[1] + N[1] * 0.5 + d[1] * 0.9], [q[0] - N[0] * 0.8, q[1] - N[1] * 0.8]]], 'NonZero'), H + 1, H + hoch));
        const c = [m[0] - N[0] * dick / 2 * 1, m[1] - N[1] * dick / 2], gross = i % 2 === 0 ? 1 : 0.78, hz = 11 * gross, br = Math.min(w * 0.62, 7.4) * gross, ti = Math.min(dick - 1, 4.4);
        zaehne.push({ c, d, N, hz, br, ti });
      }
    }
    // Seite (d, N) ist im Uhrzeigersinn gemessen: N zeigt hier nach innen oder außen – Zähne sitzen immer mittig auf dem Rand
    const mitte = (z) => { const probe = G.circle2(0.4, 8, ...z.c); return G.inter2(probe, ring).isEmpty() ? [z.c[0] + z.N[0] * dick, z.c[1] + z.N[1] * dick] : z.c; };
    wand = G.diff3(wand, G.union3(kerben));
    p.dazu('rotbasic', wand, [H, H + hoch]);
    const Zk = zaehne.map((z) => {
      const c = mitte(z), n = Math.round(z.hz / 0.2), L = [];
      for (let i = 0; i < n; i++) { const t = 1 - i / n, b = Math.max(1.2, z.br * Math.pow(t, 0.85)), ti = Math.max(1.2, z.ti * Math.pow(t, 0.7)); const v = (u, w) => [c[0] + z.d[0] * u + z.N[0] * w, c[1] + z.d[1] * u + z.N[1] * w]; L.push([H + hoch + i * 0.2, H + hoch + (i + 1) * 0.2, G.poly2([[v(-b / 2, 0), v(-b * 0.28, -ti / 2), v(b * 0.28, -ti / 2), v(b / 2, 0), v(b * 0.28, ti / 2), v(-b * 0.28, ti / 2)]], 'NonZero')]); }
      return G.stack3(L);
    });
    p.dazu('beige', G.union3(Zk), [H + hoch, H + hoch + 11]);
    p.bei(vers(0, 0, -H));
    return p;
  },
  krone({ loecher }) {
    // Stachelkamm: Ring mit Dornen, die nach außen kleiner werden
    const p = new Teil('Stachelkamm'), P = [[-41, 67], [-41, -7], [41, -7], [41, 67]], RT = 3.4, sil = G.poly2([P]), loch2 = G.poly2([[[-26, 4], [26, 4], [26, 56], [-26, 56]]]), stand = G.union2(loecher.map((l) => schlitz(l)));
    // Farbzonen wie beim Unterkiefer: bis 3,4 mm schwarz, bis 12,4 mm rot, darüber die Dornen
    p.dazu('schwarz', G.diff3(G.slab(G.diff2(sil, loch2), 0, RT), G.slab(stand, 0, 2.4)), [0, RT]);
    const kranz = G.diff2(sil, G.offset2(sil, -5, 'Miter')), hoch = 9;
    p.dazu('rotbasic', G.slab(kranz, RT, RT + hoch), [RT, RT + hoch]);
    const D = [];
    const reihe = (a, b, k) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], N = [-d[1], d[0]]; for (let i = 0; i < k; i++) { const t = (i + 0.5) / k, m = Math.abs(t - 0.5) * 2, hz = 13 - 5 * m, br = (L / k) * 0.86, n = Math.round(hz / 0.2), S = []; const c = [a[0] + d[0] * L * t + N[0] * 2.5, a[1] + d[1] * L * t + N[1] * 2.5]; for (let j = 0; j < n; j++) { const q = 1 - j / n, w = Math.max(1.2, br * q), ti = Math.max(1.2, 4.4 * Math.pow(q, 0.6)), v = (u, z) => [c[0] + d[0] * u + N[0] * z, c[1] + d[1] * u + N[1] * z]; S.push([RT + hoch + j * 0.2, RT + hoch + (j + 1) * 0.2, G.poly2([[v(-w / 2, 0), v(-w * 0.3, -ti / 2), v(w * 0.3, -ti / 2), v(w / 2, 0), v(w * 0.3, ti / 2), v(-w * 0.3, ti / 2)]], 'NonZero')]); } D.push(G.stack3(S)); } };
    reihe([-41, -7], [41, -7], 6); reihe([41, 67], [-41, 67], 6); reihe([41, -4], [41, 64], 5); reihe([-41, 64], [-41, -4], 5);
    p.dazu('beige', G.union3(D), [RT + hoch, RT + hoch + 13]);
    return p;
  },
};
