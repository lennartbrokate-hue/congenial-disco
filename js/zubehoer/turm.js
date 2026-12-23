// turm.js – Würfeltürme als Steckbausatz: vier farbige Wände, drei Rampen, Krone und Vorhof. Ohne Kleber, ohne Stützen.
//
// Lage: X nach rechts, Y nach hinten (der Turm schaut nach −Y), Z nach oben; Z = 0 ist die Oberseite des Hofbodens.
// Innenmaß 60 × 60 mm. Die Rampen stecken in Nuten der Seitenwände, Vorder- und Rückwand halten die Seitenwände,
// Hof und Krone halten alle vier Wände. So sitzt jedes Teil formschlüssig.
import * as G from '../lib/geo.js';
import { T, E, SPIEL, STEHT, Teil, platte, male, vonHinten, rechteck, vieleck, flaecheVon, vers, drehX, drehZ, rng } from './bau.js';
import { stempel, mauerkranz, bodenfarbe, schlitz, SCHLITZ_TIEF } from './koerper3d.js';
import * as THEMEN from './turmthemen.js';

export const M = { iw: 60, id: 60, h: 160, fb: 74, tor: 27, nut: 1.6, boden: 4, zapfen: 3, kronenzapfen: 2.2 };
const RAMPE = 2.4, NUTLUFT = 0.25;
/** Rampen: obere Kante [y, z] → untere Kante [y, z] der Lauffläche. */
// Oben endet jede Rampe so weit vor der Wand, dass ihre untere Kante noch 0,3 mm Luft hat.
// Die oberen beiden lassen 36 mm zur Gegenwand und fast 40 mm zur nächsten Rampe frei, sonst verkeilen sich mehrere Würfel (Wurftest).
export const RAMPEN = [{ von: [58, 152], bis: [36, 130] }, { von: [2, 108], bis: [24, 86] }, { von: [58.1, 58.5], bis: [-8.4, 0.8] }];

/** Leitkeile auf der untersten Rampe: b breit an der Wand, l lang, h hoch (bis 12,4 mm über dem Druckbett, dort ist der Hof einfarbig). */
const KEIL = { b: 3.6, l: 24, h: 10 };
const zapfen = (paare, y, h) => paare.map(([a, b]) => (h < 0 ? vieleck([a, y + 0.6], [a, y + h + 0.6], [a + 0.6, y + h], [b - 0.6, y + h], [b, y + h + 0.6], [b, y + 0.6]) : vieleck([a, y - 0.6], [b, y - 0.6], [b, y + h - 0.6], [b - 0.6, y + h], [a + 0.6, y + h], [a, y + h - 0.6])));
const ZU = { vorn: [[-35.6, -28.2], [28.2, 35.6]], wand: [[-25, -11], [11, 25]], seite: [[-20, -8], [8, 20]] };

/** Rampe als liegende, glatte Platte: Lauffläche oben. Die unterste läuft als Zunge durchs Tor bis auf den Hofboden. */
function rampe(i, keil) {
  const { von, bis } = RAMPEN[i], L = Math.hypot(von[0] - bis[0], von[1] - bis[1]), B = M.iw + 2 * (M.nut - 0.25), p = new Teil(`Rampe ${i + 1}`);
  // Bewusst glatt: Querrippen würden liegende W6 auf 41–45° festhalten (Kippwinkel an einer 0,8-mm-Rippe: 48°).
  const a = (Math.atan2(von[1] - bis[1], Math.abs(von[0] - bis[0])) * 180) / Math.PI, vorwaerts = von[0] > bis[0];
  if (i < 2) p.dazu('schwarz', G.slab(rechteck(-B / 2, 0, B / 2, L), 0, RAMPE), [0, RAMPE]);
  else {
    const { b, l, h } = KEIL, si = Math.sin((a * Math.PI) / 180), co = Math.cos((a * Math.PI) / 180), rand = M.iw / 2 - 0.3, S = [], K = [], n = Math.round(RAMPE / 0.2);
    const yWand = (0.45 - bis[0]) / co; // ab hier hinter der Vorderwand: volle Breite
    // Platte: vorn schmal, Unterkante waagerecht abgeschrägt, damit sie flach auf dem Hof ausläuft
    for (let k = 0; k < n; k++) { const y0 = Math.max(0, ((RAMPE - k * 0.2) * co - bis[1] + 0.25) / si); S.push([k * 0.2, (k + 1) * 0.2, G.union2([rechteck(-M.tor + 0.5, y0, M.tor - 0.5, yWand + 1), rechteck(-B / 2, yWand, B / 2, L)])]); }
    p.dazu('schwarz', G.stack3(S), [0, RAMPE]);
    // Leitkeile: führen die Würfel an den Torpfeilern vorbei; vorn folgen sie der senkrechten Wand, daher nach oben kürzer
    for (let k = 0; k < Math.round(h / 0.2); k++) {
      const y0 = Math.max(yWand, ((k + 1) * 0.2 * si - bis[0] + 0.35) / co), x = (y) => M.iw / 2 - b * (1 - (y - yWand) / l), y1 = yWand + l * (1 - 0.3 / b);
      K.push([RAMPE + k * 0.2, RAMPE + (k + 1) * 0.2, G.union2([-1, 1].map((s) => vieleck([s * x(y0), y0], [s * rand, y0], [s * rand, y1])))]);
    }
    const grenze = Math.round((M.boden - RAMPE) / 0.2);
    p.dazu('schwarz', G.stack3(K.slice(0, grenze)), [RAMPE, M.boden]); p.dazu(keil, G.stack3(K.slice(grenze)), [M.boden, RAMPE + h]);
  }
  p.bei(vers(0, 0, -RAMPE), ...(vorwaerts ? [] : [drehZ(180)]), drehX(vorwaerts ? a : -a), vers(0, bis[0], bis[1]));
  p.info.stufe = i;
  return p;
}
/** Nut für eine Rampe in der Seitenwand, u = Zeichnungs-X (rechte Wand: y = 30 + u). */
function rampennut(i, rechts) {
  const { von, bis } = RAMPEN[i], d = Math.hypot(von[0] - bis[0], von[1] - bis[1]), t = [(von[0] - bis[0]) / d, (von[1] - bis[1]) / d], n = [t[1] > 0 && t[0] > 0 ? t[1] : -t[1], t[0] > 0 ? -t[0] : t[0]], l = NUTLUFT;
  // n zeigt von der Lauffläche nach unten
  const unten = n[1] < 0 ? n : [-n[0], -n[1]];
  const P = (s, q) => { const y = bis[0] + t[0] * s + unten[0] * q, z = bis[1] + t[1] * s + unten[1] * q; return [(y - 30) * (rechts ? 1 : -1), z]; };
  return G.poly2([[P(-l, -l), P(d + l, -l), P(d + l, RAMPE + l), P(-l, RAMPE + l)]]);
}

