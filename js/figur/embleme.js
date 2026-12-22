// embleme.js – Zeichen für Schild, Banner, Brust und Umhang. Eigene, allgemeine Formen (keine Marken,
// keine Wappen bekannter Spiele). Jede Form liegt um (0,0) und ist etwa 20 Einheiten hoch. Bei 32 mm ist 1,0 mm
// = 2,9 Einheiten: Striche und Lücken sind mindestens 3,2 breit, einzelne Teile und Löcher (Augen, Zehen)
// mindestens 29 Einheiten² groß – sonst fallen sie auf dem kleinsten Feld (Rock, Schild) unter die Mindestmaße.
// Bewusst ohne Kreuz: Rot auf Weiß ist als Rotes Kreuz geschützt, Weiß auf Rot ähnelt dem Schweizer Wappen
// (§ 125 OWiG), und im Ring auf dem Rundschild sähe es aus wie ein verbotenes Keltenkreuz (§ 86a StGB).
import { zus, loch, eck, rund, ell, kasten, stern, band, lage } from './formen.js';

const strahlen = (n, r0, r1, b) => zus(...Array.from({ length: n }, (_, i) => lage(eck([-b, r0], [b, r0], [0, r1]), 0, 0, (i * 360) / n)));
const beide = (f) => zus(f, lage(f, 0, 0, 0, -1, 1));

export const EMBLEME = {
  kein: { label: 'Ohne', f: null },
  stern: { label: 'Stern', f: stern(0, -0.8, 12, 5.6, 5) },
  turm: { label: 'Turm', f: loch(eck([-8, -10.4], [8, -10.4], [8, -7], [5.8, -5.2], [5.8, 1.6], [8, 4], [8, 10.4], [4.8, 10.4], [4.8, 6.4], [1.6, 6.4], [1.6, 10.4], [-1.6, 10.4], [-1.6, 6.4], [-4.8, 6.4], [-4.8, 10.4], [-8, 10.4], [-8, 4], [-5.8, 1.6], [-5.8, -5.2], [-8, -7]), eck([-1.9, -10.8], [1.9, -10.8], [1.9, -4], [0, -1.8], [-1.9, -4])) },
  sonne: { label: 'Sonne', f: zus(ell(0, 0, 6), strahlen(8, 4.6, 12.4, 3.4)) },
  mond: { label: 'Mond', f: rund([5.6, 9.8, 1], [-3.6, 9.8], [-9.8, 0], [-3.6, -9.8], [5.6, -9.8, 1], [0.2, -5.4], [-1.8, 0], [0.2, 5.4]) },
  blitz: { label: 'Blitz', f: eck([7, 11.6], [-3.4, 11.6], [-9.4, -1.6], [-2.6, -1.6], [-6, -11.6], [9.4, 4.4], [2.6, 4.4]) },
  flamme: { label: 'Flamme', f: eck([0.8, 12], [4.4, 5.6], [8.4, 0.4], [7.2, -6.6], [2.6, -10.8], [-2.8, -10.8], [-7.4, -6.6], [-8.2, 0], [-6, 5.4], [-3.4, 1.4]) },
  baum: { label: 'Baum', f: eck([0, 12], [7, 1.6], [3, 1.6], [10, -7.4], [2.3, -7.4], [2.3, -11.6], [-2.3, -11.6], [-2.3, -7.4], [-10, -7.4], [-3, 1.6], [-7, 1.6]) },
  totenkopf: { label: 'Schädel', min: 0.9, f: loch(eck([-6.4, 9], [6.4, 9], [9.8, 5.8], [9.8, -2], [6.8, -5], [6, -9.2], [-6, -9.2], [-6.8, -5], [-9.8, -2], [-9.8, 5.8]), eck([-6.5, 5.6], [-1.6, 4.2], [-1.6, -2], [-6.5, -2]), eck([6.5, 5.6], [1.6, 4.2], [1.6, -2], [6.5, -2]), eck([-1.6, -9.6], [1.6, -9.6], [1.6, -5.4], [-1.6, -5.4])) },
  axt: { label: 'Axt', f: zus(kasten(-2, -11.4, 2, 11.4), beide(eck([1.6, 8.4], [5.4, 8.6], [10.6, 11.6], [12, 4.6], [10.4, -2.6], [5.4, 0.8], [1.6, 1]))) },
  krone: { label: 'Krone', f: eck([-9.4, -8], [9.4, -8], [11.4, 6.6], [5.2, 0.4], [0, 10], [-5.2, 0.4], [-11.4, 6.6]) },
  auge: { label: 'Auge', f: loch(eck([-12, 0], [-5.6, 6.4], [0, 8], [5.6, 6.4], [12, 0], [5.6, -6.4], [0, -8], [-5.6, -6.4]), eck([-2.4, 3.6], [2.4, 3.6], [3.8, 0], [2.4, -3.6], [-2.4, -3.6], [-3.8, 0])) },
  pfote: { label: 'Pfote', min: 0.9, f: zus(eck([0, -1.1], [2.4, -2.4], [4.4, -5.6], [4.8, -10.2], [-4.8, -10.2], [-4.4, -5.6], [-2.4, -2.4]), eck([-2.45, 3], [-1.6, 2.2], [1.6, 2.2], [2.45, 3], [2.45, 8.8], [0, 10.4], [-2.45, 8.8]), beide(eck([5.75, -0.9], [6.7, -2.2], [9.6, -2], [10.6, -0.4], [10.4, 4.6], [8, 5.8], [5.75, 4.6]))) },
  wellen: { label: 'Wellen', f: zus(...[5, -5].map((y) => band([[-11.4, y - 2], [-5.7, y + 2], [0, y - 2], [5.7, y + 2], [11.4, y - 2]], 5))) },
  herz: { label: 'Herz', f: eck([0, 5], [4, 10], [8.6, 9.6], [11, 5.4], [9, -1], [0, -11], [-9, -1], [-11, 5.4], [-8.6, 9.6], [-4, 10]) },
};

/** Emblem um (x, y), so groß wie es in ein Feld der halben Breite hw und halben Höhe hh passt; ohne hh in einen Kreis. null, wenn keins gewählt ist. */
export function emblem(id, x, y, hw, hh = 0) {
  const e = EMBLEME[id];
  if (!e || !e.f) return null;
  const p = e.f.a.flat(), q = hh ? Math.min(hw / Math.max(...p.map((a) => Math.abs(a[0]))), hh / Math.max(...p.map((a) => Math.abs(a[1])))) : hw / Math.max(...p.map((a) => Math.hypot(a[0], a[1])));
  return lage(e.f, x, y, 0, hh ? Math.max(q, e.min || 0) : q); // min: darunter gingen Augen oder Zehen verloren
}
