// app.js – Oberfläche: Auswahl, Farben, Trupp, Vorschau und Downloads. Gerechnet wird in worker.js.
import { Buehne } from './preview.js';
import { male, maleBoden, anzeige } from './maler.js';
import { baueFigur, passend, VOELKER, HALTUNGEN, RUESTUNGEN, RUECKEN } from './figur/figur.js';
import { WAFFEN, NEBEN, schildForm } from './figur/waffen.js';
import { EMBLEME } from './figur/embleme.js';
import { HAARE, BAERTE, GESICHTER, KOPFTEILE, kopfTeile } from './figur/koepfe.js';
import { kasten4, spiegel } from './figur/formen.js';
import {
  VERSION, PALETTE, ROLLEN, ROLLEN_VOLK, BASEROLLEN, BOEDEN, BASEFORMEN, BASEGROESSEN, MASSSTAEBE, STILE, VOLK_FARBEN, VORLAGEN,
  farbeVon, ausVorlage, normalize, normFigur, wuerfeln, baseGroesse, mmJeEinheit, fmt, safeName, standardCharge,
} from './params.js';

const $ = (id) => document.getElementById(id);
const KEY = 'figurengenerator.projekt';
const S = { p: null, aktiv: 0, fach: null, erg: null, sicht: 'figur', worker: null, lauf: 0, wartet: null, uhr: null, alt: [], buehne: null, bereit: false };
const f = () => S.p.figuren[S.aktiv];
const klein = () => window.matchMedia('(max-width: 900px)').matches;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/** Was bei einem Volk nichts bewirkt, wird nicht angeboten ('*' = die ganze Gruppe). */
const NICHT = {
  ork: { gesicht: ['ruhig', 'grinsend'], bart: ['schnurr'] }, troll: { gesicht: ['grinsend'], bart: ['schnurr'] }, echse: { haar: '*', bart: '*', gesicht: ['klappe', 'narbe'] },
  minotaurus: { haar: '*', gesicht: ['klappe', 'narbe', 'grinsend'], bart: ['schnurr'] },
  golem: { haar: '*', bart: '*', ruestung: '*', gesicht: ['wuetend', 'klappe', 'narbe', 'grinsend'], kopf: ['kapuze', 'zauberhut', 'federhut'] },
};
const geht = (gruppe, id, volk) => { const n = (NICHT[volk] || {})[gruppe]; return !n || (n !== '*' && !n.includes(id)); };

// ---------------------------------------------------------------------------
// Laden, Speichern, Zurücknehmen
// ---------------------------------------------------------------------------
const kurz = () => JSON.stringify(S.p);
function sichern() { try { localStorage.setItem(KEY, JSON.stringify({ p: S.p, aktiv: S.aktiv })); } catch (e) { /* privates Fenster */ } }
const zuLink = (o) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ausLink = (s) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))));

function laden() {
  const m = location.hash.match(/^#f=(.+)$/);
  if (m) {
    try { S.p = normalize(ausLink(m[1])); history.replaceState(null, '', location.pathname + location.search); return; } catch (e) { melde('Der Link ist unvollständig – es geht mit deinem letzten Stand weiter.', true); }
  }
  try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o) { S.p = normalize(o.p); S.aktiv = Math.min(o.aktiv || 0, S.p.figuren.length - 1); return; } } catch (e) { /* neu anfangen */ }
  S.p = normalize(null);
}

/** Jede Änderung läuft hier durch: merken, anzeigen, neu rechnen. */
function aendere(fn, opt = {}) {
  const vorher = kurz(), a = S.aktiv;
  fn();
  S.p = normalize(S.p);
  S.aktiv = Math.max(0, Math.min(S.aktiv, S.p.figuren.length - 1));
  if (kurz() !== vorher) { S.alt.push([vorher, a]); if (S.alt.length > 80) S.alt.shift(); }
  sichern(); zeigeAlles(opt); rechne(opt.sofort ? 0 : 140);
}
function zurueck() {
  const v = S.alt.pop();
  if (!v) return;
  S.p = normalize(JSON.parse(v[0])); S.aktiv = Math.min(v[1], S.p.figuren.length - 1);
  sichern(); zeigeAlles(); rechne(0);
}
let toastUhr = null;
function melde(t, schlecht = false) {
  const el = $('toast'); el.textContent = t; el.classList.toggle('bad', schlecht); el.hidden = false;
  clearTimeout(toastUhr); toastUhr = setTimeout(() => { el.hidden = true; }, schlecht ? 6000 : 2600);
}

