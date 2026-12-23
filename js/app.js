// app.js – Oberfläche: Auswahl, Farben, Trupp, Vorschau und Downloads. Der Bereich Zubehör steht in zubehoer_ui.js, gerechnet wird in worker.js.
import { Buehne } from './preview.js';
import { male, maleBoden, anzeige } from './maler.js';
import { baueFigur, passend, VOELKER, HALTUNGEN, RUESTUNGEN, RUECKEN, ARTEN, TIERE, POSEN, GESCHIRR } from './figur/figur.js';
import { Zubehoer } from './zubehoer_ui.js';
import { WAFFEN, NEBEN } from './figur/waffen.js';
import { schildTeil } from './figur/beiwerk.js';
import { EMBLEME } from './figur/embleme.js';
import { HAARE, BAERTE, GESICHTER, KOPFTEILE, kopfTeile } from './figur/koepfe.js';
import { kasten4, spiegel } from './figur/formen.js';
import {
  VERSION, PALETTE, ROLLEN, ROLLEN_VOLK, ROLLEN_TIER, TIERROLLEN, BASEROLLEN, BOEDEN, BASEFORMEN, MASSSTAEBE, VOLK_FARBEN, TIER_FARBEN, VORLAGEN,
  farbeVon, ausVorlage, normalize, neueNamen, normFigur, wuerfeln, wuerfelReiter, wuerfelTier, wuerfelAlles, standardFarben, tierRollen, figurName, figurHoehe, groessenFuer, baseBreite, baseName, baseGroesse, mmJeEinheit, fmt, safeName, standardCharge,
} from './params.js';

const $ = (id) => document.getElementById(id);
const KEY = 'figurengenerator.projekt';
const S = { p: null, aktiv: 0, fach: null, erg: null, sicht: 'figur', worker: null, lauf: 0, wartet: null, uhr: null, alt: [], buehne: null, bereit: false };
const f = () => S.p.figuren[S.aktiv];
const klein = () => window.matchMedia('(max-width: 900px)').matches;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/** Was bei einem Volk nichts bewirkt, wird nicht angeboten ('*' = die ganze Gruppe). */
const NICHT = {
  ork: { gesicht: ['ruhig', 'grinsend'], bart: ['schnurr', 'zoepfe'] }, goblin: { gesicht: ['ruhig', 'wuetend', 'narbe'], bart: ['schnurr'] }, skelett: { gesicht: ['grinsend'], bart: ['schnurr'] },
  echse: { haar: '*', bart: '*', gesicht: ['wuetend', 'klappe', 'narbe'] }, troll: { gesicht: ['ruhig', 'grinsend', 'wuetend'], bart: ['schnurr', 'zoepfe'] },
  minotaurus: { haar: '*', gesicht: ['wuetend', 'klappe', 'narbe', 'grinsend'], bart: ['schnurr', 'zoepfe'] },
  golem: { haar: '*', bart: '*', ruestung: '*', gesicht: ['wuetend', 'klappe', 'narbe', 'grinsend'], kopf: ['kapuze', 'zauberhut', 'federhut'] },
};
/** Passt die Auswahl zur Figur? Im Sattel gibt es keine zweite Waffe und keine Wache, große Völker reiten nicht. */
const geht = (gruppe, id, sp) => {
  if (sp.art === 'reiter' && ((gruppe === 'volk' && VOELKER[id].gross) || (gruppe === 'tier' && !TIERE[id].reit) || (gruppe === 'haltung' && id === 'wache') || (gruppe === 'neben' && NEBEN[id].waffe))) return false;
  if (gruppe === 'geschirr' && sp.tier === 'spinne' && id === 'halsband') return false;
  const n = sp.art === 'tier' ? null : (NICHT[sp.volk] || {})[gruppe]; return !n || (n !== '*' && !n.includes(id));
};
const zb = () => S.p.bereich === 'zubehoer';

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
    try { S.p = normalize(neueNamen(ausLink(m[1]))); history.replaceState(null, '', location.pathname + location.search); return; } catch (e) { melde('Der Link ist unvollständig – es geht mit deinem letzten Stand weiter.', true); }
  }
  try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o) { S.p = normalize(neueNamen(o.p)); S.aktiv = Math.min(o.aktiv || 0, S.p.figuren.length - 1); return; } } catch (e) { /* neu anfangen */ }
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
const GRUPPEN = { tier: TIERE, pose: POSEN, geschirr: GESCHIRR, emblem2: EMBLEME, volk: VOELKER, gesicht: GESICHTER, kopf: KOPFTEILE, haar: HAARE, bart: BAERTE, haltung: HALTUNGEN, waffe: WAFFEN, neben: NEBEN, ruestung: RUESTUNGEN, ruecken: RUECKEN, emblem: EMBLEME };
const SCHRITT = { tier: 'T', pose: 'T', geschirr: 'T', emblem2: 'T', volk: 1, gesicht: 2, kopf: 2, haar: 2, bart: 2, haltung: 3, waffe: 3, neben: 3, ruestung: 3, ruecken: 3, emblem: 3 };
const name = (o, k) => (typeof o[k] === 'string' ? o[k] : o[k].label);
const kachel = (id, text, extra = '') => `<button class="opt ${extra}" data-v="${id}" aria-pressed="false"><canvas></canvas><span>${text}</span></button>`;

