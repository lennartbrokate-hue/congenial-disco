// Prüfen: Ist irgendetwas schmaler als 0,8 mm? Farbflächen, schwarze Stege zwischen Farben, Umriss; dazu kleinste Insel.
import { K32 } from './zeig.mjs';
const J = new URL('../../js/', import.meta.url).href;
const G = await import(J + 'lib/geo.js'), { STILE, FIGUREN, probeZeichnung } = await import(J + 'stil/stile.js');
const inseln = (cs) => cs.toPolygons().map((p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; }).filter((a) => a > 0);
for (const figur of Object.keys(FIGUREN)) for (const stil of ['kontur', 'holz', 'zinn']) {
  const Z = probeZeichnung({ figur, stil }, +(process.argv[2] || 0) || K32), alle = G.union2([...Z.vorn.values()]);
  let duenn = 0, klein = Infinity, n = 0; for (const c of Z.vorn.values()) { duenn += c.area() - G.opened(c, 0.76, 16).area(); const I = inseln(c); n += I.length; klein = Math.min(klein, ...I); }
  const steg = G.closed(alle, 0.76, 16).area() - alle.area(), um = Z.sil.area() - G.opened(Z.sil, 1.4, 16).area(), b = G.bounds2(Z.sil);
  console.log(`${figur.padEnd(9)} ${stil.padEnd(7)} ${(b[2] - b[0]).toFixed(1)} × ${b[3].toFixed(1)} mm, ${n} Farbinseln, kleinste ${klein.toFixed(2)} mm² · unter 0,76 mm: Farbe ${duenn.toFixed(3)} mm², schwarze Stege ${steg.toFixed(3)} mm² · Umriss unter 1,4 mm: ${um.toFixed(3)} mm² · Farbanteil ${Math.round(100 * alle.area() / Z.sil.area())} %`);
  G.freeAll();
}
