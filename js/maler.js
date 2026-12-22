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
  c.lineJoin = 'miter'; c.miterLimit = 2;
  const slot = (r) => farben.rollen[r] || farben.rollen.linie, F = (r) => anzeige(farbeVon(farben.fil[slot(r) - 1]).color), linie = F('linie');
  const liste = teile.map((t, i) => ({ t, i, z: (hinten ? t.zb ?? t.z : t.z) || 0 })).filter(({ t }) => !t.nur || (t.nur === 'h') === hinten).sort((a, b) => a.z - b.z || a.i - b.i);
  const w = 3; // Kontur in Einheiten, wie im Druck bei 32 mm
  for (const { t } of liste) {
    const p = weg(t.f), r = (hinten ? t.rb : null) ?? t.r, l = (t.l ?? 1) * w, dunkel = slot(r) === farben.rollen.linie;
    c.fillStyle = F(r); c.fill(p);
    const glanz = dunkel ? (t.g || []).map((d) => ({ ...d, r: d.r || (slot('metall') === farben.rollen.linie ? 'hell' : 'metall') })) : [];
    const ds = [...(t.b || []), ...((hinten ? t.h : t.v) || []), ...glanz];
    if (ds.length) {
      c.save(); c.clip(p);
      for (const d of ds) {
        const q = weg(d.f);
        c.fillStyle = F(d.r === 'zeichen' ? (slot('hell') !== slot(r) ? 'hell' : 'linie') : d.r); c.fill(q);
        if (d.l) { c.strokeStyle = linie; c.lineWidth = d.l * w; c.stroke(q); }
      }
      c.restore();
    }
    if (l > 0) { c.strokeStyle = linie; c.lineWidth = l; c.stroke(p); }
  }
}

/** Kleine Draufsicht einer Base als Kachelbild: Bodenmuster schematisch, farbiger Rand nur, wenn er gewählt ist. */
export function maleBoden(cv, art, farben, rand = false, feldW = 64) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = cv.height = Math.round(feldW * dpr);
  const c = cv.getContext('2d'), F = (r) => anzeige(farbeVon(farben.fil[farben.rollen[r] - 1]).color), R = rand ? 15.2 : 17.2, lava = art === 'lava';
  c.setTransform(cv.width / 40, 0, 0, cv.width / 40, cv.width / 2, cv.width / 2);
  const kreis = (r, f) => { c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = f; c.fill(); };
  if (rand) kreis(19, F('rand'));
  kreis(rand ? 16.8 : 19, F('sockel')); kreis(R, F(lava ? 'sockel' : 'boden'));
  c.save(); c.beginPath(); c.arc(0, 0, R, 0, 7); c.clip();
  c.strokeStyle = F(lava ? 'boden' : 'sockel'); c.lineWidth = lava ? 2.3 : 1.7; c.lineCap = 'round'; c.lineJoin = 'round';
  const L = (...pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
  if (art === 'stein' || lava) { L([-18, -6], [-8, -8], [-3, -3], [5, -5], [18, -9]); L([-8, -8], [-6, -18]); L([5, -5], [4, -18]); L([-3, -3], [-6, 5], [-18, 6]); L([-6, 5], [-3, 18]); L([5, -5], [8, 4], [-3, -3]); L([8, 4], [18, 3]); L([8, 4], [7, 18]); }
  if (art === 'holz') { for (const y of [-6.6, 0, 6.6]) L([-18, y], [18, y]); L([-5, -6.6], [-5, 0]); L([6, 0], [6, 6.6]); L([-3, 6.6], [-3, 18]); L([4, -18], [4, -6.6]); }
  if (art === 'wasser') for (const [x, y] of [[-8, -10], [6, -8], [-10, 0], [3, 1], [12, 5], [-4, 9], [7, 12]]) { c.beginPath(); c.moveTo(x - 4.6, y + 1.2); c.quadraticCurveTo(x, y - 3.8, x + 4.6, y + 1.2); c.stroke(); }
  if (art === 'wiese') for (const [x, y] of [[-8, -8], [4, -10], [11, -2], [-1, 0], [-10, 5], [6, 8], [-3, 12]]) { L([x - 2.2, y - 2.4], [x - 0.5, y + 2]); L([x + 2.4, y - 3], [x + 0.6, y + 2]); }
  if (art === 'erde') { L([-12, -5], [-7, -8], [-3, -4], [2, -5]); L([6, -11], [9, -6], [14, -6]); L([-11, 6], [-5, 4], [-1, 9]); L([4, 3], [9, 5], [8, 11]); }
  c.restore();
}
