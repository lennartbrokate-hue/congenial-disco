// maler.js – zeichnet Figuren und Ausschnitte direkt auf ein Canvas: für die Kacheln der Auswahl und die
// Vorlagen. Schnell und ohne Geometriekern; die gedruckten Flächen rechnet umriss.js genau.
import { farbeVon } from './params.js';

const wege = new WeakMap();
function weg(f) {
  let p = wege.get(f);
  if (p) return p;
  p = new Path2D();
  for (const c of [...f.a, ...f.s]) { c.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); }
  wege.set(f, p);
  return p;
}
/** Anzeigefarbe: reines Schwarz und Weiß leicht gebrochen, damit Kanten in 3D und auf Weiß sichtbar bleiben. */
export const anzeige = (hex) => (hex.toUpperCase() === '#000000' ? '#1d1e20' : hex.toUpperCase() === '#FFFFFF' ? '#fbfbf9' : hex);

/**
 * Teile zeichnen. farben: { fil, rollen }, feld: Ausschnitt [x0, y0, x1, y1] in Zeichen-Einheiten,
 * hinten: Rückansicht. Der Ausschnitt wird mittig eingepasst.
 */
export function male(cv, teile, farben, feld, hinten = false, opt = {}) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = opt.w || cv.clientWidth || 72, H = opt.h || cv.clientHeight || 72;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const c = cv.getContext('2d'), [x0, y0, x1, y1] = feld, s = Math.min(cv.width / (x1 - x0), cv.height / (y1 - y0));
  c.clearRect(0, 0, cv.width, cv.height);
  c.setTransform((hinten ? -1 : 1) * s, 0, 0, -s, cv.width / 2 - ((hinten ? -1 : 1) * s * (x0 + x1)) / 2, cv.height / 2 + (s * (y0 + y1)) / 2);
  c.lineJoin = 'round';
  const F = (r) => anzeige(farbeVon(farben.fil[(farben.rollen[r] || farben.rollen.linie) - 1]).color), linie = F('linie');
  const liste = teile.map((t, i) => ({ t, i, z: (hinten ? t.zb ?? t.z : t.z) || 0 })).filter(({ t }) => !t.nur || (t.nur === 'h') === hinten).sort((a, b) => a.z - b.z || a.i - b.i);
  const w = 1.9;
  for (const { t } of liste) {
    const p = weg(t.f), r = hinten ? t.rb ?? t.r : t.r, l = (t.l ?? 1) * w, dunkel = F(r) === linie;
    if (l > 0) { c.strokeStyle = linie; c.lineWidth = l * 1.7; c.stroke(p); }
    c.fillStyle = F(r); c.fill(p);
    const ds = [...(t.b || []), ...((hinten ? t.h : t.v) || [])];
    if (!ds.length) continue;
    c.save(); c.clip(p);
    for (const d of ds) {
      const q = weg(d.f);
      if (d.l) { c.strokeStyle = linie; c.lineWidth = d.l * w * 1.5; c.stroke(q); }
      c.fillStyle = dunkel && d.r === 'linie' && d.min ? F('hell') : F(d.r); c.fill(q);
    }
    c.restore();
  }
}

/** Kleine Draufsicht einer Base als Kachelbild: Bodenmuster schematisch. */
export function maleBoden(cv, art, farben, feldW = 64) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = cv.height = Math.round(feldW * dpr);
  const c = cv.getContext('2d'), F = (r) => anzeige(farbeVon(farben.fil[farben.rollen[r] - 1]).color);
  c.setTransform(cv.width / 40, 0, 0, cv.width / 40, cv.width / 2, cv.width / 2);
  const kreis = (r, f) => { c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = f; c.fill(); };
  kreis(19, F('rand')); kreis(17, F('sockel')); kreis(16, art === 'lava' ? F('sockel') : F('boden'));
  c.save(); c.beginPath(); c.arc(0, 0, 16, 0, 7); c.clip();
  c.strokeStyle = art === 'lava' ? F('boden') : F('sockel'); c.lineWidth = art === 'lava' ? 2 : 1.3; c.lineCap = 'round'; c.lineJoin = 'round';
  const L = (...pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
  if (art === 'stein' || art === 'lava') { L([-17, -6], [-8, -8], [-3, -3], [5, -5], [17, -9]); L([-8, -8], [-6, -17]); L([5, -5], [4, -17]); L([-3, -3], [-6, 5], [-17, 6]); L([-6, 5], [-3, 17]); L([5, -5], [8, 4], [-3, -3]); L([8, 4], [17, 3]); L([8, 4], [6, 17]); }
  if (art === 'holz') { for (const y of [-10, -3.4, 3.4, 10]) L([-17, y], [17, y]); L([-4, -10], [-4, -3.4]); L([7, -3.4], [7, 3.4]); L([-8, 3.4], [-8, 10]); L([3, 10], [3, 17]); L([2, -17], [2, -10]); }
  if (art === 'wasser') for (const [x, y] of [[-10, -9], [4, -10], [-3, -2], [10, -1], [-11, 5], [2, 7], [9, 12], [-5, 13]]) { c.beginPath(); c.moveTo(x - 4.4, y + 1); c.quadraticCurveTo(x, y - 3.4, x + 4.4, y + 1); c.stroke(); }
  if (art === 'wiese') for (const [x, y] of [[-9, -7], [2, -10], [10, -3], [-3, 0], [-11, 5], [5, 7], [-3, 12]]) { L([x - 2.6, y - 2.4], [x - 0.8, y + 1.6]); L([x, y - 3.4], [x, y + 1.6]); L([x + 2.6, y - 2.4], [x + 0.8, y + 1.6]); }
  if (art === 'erde') { L([-11, -5], [-6, -7], [-3, -3], [2, -4]); L([-3, -3], [-4, 1]); L([6, -10], [9, -6], [13, -6]); L([-10, 7], [-5, 5], [-2, 9]); L([4, 3], [8, 5], [7, 10], [11, 12]); }
  c.restore();
}