function baueKacheln() {
  for (const [g, o] of Object.entries(GRUPPEN)) $(g).innerHTML = Object.keys(o).map((k) => kachel(k, name(o, k), (g === 'waffe' || g === 'neben') && k === 'keine' || (g.startsWith('emblem') && k === 'kein') || (g === 'geschirr' && k === 'nichts') ? 'leer' : '')).join('');
  $('vorlagen').innerHTML = VORLAGEN.map((v) => kachel(v.id, v.label)).join('');
  $('boden').innerHTML = Object.keys(BOEDEN).map((k) => kachel(k, BOEDEN[k])).join('');
  const seg = (id, liste) => { $(id).innerHTML = liste.map(([v, t]) => `<button data-v="${v}" aria-pressed="false">${t}</button>`).join(''); };
  seg('massstab', MASSSTAEBE.map((m) => [m, `${m} mm`]));
  seg('form', Object.entries(BASEFORMEN)); seg('art', Object.entries(ARTEN));
}

const rahmen = (teile, rand = 3) => { const b = teile.map((t) => kasten4(t.f)).reduce((a, q) => [Math.min(a[0], q[0]), Math.min(a[1], q[1]), Math.max(a[2], q[2]), Math.max(a[3], q[3])]); return [b[0] - rand, b[1] - rand, b[2] + rand, b[3] + rand]; };
const kopfbild = (cv, sp, farben, feld) => { const t = kopfTeile(sp); return male(cv, t, farben, feld || rahmen(t)); };

function maleKachel(g, id, cv) {
  const q = f(), sp = q.sp, fa = q.farben;
  if (g === 'tier') { const t = baueFigur({ ...sp, art: 'tier', tier: id, pose: 'steht', geschirr: 'nichts', gespiegelt: false }).teile, eigen = id === sp.tier ? fa : sp.art === 'tier' ? TIER_FARBEN[id] : { fil: fa.fil, rollen: { ...fa.rollen, ...tierRollen(id, fa.fil, fa.rollen) } }; return male(cv, t, eigen, rahmen(t)); }
  if (g === 'pose' || (g === 'geschirr' && id !== 'nichts')) { const t = baueFigur({ ...sp, art: 'tier', geschirr: sp.art === 'reiter' ? 'sattel' : 'nichts', [g]: id, gespiegelt: false }).teile; return male(cv, t, fa, rahmen(t)); }
  if (g === 'volk') { const n = normFigur({ sp: { ...sp, volk: id, kopf: 'ohne', haar: id === sp.volk ? sp.haar : VORLAGEN.find((v) => v.sp.volk === id)?.sp.haar || 'kurz', bart: id === 'zwerg' ? 'kurz' : 'kein', gesicht: 'grimmig' } }); return kopfbild(cv, n.sp, id === sp.volk ? fa : VOLK_FARBEN[id]); }
  if (g === 'gesicht') return kopfbild(cv, { ...sp, gesicht: id, kopf: 'ohne', haar: 'glatze', bart: 'kein' }, fa, [-15, -17, 15, 18]);
  if (g === 'kopf') return kopfbild(cv, { ...sp, kopf: id }, fa, [-26, -21, 30, 45]);
  if (g === 'haar') return kopfbild(cv, { ...sp, haar: id, kopf: 'ohne' }, fa, [-22, -17, 42, 30]);
  if (g === 'bart') return kopfbild(cv, { ...sp, bart: id, kopf: 'ohne' }, fa, [-20, -38, 20, 20]);
  if (g === 'haltung') { const t = baueFigur({ ...sp, haltung: id }).teile; return male(cv, t, fa, rahmen(t)); }
  if (g === 'ruestung') { const t = baueFigur({ ...sp, ruestung: id, waffe: 'keine', neben: 'keine', ruecken: 'nichts', haltung: 'bereit' }).teile; return male(cv, t, fa, rahmen(t)); }
  if (g === 'ruecken') { const t = baueFigur({ ...sp, ruecken: id, waffe: 'keine', neben: 'keine', haltung: 'bereit' }).teile; return male(cv, t, fa, rahmen(t), true); }
  if (g === 'waffe' && id !== 'keine') { const t = WAFFEN[id].teile(undefined, sp); return male(cv, t.map((x, i) => ({ ...x, z: i })), fa, rahmen(t)); }
  if (g === 'neben' && id !== 'keine') {
    const n = NEBEN[id];
    if (n.schild) { const t = [schildTeil({ ...sp, neben: id })]; return male(cv, t, fa, rahmen(t)); }
    const t = n.waffe ? WAFFEN[n.waffe].teile(undefined, sp).map((x) => ({ ...x, f: spiegel(x.f), b: (x.b || []).map((d) => ({ ...d, f: spiegel(d.f) })) })) : n.teile(sp);
    return male(cv, t.map((x, i) => ({ ...x, z: i })), fa, rahmen(t));
  }
  if (g.startsWith('emblem') && id !== 'kein') return male(cv, [{ f: EMBLEME[id].f, r: sp.art === 'tier' ? 'decke' : 'stoff', l: 0 }], fa, [-14, -14, 14, 14]);
  return null;
}

