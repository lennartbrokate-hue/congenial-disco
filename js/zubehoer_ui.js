// zubehoer_ui.js – Bereich „Zubehör“ der Oberfläche: Auswahl, Farben, Zeichen, Schrift, Größen und Stückzahlen.
import { ZUBEHOER, ZB_GRUPPEN, ZB_ZEICHEN, STUECK_MAX, zeichenName, zbWerte, zbWuerfeln, zbAusFilamenten } from './zubehoer/katalog.js';
import { w20klein } from './zubehoer/muster.js';
import { EMBLEME } from './figur/embleme.js';
import { male } from './maler.js';
import { farbeVon, fmt } from './params.js';

export class Zubehoer {
  /** K: gemeinsame Bausteine der Seite (siehe app.js). */
  constructor(K) {
    this.K = K; this.erg = null; this.netze = null; this.sicht = 'bau'; this.rolle = null;
    this.baue(); this.verdrahte();
  }
  get id() { return this.K.S.p.zubehoer.id; }
  get Z() { return ZUBEHOER[this.id]; }
  werte(id = this.id) { return zbWerte(id, this.K.S.p.zubehoer.werte[id]); }
  name() { return this.Z.label; }
  /** Einstellungen des gewählten Zubehörs ändern. */
  setze(fn) { this.K.aendere(() => { const w = this.werte(); fn(w); this.K.S.p.zubehoer.werte[this.id] = w; }); }

  baue() {
    const { $, esc } = this.K, kachel = (id, inhalt, text) => `<button class="opt" data-v="${id}" aria-pressed="false">${inhalt}<span>${text}</span></button>`;
    $('zbListe').innerHTML = Object.entries(ZB_GRUPPEN).map(([g, t]) => `<p class="sublabel">${esc(t)}</p><div class="opts zbliste">${Object.entries(ZUBEHOER).filter(([, z]) => z.gruppe === g).map(([id, z]) => kachel(id, `<img src="bilder/zubehoer/${id}.webp" alt="" width="240" height="200" loading="lazy">`, esc(z.label))).join('')}</div>`).join('');
    $('zbZeichen').innerHTML = ZB_ZEICHEN.map((id) => kachel(id, '<canvas></canvas>', esc(zeichenName(id)))).join('');
  }