// ---------------------------------------------------------------------------
// Kacheln: zeigen immer die eigene Figur mit der jeweiligen Auswahl
// ---------------------------------------------------------------------------
const GRUPPEN = { volk: VOELKER, gesicht: GESICHTER, kopf: KOPFTEILE, haar: HAARE, bart: BAERTE, haltung: HALTUNGEN, waffe: WAFFEN, neben: NEBEN, ruestung: RUESTUNGEN, ruecken: RUECKEN, emblem: EMBLEME };
const SCHRITT = { volk: 1, gesicht: 2, kopf: 2, haar: 2, bart: 2, haltung: 3, waffe: 3, neben: 3, ruestung: 3, ruecken: 3, emblem: 3 };
const name = (o, k) => (typeof o[k] === 'string' ? o[k] : o[k].label);
const kachel = (id, text, extra = '') => `<button class="opt ${extra}" data-v="${id}" aria-pressed="false"><canvas></canvas><span>${text}</span></button>`;

function baueKacheln() {
  for (const [g, o] of Object.entries(GRUPPEN)) $(g).innerHTML = Object.keys(o).map((k) => kachel(k, name(o, k), (g === 'waffe' || g === 'neben') && k === 'keine' || (g === 'emblem' && k === 'kein') ? 'leer' : '')).join('');
  $('vorlagen').innerHTML = VORLAGEN.map((v) => kachel(v.id, v.label)).join('');
  $('boden').innerHTML = Object.keys(BOEDEN).map((k) => kachel(k, BOEDEN[k])).join('');
  $('stil').innerHTML = Object.keys(STILE).map((k) => kachel(k, STILE[k])).join('');
  const seg = (id, liste) => { $(id).innerHTML = liste.map(([v, t]) => `<button data-v="${v}" aria-pressed="false">${t}</button>`).join(''); };
  seg('massstab', MASSSTAEBE.map((m) => [m, `${m} mm`]));
  seg('form', Object.entries(BASEFORMEN));
  seg('groesse', [[0, 'Passend'], ...BASEGROESSEN.map((d) => [d, `${d}`])]);
}

const rahmen = (teile, rand = 3) => { const b = teile.map((t) => kasten4(t.f)).reduce((a, q) => [Math.min(a[0], q[0]), Math.min(a[1], q[1]), Math.max(a[2], q[2]), Math.max(a[3], q[3])]); return [b[0] - rand, b[1] - rand, b[2] + rand, b[3] + rand]; };
const kopfbild = (cv, sp, farben, oben = 26, breit = 27) => male(cv, kopfTeile(sp), farben, [-breit, -26, breit, oben]);

function maleKachel(g, id, cv) {
  const q = f(), sp = q.sp, fa = q.farben;
  if (g === 'volk') { const n = normFigur({ sp: { ...sp, volk: id, kopf: 'ohne', haar: id === sp.volk ? sp.haar : VORLAGEN.find((v) => v.sp.volk === id)?.sp.haar || 'kurz', bart: id === 'zwerg' ? 'lang' : 'kein', gesicht: 'grimmig' } }); return kopfbild(cv, n.sp, id === sp.volk ? fa : VOLK_FARBEN[id], 34, 34); }
  if (g === 'gesicht') return kopfbild(cv, { ...sp, gesicht: id, kopf: 'ohne', bart: 'kein' }, fa, 22, 24);
  if (g === 'kopf') return kopfbild(cv, { ...sp, kopf: id }, fa, 48, 36);
  if (g === 'haar') return kopfbild(cv, { ...sp, haar: id, kopf: 'ohne' }, fa, 34, 28);
  if (g === 'bart') return male(cv, kopfTeile({ ...sp, bart: id }), fa, [-27, -46, 27, 22]);
  if (g === 'haltung') { const t = baueFigur({ ...sp, haltung: id }).teile; return male(cv, t, fa, rahmen(t)); }
  if (g === 'ruestung') { const t = baueFigur({ ...sp, ruestung: id, waffe: 'keine', neben: 'keine', ruecken: 'nichts', haltung: 'bereit' }).teile; return male(cv, t, fa, rahmen(t)); }
  if (g === 'ruecken') { const t = baueFigur({ ...sp, ruecken: id, waffe: 'keine', neben: 'keine', haltung: 'bereit' }).teile; return male(cv, t, fa, rahmen(t), true); }
  if (g === 'waffe' && id !== 'keine') { const t = WAFFEN[id].teile(26, sp); return male(cv, t.map((x, i) => ({ ...x, z: i })), fa, rahmen(t)); }
  if (g === 'neben' && id !== 'keine') {
    const n = NEBEN[id];
    if (n.schild) { const s = schildForm(id); return male(cv, [{ f: s.f, r: 'metall', b: [{ f: s.feld, r: 'stoff', l: 0.8 }] }], fa, rahmen([{ f: s.f }])); }
    const t = n.waffe ? WAFFEN[n.waffe].teile(0, sp).map((x) => ({ ...x, f: spiegel(x.f), b: (x.b || []).map((d) => ({ ...d, f: spiegel(d.f) })) })) : n.teile(sp);
    return male(cv, t.map((x, i) => ({ ...x, z: i })), fa, rahmen(t));
  }
  if (g === 'emblem' && id !== 'kein') return male(cv, [{ f: EMBLEME[id].f, r: 'stoff', l: 0.7 }], fa, [-14, -14, 14, 14]);
  return null;
}
/** Kachelbild für den Pixel-Stil: groß zeichnen und je Pixelfeld die häufigste Filamentfarbe nehmen. */
function malePixel(cv, teile, fa, feld) {
  const W = cv.clientWidth || 180, H = cv.clientHeight || 120, n = 6, w = 52, h = Math.round((w * H) / W), k = document.createElement('canvas'), dpr = Math.min(2, window.devicePixelRatio || 1);
  male(k, teile, fa, feld, false, { w: (w * n) / dpr, h: (h * n) / dpr });
  const d = k.getContext('2d').getImageData(0, 0, k.width, k.height).data, pal = fa.fil.map((id) => { const x = anzeige(farbeVon(id).color); return [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)); });
  cv.width = w * 8; cv.height = h * 8;
  const c = cv.getContext('2d');
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const z = [0, 0, 0, 0]; let leer = 0;
    for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) {
      const o = ((j * n + v) * k.width + i * n + u) * 4;
      if (d[o + 3] < 128) { leer++; continue; }
      let q = 0, m = Infinity; pal.forEach((p, t) => { const e = (p[0] - d[o]) ** 2 + (p[1] - d[o + 1]) ** 2 + (p[2] - d[o + 2]) ** 2; if (e < m) { m = e; q = t; } });
      z[q] += q === 0 ? 1.15 : 1;
    }
    if (leer > (n * n) / 2) continue;
    c.fillStyle = `rgb(${pal[z.indexOf(Math.max(...z))].join(',')})`; c.fillRect(i * 8, j * 8, 8, 8);
  }
}