/** Bilder der offenen Schritte neu zeichnen (die anderen erst beim Öffnen). */
function maleKacheln() {
  if (zb()) return;
  const q = f();
  for (const g of Object.keys(GRUPPEN)) if ($('st' + SCHRITT[g]).open && !$('st' + SCHRITT[g]).hidden) for (const b of $(g).children) if (!b.hidden) maleKachel(g, b.dataset.v, b.firstElementChild);
  if ($('st5').open) {
    for (const b of $('boden').children) maleBoden(b.firstElementChild, b.dataset.v, q.farben, q.base.rand);
  }
  if ($('st6').open) for (const z of $('truppliste').children) { const v = S.p.figuren[+z.dataset.i], t = baueFigur(v.sp).teile; male(z.querySelector('canvas'), t, v.farben, rahmen(t)); }
}
const gemalt = new Set();
/** Vorlagen zur gewählten Art; jede wird nur einmal gezeichnet. */
function zeigeVorlagen() {
  const art = f().sp.art;
  VORLAGEN.forEach((v, i) => { const b = $('vorlagen').children[i]; b.hidden = v.sp.art !== art; if (b.hidden || gemalt.has(v.id) || zb() || !$('st1').open) return; gemalt.add(v.id); const t = baueFigur(v.sp).teile; male(b.firstElementChild, t, v.farben, rahmen(t)); });
}

const druecke = (id, wert) => { for (const b of $(id).querySelectorAll('button[data-v]')) b.setAttribute('aria-pressed', String(b.dataset.v) === String(wert)); };

// ---------------------------------------------------------------------------
// Anzeige
// ---------------------------------------------------------------------------
/** Rollen, die an der Figur wirklich vorkommen. */
function rollenDa(q) {
  const da = new Set(['linie', ...BASEROLLEN]);
  for (const t of baueFigur(q.sp).teile) { da.add(t.r); if (t.rb) da.add(t.rb); for (const d of [...(t.v || []), ...(t.h || []), ...(t.b || [])]) da.add(d.r === 'zeichen' ? 'hell' : d.r); }
  return Object.keys(ROLLEN).filter((r) => da.has(r) && (r !== 'rand' || q.base.rand || q.base.text || S.p.nummern));
}

