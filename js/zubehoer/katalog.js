// katalog.js – Zubehör im Generator: was es gibt, welche Farben, Zeichen, Schriften und Stückzahlen wählbar sind.
// Reine Daten ohne Geometrie: Die Oberfläche liest sie direkt, gerechnet wird in bauen.js.
import { EMBLEME } from '../figur/embleme.js';
import { farbeVon } from '../params.js';

export const ZB_GRUPPEN = { wuerfel: 'Würfeltürme und Behälter', gelaende: 'Gelände', helfer: 'Spielhilfen' };

// Filamente, die zu einem Baustoff passen – daraus wählt „Würfeln“
const STEIN = ['grau', 'grau', 'beige', 'weiss', 'terrakotta', 'eisblau', 'braun'], TUCH = ['rotbasic', 'marineblau', 'dunkelgruen', 'gelb', 'magenta', 'nachtblau', 'tuerkis', 'terrakotta'], LAUB = ['dunkelgruen', 'gruen', 'bambusgruen', 'terrakotta', 'gelb'],
  HOLZ = ['braun', 'braun', 'terrakotta', 'beige', 'grau'], HELL = ['beige', 'weiss', 'gelb', 'eisblau'], LICHT = ['gelb', 'weiss', 'tuerkis', 'eisblau', 'rotbasic'];
/** Farbrolle: Name, Farbe in der Zeichnung (zugleich Standardfilament) und passende Filamente. */
const R = (label, std, gut) => ({ label, std, gut });
const KONTUR = R('Kontur und Kern', 'schwarz', ['schwarz']);
const TURM = ['Die drei Rampen in die Nuten der linken Seitenwand stecken, glatte Seite nach oben. Rampe 3 ist die längste mit den zwei Keilen; die schmale Zunge zeigt nach vorn.', 'Rechte Seitenwand dagegensetzen, dann die Vorderwand von vorn (die Zunge geht durchs Tor) und die Rückwand von hinten aufstecken.', 'Alles zusammen von oben in den Hof stecken und Krone oder Dach aufsetzen. Innen sind 60 × 60 mm Platz, für Würfel bis 25 mm.'];
const DECKUNG = ['Aufsteller von oben in die längliche Base drücken. Sie sind so dick wie die Figuren und klemmen genauso.'];

/**
 * label, gruppe, was (ein Satz), datei, rollen, dazu je nach Teil: zeichen (Feldname), text { label, max, std },
 * groesse { label, werte }, reihen, laenge, stueck { Name: Anzahl }, bau (Zusammenbau), sicht (Blickrichtung der Vorschau).
 */