/** Bilder der offenen Schritte neu zeichnen (die anderen erst beim Öffnen). */
function maleKacheln() {
  const q = f();
  for (const g of Object.keys(GRUPPEN)) if ($('st' + SCHRITT[g]).open) for (const b of $(g).children) if (!b.hidden) maleKachel(g, b.dataset.v, b.firstElementChild);
  if ($('st5').open) {
    for (const b of $('boden').children) maleBoden(b.firstElementChild, b.dataset.v, q.farben);
    const t = baueFigur(q.sp).teile, r = rahmen(t);
    for (const b of $('stil').children) (b.dataset.v === 'pixel' ? malePixel : male)(b.firstElementChild, t, q.farben, r);
  }
  if ($('st6').open) for (const z of $('truppliste').children) { const v = S.p.figuren[+z.dataset.i], t = baueFigur(v.sp).teile; male(z.querySelector('canvas'), t, v.farben, rahmen(t)); }
}
let vorlagenFertig = false;
function maleVorlagen() {
  if (vorlagenFertig) return;
  vorlagenFertig = true;
  VORLAGEN.forEach((v, i) => { const t = baueFigur(v.sp).teile; male($('vorlagen').children[i].firstElementChild, t, v.farben, rahmen(t)); });
}

const druecke = (id, wert) => { for (const b of $(id).querySelectorAll('button[data-v]')) b.setAttribute('aria-pressed', String(b.dataset.v) === String(wert)); };

// ---------------------------------------------------------------------------
// Anzeige
// ---------------------------------------------------------------------------
/** Rollen, die an der Figur wirklich vorkommen. */
function rollenDa(q) {
  const da = new Set(['linie', ...BASEROLLEN]);
  for (const t of baueFigur(q.sp).teile) { da.add(t.r); if (t.rb) da.add(t.rb); for (const d of [...(t.v || []), ...(t.h || []), ...(t.b || [])]) da.add(d.r); }
  return Object.keys(ROLLEN).filter((r) => da.has(r) && (r !== 'rand' || q.base.rand || q.base.text || S.p.nummern));
}

