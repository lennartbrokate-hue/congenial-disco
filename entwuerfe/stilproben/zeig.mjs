// Übersicht zeichnen: node … zeig.mjs ziel.png [stile] [px je mm]
import fs from 'node:fs';
const { Resvg } = await import((process.env.NODE_MODULES || new URL('../../node_modules', import.meta.url).pathname) + '/@resvg/resvg-js/index.js');
const J = new URL('../../js/', import.meta.url).href;
const { ManifoldModule } = await import(J + 'vendor.js');
const G = await import(J + 'lib/geo.js'); await G.initGeo(ManifoldModule, null);
const { STILE, FIGUREN, farbenVon, probeZeichnung } = await import(J + 'stil/stile.js');
const { farbeVon } = await import(J + 'params.js');
export const K32 = 32 * 1.09 / 100;
const pfad = (cs, s, ox, oy) => cs.toPolygons().map((c) => 'M' + c.map(([x, y]) => `${(ox + x * s).toFixed(2)} ${(oy - y * s).toFixed(2)}`).join('L') + 'Z').join('');
export const farbe = (id) => (farbeVon(id).color === '#000000' ? '#161616' : farbeVon(id).color);
export function eine(fi, st, px, cx, by) {
  const Z = probeZeichnung({ figur: fi, stil: st }, K32), fa = farbenVon(fi, st); cx -= Z.mitte * K32 * px;
  let s = `<path d="${pfad(Z.sil, px, cx, by)}" fill="${farbe(fa.fil[0])}" fill-rule="evenodd"/>`;
  for (const [slot, cs] of Z.vorn) s += `<path d="${pfad(cs, px, cx, by)}" fill="${farbe(fa.fil[slot - 1])}" fill-rule="evenodd"/>`;
  G.freeAll(); return s;
}
export function bild(ziel, stile, px = 20, figs = ['ritterin', 'ork'], W = 43, H = 47) {
  let s = ''; const w = figs.length * W * px, h = stile.length * H * px;
  stile.forEach((st, r) => figs.forEach((fi, c) => {
    s += eine(fi, st, px, (c + 0.5) * W * px, (r + 1) * H * px - 4 * px);
    if (c === 0) s += `<text x="${px}" y="${r * H * px + 3 * px}" font-size="${2 * px}" font-family="sans-serif" fill="#345">${STILE[st].name}</text>`;
  }));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#dfe4e8"/>${s}</svg>`;
  fs.writeFileSync(ziel, new Resvg(svg, { font: { loadSystemFonts: true } }).render().asPng()); console.log(ziel, w, h);
}
if (process.argv[1].endsWith('zeig.mjs')) bild(process.argv[2], (process.argv[3] || 'kontur').split(','), +(process.argv[4] || 20));