export const ZUBEHOER = {
  wachturm: { label: 'Wachturm', gruppe: 'wuerfel', was: 'Würfelturm mit Zinnen: oben hinein, unten rollen die Würfel in den Hof.', datei: 'Wuerfelturm_Wachturm', rollen: { stein: R('Mauern', 'grau', STEIN), banner: R('Banner', 'rotbasic', TUCH), efeu: R('Efeu', 'dunkelgruen', LAUB) }, zeichen: 'Zeichen auf dem Banner', bau: TURM },
  drache: { label: 'Drachenschlund', gruppe: 'wuerfel', was: 'Würfelturm als Drachenkopf: Die Würfel rollen aus dem Maul.', datei: 'Wuerfelturm_Drachenschlund', rollen: { haut: R('Schuppen', 'rotbasic', ['rotbasic', 'dunkelgruen', 'marineblau', 'bambusgruen', 'nachtblau', 'magenta', 'grau']), horn: R('Hörner und Zähne', 'beige', HELL), auge: R('Augen', 'gelb', LICHT) }, bau: TURM },
  taverne: { label: 'Taverne', gruppe: 'wuerfel', was: 'Würfelturm als Fachwerkhaus mit Ziegeldach und Vorplatz.', datei: 'Wuerfelturm_Taverne', rollen: { putz: R('Putz', 'beige', ['beige', 'weiss', 'eisblau', 'grau']), holz: R('Fachwerk und Dielen', 'braun', ['braun', 'terrakotta', 'dunkelgruen']), licht: R('Fenster und Schild', 'gelb', LICHT), dach: R('Dach', 'rotbasic', ['rotbasic', 'terrakotta', 'grau', 'marineblau', 'dunkelgruen']) }, text: { label: 'Name der Taverne', hilfe: 'Schild über dem Tor, leer: ohne', max: 14, std: '' }, bau: TURM },
  wappenbox: { label: 'Wappenbox', gruppe: 'wuerfel', was: 'Box in Schildform für einen Satz aus sieben Würfeln.', datei: 'Wappenbox', rollen: { links: R('Linkes Feld', 'rotbasic', TUCH), rechts: R('Rechtes Feld und Rand', 'grau', STEIN), zeichen: R('Zeichen und Namensband', 'beige', HELL) }, zeichen: 'Zeichen auf dem Deckel', text: { label: 'Name auf dem Deckel', hilfe: 'leer: ohne Band', max: 16, std: '' }, sicht: 'oben', bau: ['Der Deckel rastet ein. Links und rechts sind Griffmulden zum Abheben.'] },
  fass: { label: 'Würfelfass', gruppe: 'wuerfel', was: 'Fass mit Schraubdeckel für einen Würfelsatz.', datei: 'Wuerfelfass', rollen: { holz: R('Holz', 'braun', HOLZ), zeichen: R('Zeichen', 'beige', HELL) }, zeichen: 'Zeichen auf dem Deckel', sicht: 'schraeg', bau: ['Deckel aufschrauben: Das Gewinde hat zwei Gänge, eine halbe Drehung reicht fast.'] },
  arena: { label: 'Würfelarena', gruppe: 'wuerfel', was: 'Würfelteller mit Mauer und Ecktürmen.', datei: 'Wuerfelarena', rollen: { stein: R('Stein', 'grau', STEIN), ring: R('Ring und Feld', 'rotbasic', TUCH), zeichen: R('Zeichen', 'beige', HELL) }, zeichen: 'Zeichen in der Mitte', sicht: 'oben', bau: ['Ein Teil, sofort fertig.'] },
  kerker: { label: 'Würfelkerker', gruppe: 'wuerfel', was: 'Zelle für Würfel, die schlecht würfeln.', datei: 'Wuerfelkerker', rollen: { stein: R('Stein und Gitter', 'grau', STEIN), schild: R('Schild', 'beige', HELL), zeichen: R('Zeichen', 'rotbasic', TUCH) }, zeichen: 'Zeichen auf dem Deckel', text: { label: 'Schild auf dem Deckel', hilfe: 'leer: ohne Schild', max: 12, std: 'SCHULDIG' }, sicht: 'schraeg', bau: ['Würfel hinein, Deckel lose auflegen.'] },

  mauern: { label: 'Mauer-Baukasten', gruppe: 'gelaende', was: 'Mauern und Ruinen zum Zusammenstecken, Felder zu einem Zoll.', datei: 'Gelaende_Mauer-Baukasten', rollen: { stein: R('Stein', 'grau', STEIN), banner: R('Banner', 'rotbasic', TUCH), efeu: R('Efeu', 'dunkelgruen', LAUB) }, zeichen: 'Zeichen auf dem Banner', stueck: { 'Mauer mit Banner': 2, Torbogen: 1, 'Ruine mit Fenster': 1, 'Ruine, eingestürzt': 1, 'Niedrige Mauer': 2, 'Strebepfeiler A': 2, 'Strebepfeiler B': 4, Bodenplatte: 4 }, sicht: 'schraeg', bau: ['Jede Mauer hat an einem Ende einen Schlitz von oben, am anderen einen von unten. Zwei Mauern im rechten Winkel ineinanderschieben; vier ergeben einen Raum, in den eine Bodenplatte passt.', 'Einzelne Mauern stehen mit Strebepfeilern: B kommt von oben auf den oben offenen Schlitz, A unter den unten offenen. Die niedrige Mauer braucht zweimal B.'] },
  baeume: { label: 'Steckbäume', gruppe: 'gelaende', was: 'Tanne, Eiche und toter Baum aus je zwei gekreuzten Platten.', datei: 'Gelaende_Steckbaeume', rollen: { laub: R('Laub und Wiese', 'dunkelgruen', LAUB), stamm: R('Stamm und Erde', 'braun', HOLZ), tot: R('Toter Baum', 'grau', ['grau', 'beige', 'weiss']) }, stueck: { Tanne: 1, Eiche: 1, 'Toter Baum': 1 }, bau: ['Platte 1 und 2 über Kreuz ineinanderschieben, dann in die runde Base drücken.'] },
  lager: { label: 'Deckung „Lager“', gruppe: 'gelaende', was: 'Fässer, Kisten, Truhe, Palisade, Feuer und Wegweiser.', datei: 'Gelaende_Deckung_Lager', rollen: { holz: R('Holz und Erde', 'braun', HOLZ), gold: R('Gold und Beschläge', 'gelb', ['gelb', 'weiss', 'beige']), feuer: R('Feuer', 'rotbasic', ['rotbasic', 'tuerkis', 'magenta', 'terrakotta']) }, stueck: { Fässer: 1, Kisten: 1, Schatztruhe: 1, Palisade: 1, Lagerfeuer: 1, Wegweiser: 1 }, bau: DECKUNG },
  ruinen: { label: 'Deckung „Alte Ruinen“', gruppe: 'gelaende', was: 'Grabsteine, Säulen, Kristalle und Brunnen.', datei: 'Gelaende_Deckung_Ruinen', rollen: { stein: R('Stein', 'grau', STEIN), gruen: R('Efeu, Gras und Dach', 'dunkelgruen', LAUB), kristall: R('Kristalle', 'tuerkis', ['tuerkis', 'magenta', 'gelb', 'eisblau', 'bambusgruen']) }, stueck: { Grabsteine: 1, Säulen: 1, Kristalle: 1, Brunnen: 1 }, bau: DECKUNG },
  huegel: { label: 'Stapelhügel', gruppe: 'gelaende', was: 'Drei Stufen aus Fels und Wiese zum Aufeinanderlegen.', datei: 'Gelaende_Stapelhuegel', rollen: { fels: R('Fels', 'grau', STEIN), wiese: R('Wiese', 'dunkelgruen', LAUB) }, stueck: { 'Hügel, Stufe 1': 1, 'Hügel, Stufe 2': 1, 'Hügel, Stufe 3': 1 }, sicht: 'schraeg', bau: ['Die Stufen lose aufeinanderlegen. Jede ist 12,8 mm hoch, zwei zusammen sind rund ein Zoll.'] },
  flaechen: { label: 'Geländeflächen', gruppe: 'gelaende', was: 'Teich, Waldboden und Lavafeld, flach zum Hinlegen.', datei: 'Gelaende_Flaechen', rollen: { wasser: R('Wasser', 'marineblau', ['marineblau', 'tuerkis', 'eisblau', 'kobaltblau', 'bambusgruen']), wiese: R('Wiese', 'dunkelgruen', LAUB), stein: R('Steine', 'grau', STEIN), lava: R('Lava', 'rotbasic', ['rotbasic', 'gelb', 'magenta', 'tuerkis']) }, stueck: { Teich: 1, Waldboden: 1, Lavafeld: 1 }, sicht: 'oben', bau: ['Flach auf den Tisch legen.'] },

  ringe: { label: 'Zustandsringe', gruppe: 'helfer', was: 'Ringe um die Base, die zeigen, was mit einer Figur los ist.', datei: 'Zustandsringe', rollen: { boese: R('Brennt, verflucht, markiert', 'rotbasic', ['rotbasic', 'magenta', 'terrakotta', 'gelb']), heil: R('Vergiftet, geheilt', 'gruen', ['gruen', 'bambusgruen', 'dunkelgruen']), schutz: R('Geschützt, betäubt, schläft', 'marineblau', ['marineblau', 'tuerkis', 'eisblau', 'kobaltblau']) }, groesse: { label: 'Für Bases mit', std: '32', werte: { 25: '25 mm', 32: '32 mm', 40: '40 mm', 50: '50 mm', 60: '60 mm', '60o': '60 × 35', '75o': '75 × 42', '90o': '90 × 52' } }, stueck: { brennt: 1, verflucht: 1, markiert: 1, vergiftet: 1, geheilt: 1, geschützt: 1, betäubt: 1, schläft: 1 }, sicht: 'oben', bau: ['Ring von oben um die Base legen, die Lasche mit dem Zeichen zeigt nach vorn.'] },
  marschblock: { label: 'Marschblock', gruppe: 'helfer', was: 'Platte mit Rillen: ganze Trupps ohne Base hineinstecken und zusammen bewegen.', datei: 'Marschblock', rollen: { stein: R('Pflaster', 'grau', STEIN) }, reihen: { label: 'Reihen', std: 2, werte: [1, 2, 3, 4] }, laenge: { label: 'Länge', std: 126, werte: [96, 126, 156, 186, 216] }, sicht: 'schraeg', bau: ['Figuren ohne Base in die Rillen stecken. Die Rillen sind für 3 mm dicke Figuren: zu Fuß bis zum Maßstab 40 mm, beritten bis 32 mm.'] },
  klingen: { label: 'Messschwert und Messdolch', gruppe: 'helfer', was: 'Maßstab in Zoll, 12 und 6 lang, Rückseite in Zentimetern.', datei: 'Messschwert_und_Messdolch', rollen: { klinge: R('Klinge', 'grau', ['grau', 'weiss', 'eisblau', 'beige']), gold: R('Knauf und Parierstange', 'gelb', ['gelb', 'rotbasic', 'marineblau', 'beige', 'tuerkis']), griff: R('Griff', 'braun', ['braun', 'rotbasic', 'dunkelgruen', 'nachtblau', 'magenta']) }, bau: ['Knauf an die Base legen: Von dort bis zur Spitze sind es genau 12 oder 6 Zoll.'] },
};
for (const z of Object.values(ZUBEHOER)) z.rollen.kontur = KONTUR;