function zeigeFarben() {
  const q = f(), { fil, rollen } = q.farben, eigen = ROLLEN_VOLK[q.sp.volk] || {};
  $('faecher').innerHTML = fil.map((id, i) => { const c = farbeVon(id); return `<button class="fach" data-i="${i}" aria-expanded="${S.fach === i}"><i style="--c:${c.color}"></i>${esc(c.label)}</button>`; }).join('');
  const P = $('palette');
  P.hidden = S.fach === null;
  if (S.fach !== null) {
    const jetzt = fil[S.fach];
    P.innerHTML = PALETTE.map((c) => `<button data-id="${c.id}" aria-pressed="${c.id === jetzt}" ${fil.includes(c.id) && c.id !== jetzt ? 'disabled' : ''}><i style="--c:${c.color}"></i>${esc(c.label)}</button>`).join('')
      + `<label><i></i>Andere Farbe<input type="color" value="${farbeVon(jetzt).color.toLowerCase()}"></label>`;
    P.querySelector('input').addEventListener('change', (e) => { const i = S.fach; S.fach = null; aendere(() => { f().farben.fil[i] = e.target.value; }); });
  }
  $('rollen').innerHTML = rollenDa(q).map((r) => `<div class="rolle" data-r="${r}"><span>${esc(eigen[r] || ROLLEN[r])}</span>${fil.map((id, i) => `<button data-i="${i + 1}" aria-pressed="${rollen[r] === i + 1}" aria-label="${esc((eigen[r] || ROLLEN[r]) + ': ' + farbeVon(id).label)}"><i style="--c:${farbeVon(id).color}"></i></button>`).join('')}</div>`).join('');
}

function zeigeTrupp() {
  $('truppliste').innerHTML = S.p.figuren.map((v, i) => `<div class="mann ${i === S.aktiv ? 'an' : ''}" data-i="${i}"><canvas></canvas><div class="wer"><input type="text" maxlength="40" value="${esc(v.name)}" aria-label="Name der Figur">
    <button class="bearbeiten" ${i === S.aktiv ? 'disabled' : ''}>${i === S.aktiv ? 'ausgewählt' : 'Bearbeiten'}</button></div>
    <div class="zahl"><button data-d="-1" aria-label="Eine weniger" ${v.anzahl < 2 ? 'disabled' : ''}>−</button><b>${v.anzahl}</b><button data-d="1" aria-label="Eine mehr">+</button></div>
    ${S.p.figuren.length > 1 ? '<button class="weg" aria-label="Figur entfernen"><svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg></button>' : ''}</div>`).join('');
}

function zeigeAlles(opt = {}) {
  const q = f(), sp = q.sp;
  for (const g of Object.keys(GRUPPEN)) {
    druecke(g, sp[g]);
    if (g === 'volk') continue;
    for (const b of $(g).children) b.hidden = !geht(g, b.dataset.v, sp.volk);
  }
  for (const el of document.querySelectorAll('[data-nur]')) el.hidden = (NICHT[sp.volk] || {})[el.dataset.nur] === '*';
  $('btnSpiegel').setAttribute('aria-pressed', sp.gespiegelt);
  druecke('boden', q.base.boden); druecke('form', q.base.form); druecke('groesse', q.base.groesse); druecke('massstab', S.p.massstab); druecke('stil', S.p.stil);
  for (const [id, v] of [['text', q.base.text], ['hersteller', S.p.hersteller], ['charge', S.p.charge]]) if (document.activeElement !== $(id)) $(id).value = v;
  $('charge').placeholder = standardCharge();
  $('rand').checked = q.base.rand; $('nummern').checked = S.p.nummern;
  $('passHinweis').textContent = passend(sp).hinweise.join(' ');
  const k = mmJeEinheit(S.p.massstab), K = VOELKER[sp.volk];
  $('groesseHinweis').textContent = `${K.label} im Maßstab ${S.p.massstab} mm: rund ${fmt((K.kY + 18 * K.kS) * k)} mm bis zum Scheitel, passende Base ${baseGroesse({ ...q, base: { ...q.base, groesse: 0 } }, S.p.massstab)} mm.${S.p.massstab === 28 ? ' Bei 28 mm fallen die feinsten Linien weg.' : ''}`;
  zeigeFarben();
  if (!opt.truppBleibt) zeigeTrupp();
  const n = S.p.figuren.reduce((s, v) => s + v.anzahl, 0);
  const sum = {
    1: `${q.name}`, 2: [GESICHTER[sp.gesicht], sp.kopf !== 'ohne' ? KOPFTEILE[sp.kopf] : geht('haar', '', sp.volk) ? HAARE[sp.haar] : ''].filter(Boolean).join(', '),
    3: [WAFFEN[sp.waffe].label, sp.neben !== 'keine' ? NEBEN[sp.neben].label : '', HALTUNGEN[sp.haltung]].filter((x) => x && x !== 'Keine').join(', '),
    4: q.farben.fil.map((id) => farbeVon(id).label).join(', '), 5: `${S.p.massstab} mm, ${STILE[S.p.stil]}, ${BOEDEN[q.base.boden]}`, 6: n === 1 ? '1 Figur' : `${n} Figuren`,
  };
  for (const [i, t] of Object.entries(sum)) document.querySelector(`[data-sum="${i}"]`).textContent = t;
  $('btnZurueck').disabled = !S.alt.length;
  requestAnimationFrame(maleKacheln);
}