/** Name einer Farbrolle: bei Tieren und Reitern heißt manches anders. */
function rollenName(sp, r) {
  const T = ROLLEN_TIER[sp.tier] || {};
  if (sp.art === 'tier') return T[r] || ROLLEN_TIER.allein[r] || ROLLEN[r];
  return (sp.art === 'reiter' && TIERROLLEN.includes(r) ? T[r] : (ROLLEN_VOLK[sp.volk] || {})[r]) || ROLLEN[r];
}
/** Palette zum Austauschen eines Filaments; gesperrt: schon belegte Farben. */
function malePalette(P, jetzt, gesperrt, nimm) {
  P.hidden = false;
  P.innerHTML = PALETTE.map((c) => `<button data-id="${c.id}" aria-pressed="${c.id === jetzt}" ${gesperrt.includes(c.id) && c.id !== jetzt ? 'disabled' : ''}><i style="--c:${c.color}"></i>${esc(c.label)}</button>`).join('')
    + `<label><i></i>Andere Farbe<input type="color" value="${farbeVon(jetzt).color.toLowerCase()}"></label>`;
  P.querySelector('input').addEventListener('change', (e) => nimm(e.target.value));
}
function zeigeFarben() {
  const q = f(), { fil, rollen } = q.farben;
  $('faecher').innerHTML = fil.map((id, i) => { const c = farbeVon(id); return `<button class="fach" data-i="${i}" aria-expanded="${S.fach === i}"><i style="--c:${c.color}"></i>${esc(c.label)}</button>`; }).join('');
  if (S.fach === null) $('palette').hidden = true;
  else malePalette($('palette'), fil[S.fach], fil, (v) => { const i = S.fach; S.fach = null; aendere(() => { f().farben.fil[i] = v; }); });
  const da = rollenDa(q), zeile = (r) => { const n = rollenName(q.sp, r); return `<div class="rolle" data-r="${r}"><span>${esc(n)}</span>${fil.map((id, i) => `<button data-i="${i + 1}" aria-pressed="${rollen[r] === i + 1}" aria-label="${esc(n + ': ' + farbeVon(id).label)}"><i style="--c:${farbeVon(id).color}"></i></button>`).join('')}</div>`; };
  const abschnitt = (titel, liste) => (liste.length ? `<p class="rollen-titel">${esc(titel)}</p>${liste.map(zeile).join('')}` : '');
  $('rollen').innerHTML = q.sp.art === 'reiter' ? abschnitt('Reiter', da.filter((r) => !TIERROLLEN.includes(r) && !BASEROLLEN.includes(r))) + abschnitt(TIERE[q.sp.tier].label, da.filter((r) => TIERROLLEN.includes(r))) + abschnitt('Base', da.filter((r) => BASEROLLEN.includes(r))) : da.map(zeile).join('');
}

function zeigeTrupp() {
  $('truppliste').innerHTML = S.p.figuren.map((v, i) => `<div class="mann ${i === S.aktiv ? 'an' : ''}" data-i="${i}"><canvas></canvas><div class="wer"><input type="text" maxlength="40" value="${esc(v.name)}" aria-label="Name der Figur">
    <button class="bearbeiten" ${i === S.aktiv ? 'disabled' : ''}>${i === S.aktiv ? 'ausgewählt' : 'Bearbeiten'}</button></div>
    <div class="zahl"><button data-d="-1" aria-label="Eine weniger" ${v.anzahl < 2 ? 'disabled' : ''}>−</button><b>${v.anzahl}</b><button data-d="1" aria-label="Eine mehr">+</button></div>
    ${S.p.figuren.length > 1 ? '<button class="weg" aria-label="Figur entfernen"><svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg></button>' : ''}</div>`).join('');
}

