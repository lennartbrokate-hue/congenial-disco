// embleme.js – Zeichen für Schild, Banner, Brust und Umhang. Eigene, allgemeine Formen (keine Marken,
// keine Wappen bekannter Spiele). Jede Form liegt um (0,0) und ist etwa 20 Einheiten hoch und breit.
// Bewusst ohne Kreuz: Rot auf Weiß ist als Rotes Kreuz geschützt, Weiß auf Rot ähnelt dem Schweizer Wappen
// (§ 125 OWiG), und im Ring auf dem Rundschild sähe es aus wie ein verbotenes Keltenkreuz (§ 86a StGB).
import { zus, loch, eck, rund, ell, kasten, stern, band, sym, lage } from './formen.js';

const strahlen = (n, r0, r1, b) => zus(...Array.from({ length: n }, (_, i) => lage(eck([-b, r0], [b, r0], [0, r1]), 0, 0, (i * 360) / n)));

export const EMBLEME = {
  kein: { label: 'Ohne', f: null },
  stern: { label: 'Stern', f: stern(0, -0.6, 11.4, 5.2, 5) },
  turm: { label: 'Turm', f: loch(eck([-8.4, -10.6], [8.4, -10.6], [8.4, -7.4], [6, -5.6], [6, 2], [9, 4.6], [9, 10.6], [5, 10.6], [5, 7.6], [2, 7.6], [2, 10.6], [-2, 10.6], [-2, 7.6], [-5, 7.6], [-5, 10.6], [-9, 10.6], [-9, 4.6], [-6, 2], [-6, -5.6], [-8.4, -7.4]), rund([-2.2, -7.4, 1], [2.2, -7.4, 1], [2.2, -2.6], [0, -0.6], [-2.2, -2.6])) },
  sonne: { label: 'Sonne', f: zus(ell(0, 0, 5.8), strahlen(8, 5, 11.5, 2.5)) },
  mond: { label: 'Mond', f: rund([4.5, 9.5, 1], [-4, 9], [-9.5, 0], [-4, -9], [4.5, -9.5, 1], [-0.6, -5], [-2.4, 0], [-0.6, 5]) },
  blitz: { label: 'Blitz', f: eck([4.2, 11], [-7.5, -1.6], [-1, -1.6], [-4.4, -11], [7.8, 2.6], [1.2, 2.6]) },
  flamme: { label: 'Flamme', f: rund([0.5, 11.5, 1], [3.5, 4.5], [7.5, 0], [6.2, -7.5], [0, -10.5], [-6.5, -7.5], [-7.4, -0.5], [-5.4, 4.6, 1], [-3, -0.5], [-1.2, 4.5]) },
  baum: { label: 'Baum', f: zus(eck([0, 11.5], [6.2, 3.5], [-6.2, 3.5]), eck([0, 7.4], [8.2, -2.4], [-8.2, -2.4]), eck([0, 2.4], [9.8, -7.4], [-9.8, -7.4]), kasten(-2.2, -11.5, 2.2, -7)) },
  totenkopf: { label: 'Schädel', f: loch(zus(ell(0, 2.2, 9.5, 8.5), kasten(-5.6, -10.4, 5.6, -3, 1.6)), ell(-3.9, 1.2, 2.8, 3.3), ell(3.9, 1.2, 2.8, 3.3), eck([0, -2.2], [-1.6, -5], [1.6, -5])) },
  axt: { label: 'Axt', f: zus(kasten(-1.8, -11, 1.8, 11), rund([1, 8.5, 1], [6, 9.5], [10.5, 11, 1], [11.2, 4.5], [10, -2, 1], [6, 0.5], [1, 1, 1]), rund([-1, 8.5, 1], [-6, 9.5], [-10.5, 11, 1], [-11.2, 4.5], [-10, -2, 1], [-6, 0.5], [-1, 1, 1])) },
  krone: { label: 'Krone', f: eck([-9.5, -7], [9.5, -7], [11, 6.2], [5.2, 0.2], [0, 9.5], [-5.2, 0.2], [-11, 6.2]) },
  auge: { label: 'Auge', f: loch(rund([-11.5, 0, 1], [-5.5, 5.8], [0, 7.4], [5.5, 5.8], [11.5, 0, 1], [5.5, -5.8], [0, -7.4], [-5.5, -5.8]), ell(0, 0, 4.2)) },
  pfote: { label: 'Pfote', f: zus(sym([0, 0.8], [5, -1.5], [7.4, -6.5], [3.6, -10], [0, -8.4]), ell(-8.4, 1.4, 2.6, 3.7, 18), ell(-3.3, 6.8, 2.7, 3.9, 6), ell(3.3, 6.8, 2.7, 3.9, -6), ell(8.4, 1.4, 2.6, 3.7, -18)) },
  wellen: { label: 'Wellen', f: zus(...[6.4, 0, -6.4].map((y) => band([[-10.5, y - 1.2], [-5.2, y + 1.6], [0, y - 1.2], [5.2, y + 1.6], [10.5, y - 1.2]], 3.4))) },
  herz: { label: 'Herz', f: rund([0, 5.4, 1], [5, 9.6], [10, 5.4], [7.4, -1.6], [0, -10.4, 1], [-7.4, -1.6], [-10, 5.4], [-5, 9.6]) },
};

/** Emblem in Größe r (halbe Höhe) an Stelle (x, y); null, wenn keins gewählt ist. */
export function emblem(id, x, y, r, dreh = 0) {
  const e = EMBLEME[id];
  return e && e.f ? lage(e.f, x, y, dreh, r / 11) : null;
}