// ---------------------------------------------------------------------------
// Rechnen
// ---------------------------------------------------------------------------
function neuerWorker() {
  S.worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  S.worker.onerror = (e) => { $('busy').hidden = true; melde('Der Rechenprozess startet nicht: ' + (e.message || 'Browser zu alt oder keine Verbindung'), true); };
}
function sende(msg, transfer = [], fortschritt = null) {
  return new Promise((ok, nein) => {
    const id = ++S.lauf, w = S.worker;
    const h = (ev) => {
      const m = ev.data;
      if (m.id !== id) return;
      if (m.type === 'progress') { if (fortschritt) fortschritt(m); return; }
      w.removeEventListener('message', h);
      if (m.type === 'error') nein(new Error(m.message)); else ok(m);
    };
    w.addEventListener('message', h);
    w.postMessage({ ...msg, id }, transfer);
  });
}
/** Neu rechnen; kommt während einer Rechnung eine Änderung, läuft danach genau eine weitere. */
function rechne(warte = 140) {
  clearTimeout(S.uhr);
  S.uhr = setTimeout(async () => {
    if (S.rechnet) { S.nochmal = true; return; }
    S.rechnet = true;
    const spaet = setTimeout(() => { $('busy').hidden = false; }, 260);
    try {
      do {
        S.nochmal = false;
        const e = await sende({ type: 'build', params: S.p, aktiv: S.aktiv }, [], (m) => { $('busyText').textContent = m.step === 'Fertig' ? 'Rechne …' : `${m.step} …`; });
        const halten = !!S.erg; S.erg = e;
        if (!S.nochmal) { zeigeErgebnis(); zeigeSicht(halten); }
      } while (S.nochmal);
    } catch (e) { melde('Fehler beim Rechnen: ' + e.message, true); } finally { clearTimeout(spaet); $('busy').hidden = true; S.rechnet = false; }
  }, warte);
}
const hm = (s) => (s >= 3570 ? `${Math.floor((s + 30) / 3600)} h ${Math.round(((s + 30) % 3600) / 60 - 0.5)} min` : `${Math.round(s / 60)} min`);

function zeigeErgebnis() {
  const e = S.erg, a = e.figuren[Math.min(S.aktiv, e.figuren.length - 1)], m = a.meta, n = e.figuren.reduce((s, g) => s + g.anzahl, 0), rw = e.rw, sw = rw.platten.map((p) => p.wechsel);
  const zeilen = [
    [a.name, `${fmt(m.hoehe)} mm hoch, ${fmt(m.breite)} mm breit, ${fmt(e.T)} mm dick`],
    ['Base', `${m.D} mm, ${fmt(e.T)} mm hoch, zum Stecken`],
    ['Platten', e.platten.length === 1 ? `1 mit ${n === 1 ? 'einer Figur' : `${n} Figuren`}` : `${e.platten.length} (je höchstens 4 Filamente)`],
    ['Farbwechsel', sw.join(' + ')],
    ['Material', `ca. ${rw.material} g, davon ${fmt(rw.platten.reduce((s, p) => s + p.abfall, 0))} g Spülabfall`],
    ['Druckzeit', `ca. ${hm(rw.zeit)}`],
  ];
  $('stats').innerHTML = zeilen.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
  $('warns').innerHTML = [...e.warnungen, ...e.probleme.map((x) => 'Prüfung: ' + x)].map((w) => `<li>${esc(w)}</li>`).join('');
  $('bau').innerHTML = e.zusammenbau.map((w) => `<li>${esc(w)}</li>`).join('');
  $('ergebnis').hidden = false;
  $('btnLaden').disabled = false;
  $('fussTitel').textContent = n === 1 ? a.name : `Trupp mit ${n} Figuren`;
  $('fussText').textContent = `ca. ${hm(rw.zeit)} · ${rw.material} g`;
  $('legende').innerHTML = [...new Set(f().farben.fil)].filter((id) => e.filamente.some((x) => x.id === id)).map((id) => { const c = farbeVon(id); return `<span><i class="spule" style="--c:${c.color}"></i>${esc(c.label)}</span>`; }).join('');
  const p0 = rw.platten[0], zehn = Math.round((p0.fest / 10 + p0.zeit - p0.fest) / 60);
  const ein = rw.platten.length === 1 && n === 1 ? `Farbwechsel fallen je Platte an, nicht je Figur: Diese Figur allein braucht rund ${Math.round(p0.zeit / 60)} min, zehn davon auf einer Platte nur etwa ${zehn} min je Stück.` : e.platten.length > 1 ? `Zusammen sind es mehr als vier Farben, deshalb ${e.platten.length} Platten. Mit gleichen Filamenten passt alles auf weniger.` : `Alle ${n} Figuren teilen sich ${sw[0]} Farbwechsel – im Schnitt ${Math.round(rw.zeit / 60 / n)} min je Figur.`;
  $('truppHinweis').textContent = ein;
}