function zeigeAlles(opt = {}) {
  document.body.dataset.bereich = S.p.bereich; druecke('bereich', S.p.bereich);
  $('btnZurueck').disabled = !S.alt.length;
  $('btnWuerfel').setAttribute('aria-label', zb() ? 'Zufällige Farben' : 'Zufällige Figur');
  for (const [id, v] of [['hersteller', S.p.hersteller], ['charge', S.p.charge], ['hersteller2', S.p.hersteller], ['charge2', S.p.charge]]) if (document.activeElement !== $(id)) $(id).value = v;
  $('charge').placeholder = $('charge2').placeholder = standardCharge();
  if (zb()) { S.zb.zeige(); return; }
  const q = f(), sp = q.sp;
  for (const g of Object.keys(GRUPPEN)) {
    druecke(g, sp[g === 'emblem2' ? 'emblem' : g]);
    for (const b of $(g).children) b.hidden = !geht(g, b.dataset.v, sp);
  }
  druecke('art', sp.art);
  for (const el of document.querySelectorAll('[data-art]')) el.hidden = !el.dataset.art.split(' ').includes(sp.art);
  for (const el of document.querySelectorAll('[data-nur]')) el.hidden = el.dataset.nur === 'geschirr' ? sp.tier === 'adler' : (NICHT[sp.volk] || {})[el.dataset.nur] === '*';
  $('deckeZeichen').hidden = sp.art !== 'tier' || sp.geschirr !== 'decke' || sp.tier === 'adler';
  $('tierTitel').textContent = sp.art === 'reiter' ? 'Reittier' : 'Tier';
  $('wuerfelText').textContent = sp.art === 'tier' ? 'Dieses Tier würfeln' : sp.art === 'reiter' ? 'Neu ausrüsten' : 'Dieses Volk würfeln';
  zeigeVorlagen();
  if ($('groesse').dataset.form !== q.base.form) { $('groesse').dataset.form = q.base.form; $('groesse').innerHTML = [[0, 'Passend'], ...groessenFuer(q.base.form).map((d) => [d, q.base.form === 'oval' ? `${d} × ${baseBreite('oval', d)}` : d])].map(([v, n]) => `<button data-v="${v}" aria-pressed="false">${n}</button>`).join(''); }
  $('btnSpiegel').setAttribute('aria-pressed', sp.gespiegelt);
  druecke('boden', q.base.boden); druecke('form', q.base.form); druecke('groesse', q.base.groesse); druecke('massstab', S.p.massstab);
  if (document.activeElement !== $('text')) $('text').value = q.base.text;
  $('rand').checked = q.base.rand; $('nummern').checked = S.p.nummern;
  $('passHinweis').textContent = sp.art === 'tier' ? '' : passend(sp).hinweise.join(' ');
  $('groesseHinweis').textContent = `${figurName(sp)} im Maßstab ${S.p.massstab} mm: rund ${fmt(figurHoehe(sp) * mmJeEinheit(S.p.massstab))} mm ${sp.art === 'tier' ? 'hoch' : 'bis zum Scheitel'}, passende Base ${baseName(q.base.form, baseGroesse({ ...q, base: { ...q.base, groesse: 0 } }, S.p.massstab))}.${S.p.massstab === 28 ? ' Bei 28 mm entfallen die kleinsten Farbflecken.' : ''}`;
  zeigeFarben();
  if (!opt.truppBleibt) zeigeTrupp();
  const n = S.p.figuren.reduce((s, v) => s + v.anzahl, 0);
  const sum = {
    1: `${q.name}`, 2: [GESICHTER[sp.gesicht], sp.kopf !== 'ohne' ? KOPFTEILE[sp.kopf] : geht('haar', '', sp) ? HAARE[sp.haar] : ''].filter(Boolean).join(', '),
    3: [WAFFEN[sp.waffe].label, sp.neben !== 'keine' ? NEBEN[sp.neben].label : '', HALTUNGEN[sp.haltung]].filter((x) => x && x !== 'Keine').join(', '),
    T: [TIERE[sp.tier].label, sp.pose !== 'steht' ? POSEN[sp.pose] : '', sp.geschirr !== 'nichts' && sp.tier !== 'adler' ? GESCHIRR[sp.geschirr] : ''].filter(Boolean).join(', '),
    4: q.farben.fil.map((id) => farbeVon(id).label).join(', '), 5: `${S.p.massstab} mm, ${BOEDEN[q.base.boden]}`, 6: n === 1 ? '1 Figur' : `${n} Figuren`,
  };
  for (const [i, t] of Object.entries(sum)) document.querySelector(`[data-sum="${i}"]`).textContent = t;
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
        const schritt = (m) => { $('busyText').textContent = m.step === 'Fertig' ? 'Rechne …' : `${m.step} …`; };
        if (zb()) { await S.zb.rechne(schritt); continue; }
        const e = await sende({ type: 'build', params: S.p, aktiv: S.aktiv }, [], schritt);
        const halten = !!S.erg; S.erg = e; if (zb()) { S.nochmal = true; continue; }
        if (!S.nochmal) { zeigeErgebnis(); zeigeSicht(halten); }
      } while (S.nochmal);
    } catch (e) { melde('Fehler beim Rechnen: ' + e.message, true); } finally { clearTimeout(spaet); $('busy').hidden = true; S.rechnet = false; }
  }, warte);
}
const hm = (s) => (s >= 3570 ? `${Math.floor((s + 30) / 3600)} h ${Math.round(((s + 30) % 3600) / 60 - 0.5)} min` : `${Math.round(s / 60)} min`);

