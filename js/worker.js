// worker.js – rechnet im Hintergrund, damit die Oberfläche flüssig bleibt.
// Nachrichten: build (Vorschau und Richtwerte), export3mf, exportStl, report; dieselben mit „z“ davor fürs Zubehör.
import { ManifoldModule, FONT_URLS } from './vendor.js';
import { initGeo, freeAll } from './lib/geo.js';
import { registerFont } from './lib/text.js';
import { buildModel, stellen, zeichnung } from './model.js';
import { makeProjectFile, makeStlZip, reportText, richtwerte, pruefen, zusammenbau, dateiname } from './export.js';
import { normalize } from './params.js';
import { ZUBEHOER, zbWerte } from './zubehoer/katalog.js';
import { baueForm, formSchluessel, legeAuf, aufstellung, masse, zbRichtwerte, zbHinweise, zbDatei, zbProjektdatei, zbStl, zbBericht, untenVon } from './zubehoer/bauen.js';

let res = null, rw = null, probleme = [], bereit = null, zb = null; // zb: zuletzt gerechnetes Zubehör
const merker = new Map(), formen = new Map(); // fertige Geometrie von Figuren und Zubehör
const post = (msg, transfer) => self.postMessage(msg, transfer || []);

function start() {
  bereit ||= (async () => {
    await initGeo(ManifoldModule, null);
    await Promise.all(Object.entries(FONT_URLS).map(async ([id, f]) => {
      const r = await fetch(f.url);
      if (!r.ok) throw new Error('Schrift nicht geladen: ' + f.label);
      registerFont(id, f.label, await r.arrayBuffer());
    }));
  })();
  return bereit;
}
const kopie = (a, tr) => { const o = { positions: a.positions.slice(), indices: a.indices.slice() }; tr.push(o.positions.buffer, o.indices.buffer); return o; };

self.onmessage = async (ev) => {
  const m = ev.data;
  try {
    await start();
    if (m.type === 'build') {
      res = buildModel(m.params, (step, frac) => post({ type: 'progress', id: m.id, step, frac }), merker);
      probleme = pruefen(res); rw = richtwerte(res);
      const tr = [], teile = {}, T = res.T;
      const figuren = res.figuren.map((g) => {
        const farbe = (t) => res.filamente.findIndex((f) => f.id === g.f.farben.fil[t.slot - 1]) + 1;
        return {
          name: g.f.name, anzahl: g.f.anzahl, meta: g.meta,
          figur: g.figur.map((t) => { const a = stellen(t.arrays, T, g.oben); tr.push(a.positions.buffer); const i = a.indices.slice(); tr.push(i.buffer); return { slot: farbe(t), positions: a.positions, indices: i }; }),
          sockel: g.sockel.map((s) => s.teile.map((t) => ({ slot: farbe(t), ...kopie(t.arrays, tr) }))),
        };
      });
      const platten = res.platten.map((pl) => ({
        turm: pl.turmPos ? { x: pl.turmPos[0], y: pl.turmPos[1], w: pl.turm.ribW, d: pl.turm.ribD } : null,
        items: pl.items.map((it) => {
          const key = it.fig + it.art + (it.art === 'base' ? it.name : '');
          if (!teile[key]) teile[key] = it.teile.map((t) => ({ slot: t.slot, ...kopie(t.arrays, tr) }));
          return { key, x: (it.rect[0] + it.rect[2]) / 2 - (it.bb[0] + it.bb[2]) / 2, y: (it.rect[1] + it.rect[3]) / 2 - (it.bb[1] + it.bb[3]) / 2 };
        }),
      }));
      // flache Zeichnung der bearbeiteten Figur, genau wie gedruckt
      const f = res.params.figuren[Math.min(m.aktiv || 0, res.params.figuren.length - 1)], Z = zeichnung(f, res.params.massstab);
      const pol = (M) => [...M].map(([slot, cs]) => ({ slot, p: cs.toPolygons() }));
      const flach = { sil: Z.sil.toPolygons(), vorn: pol(Z.vorn), hinten: pol(Z.hinten), linie: f.farben.rollen.linie, fil: f.farben.fil };
      freeAll();
      post({ type: 'built', id: m.id, figuren, platten, teile, flach, filamente: res.filamente, T, warnungen: res.warnungen, probleme, rw, zusammenbau: zusammenbau(res), datei: dateiname(res) }, tr);
    } else if (m.type === 'export3mf') {
      const r = makeProjectFile(res, m.thumbs || null);
      post({ type: 'file', id: m.id, bytes: r.bytes }, [r.bytes.buffer]);
    } else if (m.type === 'exportStl') {
      const bytes = makeStlZip(res);
      post({ type: 'file', id: m.id, bytes }, [bytes.buffer]);
    } else if (m.type === 'report') post({ type: 'file', id: m.id, text: reportText(res, probleme, rw) });
    else if (m.type === 'zbuild') {
      const p = normalize(m.params), art = p.zubehoer.id, w = zbWerte(art, p.zubehoer.werte[art]), unten = untenVon(p), key = formSchluessel(art, w, unten);
      let F = formen.get(key);
      if (!F) { F = baueForm(art, w, unten, (step) => post({ type: 'progress', id: m.id, step })); if (formen.size > 5) formen.delete(formen.keys().next().value); formen.set(key, F); }
      const pr = legeAuf(F, w), rz = zbRichtwerte(F, pr), fehler = [...F.probleme, ...pr.probleme], tr = [];
      zb = { F, w, pr, rz, fehler, unten };
      freeAll();
      // Netze nur schicken, wenn die Seite sie noch nicht hat – beim Umfärben bleiben sie gleich
      const teile = m.habe === key ? null : F.teile.map((t) => ({ name: t.name, koerper: t.K.map((k) => ({ rolle: k.rolle, ...kopie(k.a, tr) })) }));
      const platten = pr.platten.map((pl) => ({ name: pl.name, turm: pl.turmPos ? { x: pl.turmPos[0], y: pl.turmPos[1], w: pl.turm.ribW, d: pl.turm.ribD } : null, items: pl.items.map((it) => ({ t: it.nr, dreh: it.l.dreh, x: (it.rect[0] + it.rect[2]) / 2 - (it.l.bb[0] + it.l.bb[2]) / 2, y: (it.rect[1] + it.rect[3]) / 2 - (it.l.bb[1] + it.l.bb[3]) / 2 })) }));
      post({ type: 'zbuilt', id: m.id, art, key, teile, szene: aufstellung(F, w), sicht: ZUBEHOER[art].sicht || 'vorn', platten, farben: w.farben, filamente: pr.filamente, stueck: pr.teile.reduce((s, [, n]) => s + n, 0), masse: masse(F, w), hinweise: zbHinweise(F, w), probleme: fehler, rw: rz, zusammenbau: ZUBEHOER[art].bau, datei: zbDatei(F, w) }, tr);
    } else if (m.type === 'zexport3mf') { const r = zbProjektdatei(zb.F, zb.pr, m.thumbs || null); post({ type: 'file', id: m.id, bytes: r.bytes }, [r.bytes.buffer]); } else if (m.type === 'zexportStl') { const bytes = zbStl(zb.pr); post({ type: 'file', id: m.id, bytes }, [bytes.buffer]); } else if (m.type === 'zreport') post({ type: 'file', id: m.id, text: zbBericht(zb.F, zb.w, zb.pr, zb.rz, zb.fehler, zb.unten) });
  } catch (e) {
    freeAll();
    post({ type: 'error', id: m.id, message: (e && e.message) || String(e), stack: e && e.stack });
  }
};