function zeigeSicht(halten = true) {
  const flach = S.sicht === 'flach';
  $('three').hidden = flach; $('flach').hidden = !flach;
  $('btnWenden').hidden = flach || S.sicht === 'platte'; $('btnMitte').hidden = flach; $('legende').hidden = flach && klein();
  for (const b of $('ansicht').children) b.setAttribute('aria-pressed', b.dataset.v === S.sicht);
  if (!S.erg) return;
  if (flach) maleFlach(); else S.buehne.zeige(S.erg, S.sicht, S.aktiv, halten);
}

/** Druckbild: Vorder- und Rückseite genau so, wie sie gedruckt werden, mit Maßstab. */
function maleFlach() {
  const cv = $('flach'), e = S.erg.flach, dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  const c = cv.getContext('2d'); c.scale(dpr, dpr);
  let x0 = 0, x1 = 0, y1 = 0;
  for (const p of e.sil) for (const [x, y] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const halb = Math.max(-x0, x1), oben = klein() ? 60 : 74, unten = klein() ? 38 : 60, s = Math.min((W - 34) / (halb * 4 + 6), (H - oben - unten) / y1), boden = oben + (H - oben - unten - y1 * s) / 2 + y1 * s;
  const farbe = (slot) => anzeige(farbeVon(e.fil[slot - 1]).color);
  const fuelle = (ps, cx, sp, col) => { c.beginPath(); for (const p of ps) { p.forEach(([x, y], i) => (i ? c.lineTo(cx + sp * x * s, boden - y * s) : c.moveTo(cx + sp * x * s, boden - y * s))); c.closePath(); } c.fillStyle = col; c.fill('evenodd'); };
  c.textAlign = 'center'; c.fillStyle = '#4b5a67'; c.font = `500 ${klein() ? 12.5 : 14}px "Fira Sans", sans-serif`;
  [[1, e.vorn, 'Vorderseite'], [-1, e.hinten, 'Rückseite']].forEach(([sp, fl, t], i) => {
    const cx = W / 2 + (i ? 1 : -1) * (halb * s + 1.5 * s);
    fuelle(e.sil, cx, sp, farbe(e.linie));
    for (const q of fl) fuelle(q.p, cx, sp, farbe(q.slot));
    c.fillStyle = '#4b5a67'; c.fillText(t, cx, boden + 20);
  });
  if (!klein()) { c.strokeStyle = '#4b5a67'; c.lineWidth = 1.5; const L = 10 * s, bx = W / 2 - L / 2, by = boden + 42; c.beginPath(); c.moveTo(bx, by - 4); c.lineTo(bx, by + 4); c.moveTo(bx, by); c.lineTo(bx + L, by); c.moveTo(bx + L, by - 4); c.lineTo(bx + L, by + 4); c.stroke(); c.fillText('10 mm', W / 2, by - 6); }
}

// ---------------------------------------------------------------------------
// Dateien
// ---------------------------------------------------------------------------
function lade(bytes, datei, typ) {
  const url = URL.createObjectURL(new Blob([bytes], { type: typ })), a = document.createElement('a');
  a.href = url; a.download = datei; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 8000);
}
async function hole(art) {
  if (!S.erg) return;
  $('busyText').textContent = 'Datei wird geschrieben …'; $('busy').hidden = false;
  try {
    if (art === '3mf') {
      const mehr = S.erg.figuren.length > 1 || S.erg.figuren[0].anzahl > 1;
      S.buehne.zeige(S.erg, mehr ? 'trupp' : 'figur', S.aktiv, false);
      const thumbs = await S.buehne.bilder();
      zeigeSicht(false);
      lade((await sende({ type: 'export3mf', thumbs })).bytes, S.erg.datei + '.3mf', 'model/3mf');
      melde('Projektdatei geladen – in Bambu Studio mit „Projekt öffnen“ laden.');
    } else if (art === 'stl') lade((await sende({ type: 'exportStl' })).bytes, S.erg.datei + '_STL.zip', 'application/zip');
    else lade(new TextEncoder().encode((await sende({ type: 'report' })).text), S.erg.datei + '_Pruefbericht.txt', 'text/plain');
  } catch (e) { melde('Die Datei konnte nicht erstellt werden: ' + e.message, true); } finally { $('busy').hidden = true; }
}