/** Ergebnis-Tafel, Fußzeile und Farbliste – für Figuren und Zubehör gleich. */
function zeigeWerte({ zeilen, warnungen, bau, titel, rw, farben }) {
  $('stats').innerHTML = zeilen.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
  $('warns').innerHTML = warnungen.map((w) => `<li>${esc(w)}</li>`).join('');
  $('bau').innerHTML = bau.map((w) => `<li>${esc(w)}</li>`).join('');
  $('ergebnis').hidden = false; $('btnLaden').disabled = false;
  $('fussTitel').textContent = titel; $('fussText').textContent = `ca. ${hm(rw.zeit)} · ${rw.material} g`;
  $('legende').innerHTML = farben.map((id) => { const c = farbeVon(id); return `<span><i class="spule" style="--c:${c.color}"></i>${esc(c.label)}</span>`; }).join('');
}
function zeigeErgebnis() {
  const e = S.erg, a = e.figuren[Math.min(S.aktiv, e.figuren.length - 1)], m = a.meta, n = e.figuren.reduce((s, g) => s + g.anzahl, 0), rw = e.rw, sw = rw.platten.map((p) => p.wechsel);
  const zeilen = [
    [a.name, `${fmt(m.hoehe)} mm hoch, ${fmt(m.breite)} mm breit, ${fmt(e.T)} mm dick`],
    ['Base', `${baseName(m.form, m.D)}, ${fmt(e.T)} mm hoch, zum Stecken`],
    ['Platten', e.platten.length === 1 ? `1 mit ${n === 1 ? 'einer Figur' : `${n} Figuren`}` : `${e.platten.length} (je höchstens 4 Filamente)`],
    ['Farbwechsel', sw.join(' + ')],
    ['Material', `ca. ${rw.material} g, davon ${fmt(rw.platten.reduce((s, p) => s + p.abfall, 0))} g Spülabfall`],
    ['Druckzeit', `ca. ${hm(rw.zeit)}`],
  ];
  zeigeWerte({ zeilen, warnungen: [...e.warnungen, ...e.probleme.map((x) => 'Prüfung: ' + x)], bau: e.zusammenbau, titel: n === 1 ? a.name : `Trupp mit ${n} Figuren`, rw, farben: [...new Set(f().farben.fil)].filter((id) => e.filamente.some((x) => x.id === id)) });
  const p0 = rw.platten[0], zehn = Math.round((p0.fest / 10 + p0.zeit - p0.fest) / 60);
  const ein = rw.platten.length === 1 && n === 1 ? `Farbwechsel fallen je Platte an, nicht je Figur: Diese Figur allein braucht rund ${Math.round(p0.zeit / 60)} min, zehn davon auf einer Platte nur etwa ${zehn} min je Stück.` : e.platten.length > 1 ? `Zusammen sind es mehr als vier Farben, deshalb ${e.platten.length} Platten. Mit gleichen Filamenten passt alles auf weniger.` : `Alle ${n} Figuren teilen sich ${sw[0]} Farbwechsel – im Schnitt ${Math.round(rw.zeit / 60 / n)} min je Figur.`;
  $('truppHinweis').textContent = ein;
}