  // ------------------------------------------------------------------ Anzeige
  zeige() {
    const { $, esc, druecke } = this.K, Z = this.Z, w = this.werte();
    druecke('zbListe', this.id);
    // Farben
    if (this.rolle && !Z.rollen[this.rolle]) this.rolle = null;
    $('zbFarben').innerHTML = Object.entries(Z.rollen).map(([r, q]) => { const c = farbeVon(w.farben[r]); return `<button class="zbfarbe" data-r="${r}" aria-expanded="${this.rolle === r}"><i style="--c:${c.color}"></i><span>${esc(q.label)}<small>${esc(c.label)}</small></span></button>`; }).join('');
    if (this.rolle) this.K.malePalette($('zbPalette'), w.farben[this.rolle], [], (v) => this.nimmFarbe(v)); else $('zbPalette').hidden = true;
    const n = new Set(Object.values(w.farben)).size;
    $('zbFarbHinweis').textContent = `${n} Filamente. Auf jeder Druckplatte sind es höchstens vier; braucht ein Zubehör mehr, liegt es auf mehreren Platten.`;
    // Einstellungen: nur was es bei diesem Teil gibt
    const feld = (id, an) => { $(id).hidden = !an; return an; };
    if (feld('zbZeichenFeld', Z.zeichen)) { $('zbZeichenLabel').textContent = Z.zeichen; druecke('zbZeichen', w.zeichen); }
    if (feld('zbTextFeld', Z.text)) { $('zbTextLabel').textContent = Z.text.label; $('zbTextHilfe').textContent = Z.text.hilfe; $('zbText').maxLength = Z.text.max; if (document.activeElement !== $('zbText')) $('zbText').value = w.text; }
    const seg = (id, werte, jetzt) => { $(id).innerHTML = werte.map(([v, t]) => `<button data-v="${v}" aria-pressed="${String(v) === String(jetzt)}">${esc(t)}</button>`).join(''); };
    if (feld('zbGroesseFeld', Z.groesse)) { $('zbGroesseLabel').textContent = Z.groesse.label; seg('zbGroesse', Object.entries(Z.groesse.werte), w.groesse); }
    if (feld('zbReihenFeld', Z.reihen)) seg('zbReihen', Z.reihen.werte.map((v) => [v, v]), w.reihen);
    if (feld('zbLaengeFeld', Z.laenge)) seg('zbLaenge', Z.laenge.werte.map((v) => [v, v]), w.laenge);
    if (feld('zbStueckFeld', Z.stueck)) $('zbStueck').innerHTML = Object.entries(w.stueck).map(([k, v]) => `<div class="stueck ${v ? '' : 'aus'}" data-k="${esc(k)}"><span>${esc(k[0].toUpperCase() + k.slice(1))}</span><div class="zahl"><button data-d="-1" aria-label="${esc(k)}: eins weniger" ${v < 1 ? 'disabled' : ''}>−</button><b>${v}</b><button data-d="1" aria-label="${esc(k)}: eins mehr" ${v >= STUECK_MAX ? 'disabled' : ''}>+</button></div></div>`).join('');
    // Kurzfassungen in den Überschriften
    const S = { z1: Z.label, z2: [...new Set(Object.values(w.farben))].map((f) => farbeVon(f).label).join(', '), z3: [w.zeichen ? zeichenName(w.zeichen) : '', w.text ? `„${w.text}“` : '', w.groesse ? Z.groesse.werte[w.groesse] : '', w.reihen ? `${w.reihen} Reihen, ${w.laenge} mm` : '', w.stueck ? `${Object.values(w.stueck).reduce((a, b) => a + b, 0)} Stück` : ''].filter(Boolean).join(', ') };
    for (const [k, t] of Object.entries(S)) document.querySelector(`[data-sum="${k}"]`).textContent = t;
    requestAnimationFrame(() => this.maleZeichen());
  }
  maleZeichen() {
    const { $ } = this.K;
    if (!$('zs3').open || $('zbZeichenFeld').hidden || !this.K.S.p || this.K.S.p.bereich !== 'zubehoer') return;
    const fa = { fil: ['schwarz', 'nachtblau'], rollen: { linie: 1, stoff: 2 } };
    for (const b of $('zbZeichen').children) male(b.firstElementChild, [{ f: b.dataset.v === 'w20' ? w20klein(11.8, 2.2).flaechen : EMBLEME[b.dataset.v].f, r: 'stoff', l: 0 }], fa, [-14, -14, 14, 14]);
  }

  // ------------------------------------------------------------------ Rechnen und Ansicht
  async rechne(schritt) {
    const { S, sende } = this.K, e = await sende({ type: 'zbuild', params: S.p, habe: this.netze ? this.netze.key : null }, [], schritt);
    if (e.teile) this.netze = { key: e.key, teile: e.teile };
    const halten = !!this.erg; e.teile = this.netze.teile; this.erg = e;
    if (S.p.bereich !== 'zubehoer') { S.nochmal = true; return; }
    if (!S.nochmal) { this.zeigeErgebnis(); this.zeigeSicht(halten); }
  }
  zeigeErgebnis() {
    const e = this.erg, { hm, zeigeWerte } = this.K, sw = e.rw.platten.map((p) => p.wechsel);
    zeigeWerte({
      zeilen: [
        [ZUBEHOER[e.art].label, ZUBEHOER[e.art].was], ['Größe', e.masse], ['Druck', `${e.stueck === 1 ? '1 Teil' : `${e.stueck} Teile`} auf ${e.platten.length === 1 ? 'einer Platte' : `${e.platten.length} Platten`}, ohne Stützen und Kleber`],
        ['Farbwechsel', sw.join(' + ')], ['Material', `ca. ${e.rw.material} g, davon ${fmt(e.rw.platten.reduce((s, p) => s + p.abfall, 0))} g Spülabfall`],
        ['Druckzeit', `ca. ${hm(e.rw.zeit)}${e.platten.length > 1 ? ` (${e.rw.platten.map((p) => hm(p.zeit)).join(' + ')})` : ''}`],
      ],
      warnungen: [...e.hinweise, ...e.probleme.map((x) => 'Prüfung: ' + x)], bau: e.zusammenbau, titel: ZUBEHOER[e.art].label, rw: e.rw, farben: [...new Set(e.filamente.map((f) => f.id))],
    });
  }
  zeigeSicht(halten = true) {
    const { S, $, klein } = this.K;
    $('three').hidden = false; $('flach').hidden = true; $('btnWenden').hidden = this.sicht === 'zplatte'; $('btnMitte').hidden = false; $('legende').hidden = false;
    for (const b of $('ansichtZb').children) b.setAttribute('aria-pressed', b.dataset.v === this.sicht);
    if (this.erg) S.buehne.zeigeZubehoer(this.erg, (r) => farbeVon(this.erg.farben[r]).color, this.sicht, halten);
  }