// ---------------------------------------------------------------------------
// Verdrahtung
// ---------------------------------------------------------------------------
/** Neues Volk: selbst gewählte Filamente bleiben, Standardfarben und Zuordnung kommen vom neuen Volk; Unpassendes geht auf den Standard zurück. */
function neuesVolk(id) {
  const q = f(), alt = VOLK_FARBEN[q.sp.volk], neu = VOLK_FARBEN[id];
  const fil = q.farben.fil.map((c, i) => (c === alt.fil[i] || i === 1 ? neu.fil[i] : c));
  fil.forEach((c, i) => { if (fil.indexOf(c) !== i) fil[i] = neu.fil.find((x) => !fil.includes(x)) || PALETTE.map((p) => p.id).find((x) => !fil.includes(x)); });
  const sp = { ...q.sp, volk: id };
  for (const [g, std] of [['gesicht', 'grimmig'], ['bart', 'kein'], ['kopf', 'ohne']]) if (!geht(g, sp[g], id)) sp[g] = std;
  const bekannt = [...Object.values(VOELKER), ...VORLAGEN].some((v) => v.label === q.name);
  S.p.figuren[S.aktiv] = { ...q, name: bekannt ? VOELKER[id].label : q.name, sp, farben: { fil, rollen: neu.rollen } };
}