/** Kompletter Turm. thema: siehe turmthemen.js. */
export function baueTurm(id, o = {}) {
  const th = THEMEN[id], zuf = rng(o.saat || th.saat || 5), teile = [], w = th.kontur || 1.5;
  const nut = (x) => rechteck(x - T / 2 - SPIEL, -1, x + T / 2 + SPIEL, M.h + 1);
  const vnuten = [{ f: G.union2([nut(-31.5), nut(31.5)]), z0: T - M.nut, z1: T }];
  // Vorderwand
  const V = th.vorn(zuf, o), koerperV = G.union2([rechteck(-M.fb / 2, 0, M.fb / 2, M.h), ...(V.umriss || [])]);
  const silV = G.diff2(G.union2([koerperV, ...zapfen(ZU.vorn, 0, -M.zapfen), ...zapfen(ZU.wand, M.h, M.kronenzapfen)]), flaecheVon(V.tor));
  const malV = G.diff2(koerperV, flaecheVon(V.tor));
  const vorn = platte('Vorderwand', { sil: silV, vorn: male(V.teile, malV, w), taschen: vnuten });
  vorn.bei(STEHT, vers(0, -T, 0)); teile.push(vorn);
  // Rückwand
  const R = th.hinten(zuf), koerperR = rechteck(-M.fb / 2, 0, M.fb / 2, M.h), silR = G.union2([koerperR, ...zapfen(ZU.wand, 0, -M.zapfen), ...zapfen(ZU.wand, M.h, M.kronenzapfen)]);
  const hinten = platte('Rückwand', { sil: silR, vorn: male(R.teile, koerperR, w), taschen: vnuten });
  hinten.bei(STEHT, drehZ(180), vers(0, M.id + T, 0)); teile.push(hinten);
  // Seitenwände
  const sb = M.id / 2 + M.nut - 0.2, koerperS = rechteck(-sb, 0, sb, M.h), silS = G.union2([koerperS, ...zapfen(ZU.seite, 0, -M.zapfen), ...zapfen(ZU.seite, M.h, M.kronenzapfen)]);
  for (const rechts of [false, true]) {
    const S = th.seite(zuf, rechts);
    const p = platte(rechts ? 'Seitenwand rechts' : 'Seitenwand links', { sil: silS, vorn: male(S.teile, G.inter2(koerperS, rechteck(-29.6, 0, 29.6, M.h)), w), taschen: RAMPEN.map((_, i) => ({ f: rampennut(i, rechts), z0: T - M.nut, z1: T })) });
    p.bei(STEHT, drehZ(rechts ? 90 : -90), vers(rechts ? M.iw / 2 + T : -M.iw / 2 - T, M.id / 2, 0)); teile.push(p);
  }
  RAMPEN.forEach((_, i) => teile.push(rampe(i, th.keil || 'schwarz')));
  // Schlitze für die Zapfen: [x-Mitte, y-Mitte, Länge, quer]
  const loecher = (vornPaare, seiten, wand) => [
    ...vornPaare.map(([a, b]) => [(a + b) / 2, -T / 2, b - a, 0]), ...wand.map(([a, b]) => [(a + b) / 2, M.id + T / 2, b - a, 0]),
    ...[-1, 1].flatMap((s) => seiten.map(([a, b]) => [s * (M.iw / 2 + T / 2), M.id / 2 + (a + b) / 2, b - a, 1])),
  ];
  teile.push(th.hof({ loecher: loecher(ZU.vorn, ZU.seite, ZU.wand), M, zuf, schlitz, SCHLITZ_TIEF }));
  const krone = th.krone({ loecher: loecher(ZU.wand, ZU.seite, ZU.wand), M, zuf });
  krone.bei(vers(0, 0, M.h)); teile.push(krone);
  return { id: `turm_${id}`, titel: th.titel, gruppe: 'wuerfeltuerme', teile, M, hinweise: V.hinweise || [] };
}