  // ------------------------------------------------------------------ Dateien
  async hole(art, lade) {
    const { S, sende, melde } = this.K, d = this.erg.datei;
    if (art === '3mf') {
      S.buehne.zeigeZubehoer(this.erg, (r) => farbeVon(this.erg.farben[r]).color, 'bau', false);
      const thumbs = await S.buehne.bilder();
      this.zeigeSicht(false);
      lade((await sende({ type: 'zexport3mf', thumbs })).bytes, d + '.3mf', 'model/3mf');
      melde('Projektdatei geladen – in Bambu Studio mit „Projekt öffnen“ laden.');
    } else if (art === 'stl') lade((await sende({ type: 'zexportStl' })).bytes, d + '_STL.zip', 'application/zip');
    else lade(new TextEncoder().encode((await sende({ type: 'zreport' })).text), d + '_Pruefbericht.txt', 'text/plain');
  }

  // ------------------------------------------------------------------ Bedienung
  nimmFarbe(v) { const r = this.rolle; this.rolle = null; this.setze((w) => { w.farben[r] = v; }); }
  wuerfle() { this.rolle = null; if (this.sicht === 'zplatte') this.sicht = 'bau'; this.setze((w) => { w.farben = zbWuerfeln(this.id); }); }
  verdrahte() {
    const { $, S, klein } = this.K, knopf = (id, fn) => $(id).addEventListener('click', (e) => { const b = e.target.closest('button[data-v]'); if (b) fn(b.dataset.v); });
    knopf('zbListe', (v) => { this.rolle = null; this.K.aendere(() => { S.p.zubehoer.id = v; }); });
    knopf('zbZeichen', (v) => this.setze((w) => { w.zeichen = v; })); knopf('zbGroesse', (v) => this.setze((w) => { w.groesse = v; }));
    knopf('zbReihen', (v) => this.setze((w) => { w.reihen = +v; })); knopf('zbLaenge', (v) => this.setze((w) => { w.laenge = +v; }));
    knopf('ansichtZb', (v) => { const neu = this.sicht !== v; this.sicht = v; this.zeigeSicht(!neu); });
    $('zbFarben').addEventListener('click', (e) => { const b = e.target.closest('.zbfarbe'); if (!b) return; this.rolle = this.rolle === b.dataset.r ? null : b.dataset.r; this.zeige(); if (this.rolle && klein()) $('zbPalette').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    $('zbPalette').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) this.nimmFarbe(b.dataset.id); });
    $('zbStandard').addEventListener('click', () => { this.rolle = null; this.setze((w) => { w.farben = {}; }); });
    $('zbFigurFarben').addEventListener('click', () => { this.rolle = null; const q = S.p.figuren[S.aktiv].farben; this.setze((w) => { w.farben = zbAusFilamenten(this.id, q.fil, q.fil[q.rollen.linie - 1]); }); this.K.melde('Das Zubehör nutzt jetzt die vier Filamente der Figur.'); });
    let u = null; $('zbText').addEventListener('input', (e) => { clearTimeout(u); u = setTimeout(() => this.setze((w) => { w.text = e.target.value; }), 450); });
    $('zbStueck').addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (!b) return; const k = b.closest('.stueck').dataset.k; this.setze((w) => { w.stueck[k] = Math.max(0, Math.min(STUECK_MAX, w.stueck[k] + +b.dataset.d)); }); });
  }
}