function zeigeSicht(halten = true) {
  if (zb()) { S.zb.zeigeSicht(halten); return; }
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
  if (zb() ? !S.zb.erg : !S.erg) return;
  $('busyText').textContent = 'Datei wird geschrieben …'; $('busy').hidden = false;
  try {
    if (zb()) await S.zb.hole(art, lade);
    else if (art === '3mf') {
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
/** Übliche Form der Base: Reiter und Vierbeiner stehen auf einer länglichen, alle anderen auf einer runden. */
const uebliche = (sp) => (sp.art === 'fuss' || (sp.art === 'tier' && sp.tier === 'adler') ? 'rund' : 'oval');
const neueBase = (q, sp) => (q.base.form === uebliche(q.sp) && uebliche(sp) !== q.base.form ? { ...q.base, form: uebliche(sp), groesse: 0 } : q.base);
/**
 * Volk, Tier oder Art wechseln: Selbst gewählte Filamente bleiben (die Hautfarbe kommt vom neuen Volk), Standardfarben und
 * Zuordnung kommen von der neuen Figur; Unpassendes geht auf den Standard zurück.
 */
function wechsle(neu) {
  const q = f(), sp = { ...q.sp, ...neu };
  if (neu.art === 'reiter') { if (VOELKER[sp.volk].gross) sp.volk = 'ork'; if (!TIERE[sp.tier].reit) sp.tier = 'pferd'; if (sp.geschirr === 'nichts' || sp.geschirr === 'halsband') sp.geschirr = 'sattel'; if (sp.haltung === 'wache') sp.haltung = 'bereit'; }
  if (neu.art === 'tier' && q.sp.art === 'fuss') sp.geschirr = 'nichts';
  for (const [g, std] of [['gesicht', 'grimmig'], ['bart', 'kein'], ['kopf', 'ohne']]) if (!geht(g, sp[g], sp)) sp[g] = std;
  const alt = standardFarben(q.sp), std = standardFarben(sp), haut = sp.art !== 'tier' && (sp.volk !== q.sp.volk || q.sp.art === 'tier') ? 1 : -1;
  const fil = q.farben.fil.map((c, i) => (c === alt.fil[i] || i === haut ? std.fil[i] : c));
  fil.forEach((c, i) => { if (fil.indexOf(c) !== i) fil[i] = std.fil.find((x) => !fil.includes(x)) || PALETTE.map((p) => p.id).find((x) => !fil.includes(x)); });
  // Reitet dieselbe Figur auf einem anderen Tier, bleibt ihre eigene Farbzuordnung
  const rollen = sp.art !== 'tier' && q.sp.art !== 'tier' && sp.volk === q.sp.volk ? { ...q.farben.rollen } : { ...std.rollen };
  if (sp.art === 'reiter') Object.assign(rollen, tierRollen(sp.tier, fil, rollen));
  const bekannt = q.name === figurName(q.sp) || [...Object.values(VOELKER), ...VORLAGEN].some((v) => v.label === q.name);
  S.p.figuren[S.aktiv] = { ...q, name: bekannt ? figurName(sp) : q.name, sp, farben: { fil, rollen }, base: neueBase(q, sp) };
}
/** Andere Figur an derselben Stelle: Anzahl, Schrift und selbst gewählte Base bleiben. */
const ersetze = (v) => { const q = f(); S.p.figuren[S.aktiv] = { ...v, anzahl: q.anzahl, base: { ...v.base, text: q.base.text, form: neueBase(q, v.sp).form, groesse: 0 } }; };

function verdrahte() {
  $('ver').textContent = VERSION;
  // Hilfe: Anleitung im Repository, auch nach einer Umbenennung
  const m = location.hostname.match(/^([\w-]+)\.github\.io$/), teil = location.pathname.split('/')[1];
  if (m && teil) $('hilfe').href = `https://github.com/${m[1]}/${teil}#readme`; else $('hilfe').hidden = true;

  for (const g of Object.keys(GRUPPEN)) $(g).addEventListener('click', (e) => { const b = e.target.closest('.opt'); if (!b) return; aendere(() => { if (g === 'volk' || g === 'tier') wechsle({ [g]: b.dataset.v }); else f().sp[g === 'emblem2' ? 'emblem' : g] = b.dataset.v; }); });
  $('vorlagen').addEventListener('click', (e) => { const b = e.target.closest('.opt'); if (!b) return; aendere(() => ersetze(ausVorlage(b.dataset.v))); });
  const segment = (id, fn) => $(id).addEventListener('click', (e) => { const b = e.target.closest('button[data-v]'); if (b) aendere(() => fn(b.dataset.v)); });
  segment('massstab', (v) => { S.p.massstab = +v; });
  segment('boden', (v) => { f().base.boden = v; }); segment('form', (v) => { f().base.form = v; f().base.groesse = 0; }); segment('art', (v) => { if (v !== f().sp.art) wechsle({ art: v }); });
  segment('bereich', (v) => { S.p.bereich = v; if (klein()) window.scrollTo({ top: 0 }); }); segment('groesse', (v) => { f().base.groesse = +v; });
  $('rand').addEventListener('change', (e) => aendere(() => { f().base.rand = e.target.checked; }));
  $('nummern').addEventListener('change', (e) => aendere(() => { S.p.nummern = e.target.checked; }));
  for (const [id, fn] of [['text', (v) => { f().base.text = v; }], ['hersteller', (v) => { S.p.hersteller = v; }], ['charge', (v) => { S.p.charge = v; }], ['hersteller2', (v) => { S.p.hersteller = v; }], ['charge2', (v) => { S.p.charge = v; }]]) {
    let u = null; $(id).addEventListener('input', (e) => { clearTimeout(u); u = setTimeout(() => aendere(() => fn(e.target.value)), 350); });
  }
  const spiegeln = () => aendere(() => { f().sp.gespiegelt = !f().sp.gespiegelt; });
  $('btnSpiegel').addEventListener('click', spiegeln);
  // Würfeln bleibt bei der gewählten Art; gleich: auch Volk und Tier bleiben
  const wuerfel = (gleich) => aendere(() => { const { art, volk, tier } = f().sp; ersetze(art === 'tier' ? wuerfelTier(gleich ? tier : null) : art === 'reiter' ? wuerfelReiter(gleich ? volk : null, gleich ? tier : null) : wuerfeln(gleich ? volk : null)); });
  $('btnWuerfel').addEventListener('click', () => { if (zb()) { S.zb.wuerfle(); return; } if (S.sicht === 'platte') S.sicht = 'figur'; wuerfel(false); });
  $('btnWuerfel2').addEventListener('click', () => wuerfel(true));

  // Farben
  $('faecher').addEventListener('click', (e) => { const b = e.target.closest('.fach'); if (!b) return; S.fach = S.fach === +b.dataset.i ? null : +b.dataset.i; zeigeFarben(); });
  $('palette').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; const i = S.fach; S.fach = null; aendere(() => { f().farben.fil[i] = b.dataset.id; }); });
  $('rollen').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; aendere(() => { f().farben.rollen[b.closest('.rolle').dataset.r] = +b.dataset.i; }); });
  $('btnFarbStandard').addEventListener('click', () => { S.fach = null; aendere(() => { f().farben = standardFarben(f().sp); }); });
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
  $('btnNeu').addEventListener('click', () => { aendere(() => { const v = wuerfelAlles(); S.p.figuren.push(v); S.aktiv = S.p.figuren.length - 1; }); sicht('trupp'); });
  $('btnKopie').addEventListener('click', () => { aendere(() => { const q = structuredClone(f()); q.anzahl = 1; S.p.figuren.push(q); S.aktiv = S.p.figuren.length - 1; }); sicht('trupp'); });

  // Ansicht
  $('ansicht').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) sicht(b.dataset.v); });
  $('btnWenden').addEventListener('click', () => S.buehne.wenden());
  $('btnMitte').addEventListener('click', () => S.buehne.einpassen(zb() ? S.zb.sicht : S.sicht));
  $('btnZurueck').addEventListener('click', zurueck);
  new ResizeObserver(() => { if (S.sicht === 'flach' && S.erg) maleFlach(); }).observe($('flach').parentElement);

  // Dateien
  $('btnLaden').addEventListener('click', () => hole('3mf')); $('dl3mf').addEventListener('click', () => hole('3mf')); $('dlStl').addEventListener('click', () => hole('stl')); $('dlRep').addEventListener('click', () => hole('txt'));
  $('btnSave').addEventListener('click', () => lade(new TextEncoder().encode(JSON.stringify({ generator: 'Figurengenerator', version: VERSION, projekt: S.p }, null, 2)), `${zb() ? `Zubehoer_${safeName(S.zb.name())}` : `Figuren_${safeName(S.p.figuren.length > 1 ? 'Trupp' : f().name)}`}_Einstellungen.json`, 'application/json'));
  $('fileLoad').addEventListener('change', async (e) => {
    const d = e.target.files[0]; if (!d) return;
    try { const o = JSON.parse(await d.text()); if (!(o.projekt || o).figuren) throw new Error('keine Figuren enthalten'); aendere(() => { S.p = normalize(neueNamen(o.projekt || o)); S.aktiv = 0; }); melde('Einstellungen geladen.'); } catch (err) { melde('Diese Datei passt nicht: ' + err.message, true); }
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
    if (d.id === 'st1') zeigeVorlagen(); if (d.id === 'zs3') S.zb.maleZeichen();
    if (!S.bereit || !klein()) return;
    for (const o of document.querySelectorAll(zb() ? '.step.nur-zubehoer[open]' : '.step.nur-figuren[open]')) if (o !== d) o.open = false;
    setTimeout(() => d.firstElementChild.scrollIntoView({ block: 'start', behavior: 'smooth' }), 40);
  });
}
function sicht(v) { const neu = S.sicht !== v; S.sicht = v; zeigeSicht(!neu); }

laden(); baueKacheln();
S.zb = new Zubehoer({ S, $, esc, hm, klein, aendere, melde, sende, malePalette, zeigeWerte, druecke });
verdrahte();
S.buehne = new Buehne($('three'));
neuerWorker();
zeigeAlles(); rechne(0);
window.__fg = S; // für Tests
setTimeout(() => { S.bereit = true; }, 300);