/** Zeichen für Banner und Deckel: W20 oder ein Wappen. Kein Blitz (zu nah an der verbotenen Sigrune), keine Kreuze. */
export const ZB_ZEICHEN = ['w20', ...Object.keys(EMBLEME).filter((k) => k !== 'kein' && k !== 'blitz')];
export const zeichenName = (id) => (id === 'w20' ? 'W20' : EMBLEME[id].label);
export const STUECK_MAX = 9;

const sauber = (s, n) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').slice(0, n);
const farbeOk = (id) => /^#[0-9a-f]{6}$/i.test(id) || farbeVon(id).id === id;

/** Alle Einstellungen eines Zubehörs: Vorgaben, darüber das Gewählte. */
export function zbWerte(id, w0) {
  const Z = ZUBEHOER[id], w = w0 || {}, o = { farben: {} };
  for (const [r, q] of Object.entries(Z.rollen)) o.farben[r] = w.farben && farbeOk(w.farben[r]) ? w.farben[r] : q.std;
  if (Z.zeichen) o.zeichen = ZB_ZEICHEN.includes(w.zeichen) ? w.zeichen : 'w20';
  if (Z.text) o.text = w.text === undefined ? Z.text.std : sauber(w.text, Z.text.max);
  if (Z.groesse) o.groesse = Z.groesse.werte[w.groesse] ? String(w.groesse) : Z.groesse.std;
  for (const k of ['reihen', 'laenge']) if (Z[k]) o[k] = Z[k].werte.includes(+w[k]) ? +w[k] : Z[k].std;
  if (Z.stueck) { o.stueck = {}; for (const [k, n] of Object.entries(Z.stueck)) { const v = Math.round(+(w.stueck || {})[k]); o.stueck[k] = v >= 0 && v <= STUECK_MAX ? v : n; } if (!Object.values(o.stueck).some(Boolean)) o.stueck = { ...Z.stueck }; }
  return o;
}
/** Nur das, was von den Vorgaben abweicht – hält Links und Dateien kurz. */
function abweichung(id, w0) {
  const v = zbWerte(id), w = zbWerte(id, w0), o = {};
  for (const [k, x] of Object.entries(w)) {
    if (typeof x !== 'object') { if (x !== v[k]) o[k] = x; continue; }
    const d = Object.fromEntries(Object.entries(x).filter(([a, b]) => b !== v[k][a])); if (Object.keys(d).length) o[k] = d;
  }
  return o;
}
/** Zubehör-Teil eines Projekts prüfen: { id, werte: { id: Abweichungen } }. */
export function normZubehoer(z0) {
  const z = z0 || {}, werte = {};
  for (const id of Object.keys(ZUBEHOER)) { const a = z.werte && z.werte[id] ? abweichung(id, z.werte[id]) : {}; if (Object.keys(a).length) werte[id] = a; }
  return { id: ZUBEHOER[z.id] ? z.id : 'wachturm', werte };
}
/** Neue, stimmige Farben für ein Zubehör; alle verschieden. */
export function zbWuerfeln(id) {
  const Z = ZUBEHOER[id], weg = new Set(['schwarz']), farben = {};
  for (const [r, q] of Object.entries(Z.rollen)) { if (r === 'kontur') continue; const frei = q.gut.filter((f) => !weg.has(f)), f = frei.length ? frei[Math.floor(Math.random() * frei.length)] : q.std; farben[r] = f; weg.add(f); }
  return { ...farben, kontur: 'schwarz' };
}
/**
 * Farben aus vier vorhandenen Filamenten wählen: Jede Rolle bekommt das ähnlichste, möglichst jede ein anderes.
 * So lässt sich das Zubehör drucken, ohne die Spulen der Figur zu wechseln.
 */
export function zbAusFilamenten(id, fil, kontur) {
  const Z = ZUBEHOER[id], R = Object.keys(Z.rollen).filter((r) => r !== 'kontur'), frei = fil.filter((f) => f !== kontur), rgb = (f) => { const h = farbeVon(f).color; return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); };
  const weit = (a, b) => { const p = rgb(a), q = rgb(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }; let best = null, wenig = Infinity;
  const suche = (wahl) => {
    if (wahl.length < R.length) { for (const f of frei) suche([...wahl, f]); return; }
    const s = wahl.reduce((a, f, i) => a + weit(f, Z.rollen[R[i]].std), 0) + 1000 * (R.length - new Set(wahl).size); if (s < wenig) { wenig = s; best = wahl; }
  };
  suche([]);
  return { ...Object.fromEntries(R.map((r, i) => [r, best[i]])), kontur };
}