function verdrahte() {
  $('ver').textContent = VERSION;
  // Hilfe: Anleitung im Repository, auch nach einer Umbenennung
  const m = location.hostname.match(/^([\w-]+)\.github\.io$/), teil = location.pathname.split('/')[1];
  if (m && teil) $('hilfe').href = `https://github.com/${m[1]}/${teil}#readme`; else $('hilfe').hidden = true;

  for (const g of Object.keys(GRUPPEN)) $(g).addEventListener('click', (e) => { const b = e.target.closest('.opt'); if (!b) return; aendere(() => { if (g === 'volk') neuesVolk(b.dataset.v); else f().sp[g] = b.dataset.v; }); });
  $('vorlagen').addEventListener('click', (e) => { const b = e.target.closest('.opt'); if (!b) return; aendere(() => { const q = f(), v = ausVorlage(b.dataset.v); S.p.figuren[S.aktiv] = { ...v, anzahl: q.anzahl, base: { ...v.base, text: q.base.text, form: q.base.form } }; }); });
  const segment = (id, fn) => $(id).addEventListener('click', (e) => { const b = e.target.closest('button[data-v]'); if (b) aendere(() => fn(b.dataset.v)); });
  segment('massstab', (v) => { S.p.massstab = +v; }); segment('stil', (v) => { S.p.stil = v; });
  segment('boden', (v) => { f().base.boden = v; }); segment('form', (v) => { f().base.form = v; }); segment('groesse', (v) => { f().base.groesse = +v; });
  $('rand').addEventListener('change', (e) => aendere(() => { f().base.rand = e.target.checked; }));
  $('nummern').addEventListener('change', (e) => aendere(() => { S.p.nummern = e.target.checked; }));
  for (const [id, fn] of [['text', (v) => { f().base.text = v; }], ['hersteller', (v) => { S.p.hersteller = v; }], ['charge', (v) => { S.p.charge = v; }]]) {
    let u = null; $(id).addEventListener('input', (e) => { clearTimeout(u); u = setTimeout(() => aendere(() => fn(e.target.value)), 350); });
  }
  const spiegeln = () => aendere(() => { f().sp.gespiegelt = !f().sp.gespiegelt; });
  $('btnSpiegel').addEventListener('click', spiegeln);
  const wuerfel = (volk) => aendere(() => { const q = f(), v = wuerfeln(volk); S.p.figuren[S.aktiv] = { ...v, anzahl: q.anzahl, base: { ...v.base, text: q.base.text, form: q.base.form, groesse: 0 } }; });
  $('btnWuerfel').addEventListener('click', () => { if (S.sicht === 'platte') S.sicht = 'figur'; wuerfel(null); });
  $('btnWuerfel2').addEventListener('click', () => wuerfel(f().sp.volk));

  // Farben
  $('faecher').addEventListener('click', (e) => { const b = e.target.closest('.fach'); if (!b) return; S.fach = S.fach === +b.dataset.i ? null : +b.dataset.i; zeigeFarben(); });
  $('palette').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; const i = S.fach; S.fach = null; aendere(() => { f().farben.fil[i] = b.dataset.id; }); });
  $('rollen').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; aendere(() => { f().farben.rollen[b.closest('.rolle').dataset.r] = +b.dataset.i; }); });
  $('btnFarbStandard').addEventListener('click', () => { S.fach = null; aendere(() => { f().farben = VOLK_FARBEN[f().sp.volk]; }); });
  $('btnFarbAlle').addEventListener('click', () => { aendere(() => { const fil = f().farben.fil; for (const q of S.p.figuren) q.farben = { fil, rollen: q.farben.rollen }; }); melde('Alle Figuren nutzen jetzt dieselben vier Filamente.'); });

  // Trupp
  const L = $('truppliste');
  L.addEventListener('click', (e) => {
    const z = e.target.closest('.mann'); if (!z) return;
    const i = +z.dataset.i, d = e.target.closest('[data-d]');
    if (d) aendere(() => { S.p.figuren[i].anzahl += +d.dataset.d; });
    else if (e.target.closest('.weg')) aendere(() => { S.p.figuren.splice(i, 1); if (S.aktiv >= i && S.aktiv > 0) S.aktiv--; });
    else if (!e.target.closest('input') && i !== S.aktiv) { S.aktiv = i; sichern(); zeigeAlles(); rechne(0); }
  });
  L.addEventListener('change', (e) => { if (e.target.matches('input')) { const i = +e.target.closest('.mann').dataset.i; aendere(() => { S.p.figuren[i].name = e.target.value; }, { truppBleibt: true }); } });
  $('btnNeu').addEventListener('click', () => { aendere(() => { const v = wuerfeln(null); S.p.figuren.push(v); S.aktiv = S.p.figuren.length - 1; }); sicht('trupp'); });
  $('btnKopie').addEventListener('click', () => { aendere(() => { const q = structuredClone(f()); q.anzahl = 1; S.p.figuren.push(q); S.aktiv = S.p.figuren.length - 1; }); sicht('trupp'); });

  // Ansicht
  $('ansicht').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) sicht(b.dataset.v); });
  $('btnWenden').addEventListener('click', () => S.buehne.wenden());
  $('btnMitte').addEventListener('click', () => S.buehne.einpassen(S.sicht));
  $('btnZurueck').addEventListener('click', zurueck);
  new ResizeObserver(() => { if (S.sicht === 'flach' && S.erg) maleFlach(); }).observe($('flach').parentElement);

  // Dateien
  $('btnLaden').addEventListener('click', () => hole('3mf')); $('dl3mf').addEventListener('click', () => hole('3mf')); $('dlStl').addEventListener('click', () => hole('stl')); $('dlRep').addEventListener('click', () => hole('txt'));
  $('btnSave').addEventListener('click', () => lade(new TextEncoder().encode(JSON.stringify({ generator: 'Figurengenerator', version: VERSION, projekt: S.p }, null, 2)), `Figuren_${safeName(S.p.figuren.length > 1 ? 'Trupp' : f().name)}_Einstellungen.json`, 'application/json'));
  $('fileLoad').addEventListener('change', async (e) => {
    const d = e.target.files[0]; if (!d) return;
    try { const o = JSON.parse(await d.text()); if (!(o.projekt || o).figuren) throw new Error('keine Figuren enthalten'); aendere(() => { S.p = normalize(o.projekt || o); S.aktiv = 0; }); melde('Einstellungen geladen.'); } catch (err) { melde('Diese Datei passt nicht: ' + err.message, true); }
    e.target.value = '';
  });
  $('btnLink').addEventListener('click', async () => {
    const url = `${location.origin}${location.pathname}#f=${zuLink(S.p)}`;
    try { await navigator.clipboard.writeText(url); melde('Link kopiert – er enthält alle Einstellungen.'); } catch (e) { window.prompt('Link mit allen Einstellungen:', url); }
  });

  // Schritte: auf dem Handy immer nur einer offen, der geöffnete rückt unter die Bühne
  for (const d of document.querySelectorAll('.step')) d.addEventListener('toggle', () => {
    if (!d.open) return;
    maleKacheln();
    if (d.id === 'st1') maleVorlagen();
    if (!S.bereit || !klein()) return;
    for (const o of document.querySelectorAll('.step[open]')) if (o !== d) o.open = false;
    setTimeout(() => d.firstElementChild.scrollIntoView({ block: 'start', behavior: 'smooth' }), 40);
  });
}
function sicht(v) { const neu = S.sicht !== v; S.sicht = v; zeigeSicht(!neu); }

laden(); baueKacheln(); verdrahte();
S.buehne = new Buehne($('three'));
neuerWorker();
zeigeAlles(); maleVorlagen(); rechne(0);
window.__fg = S; // für Tests
setTimeout(() => { S.bereit = true; }, 300);
