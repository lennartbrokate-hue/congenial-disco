# Liste für die nächste Version

Wünsche und offene Punkte. Neue Wünsche aus dem Chat hier und im Wissensspeicher (Dokument 20) eintragen.

## Für die nächste Version

1. **Nur die Vorderseite farbig, Figuren kostensparend drucken** (Lennart, 23.12.2026) – als wählbare Möglichkeit neben der beidseitig farbigen Figur.
   - *Grob gerechnet* (Claude, Maßstab 32 mm, mit den Richtwerten des Generators):

     | Platte | jetzt | nur vorn farbig, Base ohne eigene Wechsel | dazu 2 statt 3 mm dick |
     |---|---|---|---|
     | 1 Ritterin | 47 min, 15 g | 37 min, 11 g | 33 min, 9 g |
     | 5 Orks | 2 h 20 min, 56 g | 2 h 05 min, 52 g | 1 h 40 min, 36 g |
     | 10 Goblins | 2 h 40 min, 48 g | 2 h 25 min, 44 g | 2 h 05 min, 31 g |

   - *Was das heißt:* Die einfarbige Rückseite halbiert die Farbwechsel (18 → 9). Bei einer einzelnen Figur merkt man das, auf einer vollen Platte spart es nur rund ein Zehntel der Zeit. Mehr bringt eine dünnere Figur.
   - *Vorschlag von Claude, noch nicht abgesprochen:* ein Schalter „Sparsam“. Rückseite schwarz, die Konturen als Rillen eingeprägt – das kostet keinen Wechsel. Die Base einfarbig oder mit der Farbe nach unten gedruckt: Ihre Farben liegen heute in denselben Schichten wie die Rückseite und kosten sonst drei Wechsel. Figur 2 mm dick, dazu ein schmalerer Schlitz.
   - *Noch offen:* Rückseite glatt oder mit Rillen? Halten 2 mm dicke Figuren im Schlitz, ohne dass etwas abbricht (erst nach dem Probedruck zu sagen)? Dieselbe Möglichkeit auch für Mauern, Bäume und Aufsteller beim Zubehör?

Dazu kommen die Ergebnisse des Probedrucks (unten, Punkt 1).

## Umgesetzt in 3.0 (23.12.2026)

1. **Tiere mit aufnehmen** (Lennart, 22.12.2026: „Beides“) – als eigene Figuren und als Reittiere mit Reiter.
   - Acht Tiere: Pferd, Wolf, Bär, Wildschwein, Hirsch, Löwe, Riesenspinne und Adler (der Adler nur als eigene Figur). Drei Haltungen, fünfmal Geschirr. Die Auswahl der Tiere hat Claude getroffen.
   - Jedes der neun kleinen Völker sitzt auf jedem Reittier; Troll, Minotaurus und Golem gehen nur zu Fuß. Im Sattel gibt es keine zweite Waffe und keine Haltung „Wache“.
   - Das Tier steht seitlich, der Oberkörper des Reiters schaut nach vorn. So passen Köpfe, Waffen und Rüstungen unverändert.
   - Neue längliche Base: 60 × 35, 75 × 42, 90 × 52, 105 × 70 und 120 × 92 mm.
2. **Zubehör in den Generator** (Lennart, 23.12.2026: „Füge dies auch dort im Generator hinzu mit wählbaren Farben etc.“) – alle 16 Teile aus dem Paket vom 22.12.2026 (Wissensspeicher 22) im neuen Bereich „Zubehör“. Wählbar sind alle Farben, W20 oder Wappen auf Bannern und Deckeln, Namen auf Wappenbox, Taverne und Kerker, Größe der Ringe, Maße des Marschblocks und die Stückzahl jedes Teils. „Filamente der Figur nehmen“ übernimmt die vier Spulen der Figur.

## Umgesetzt in 2.0 (22.12.2026)

1. **Waffen rutschen hinters Ohr** (Lennart, 22.12.2026) – behoben. Die Ohren lagen in der Zeichnung von vorn und von hinten über der Waffe. Jetzt liegen Ohren und Hörner auf beiden Seiten unter allem, was die Figur in den Händen hält (`ohr` und `waffe` an den Teilen, geprüft in `test/regeln_test.mjs` für alle Kombinationen).
2. **Weniger kindlich, kein Kinderspielzeug** (Lennart, 22.12.2026) – alle Völker, Rüstungen, Waffen und Zeichen neu gezeichnet im Stil A „Klare Kontur“, den Lennart aus drei Stilproben gewählt hat (Zweig `stilproben`). Mensch 4½, Ork gut 3 Köpfe hoch statt 2,7; Augen als Schlitze ohne Pupillen; kantige Umrisse; gedecktere Farben; Base ohne bunten Rand.
3. **Keine dünnen Linien** (Lennart, 22.12.2026) – dieselben Mindestmaße wie bei den Untersetzern (Wissensspeicher 09): 1,0 mm breit, Farbflecken 3 mm², Spitzen laufen kurz bis 0,5 mm aus. Bei 28 mm im selben Verhältnis 0,9 mm und 2,3 mm². Bisher waren es bei 32 mm rund 0,65 mm. Auch Fugen, Halme und Risse auf der Base sind jetzt 1,05 mm breit.
   - *Ausnahme:* Namen auf kleinen Bases. Bei 25 bis 32 mm Durchmesser ist nur Platz für 3,4 bis 4,6 mm hohe Schrift, die Striche sind dort 0,8 bis 1,0 mm breit. Die Schrift liegt oben auf der fertigen Base und muss nicht auf der Druckplatte haften.
4. **Pixel-Stil gestrichen** (Lennart, 22.12.2026). Links und Dateien aus Version 1.0 lassen sich weiter öffnen.

Dazu ohne eigenen Wunsch: beide Augen bleiben unter jeder Frisur und Kopfbedeckung frei, Zeichen heben sich immer vom Stoff ab, die Laterne hängt neben der Figur statt vor dem Bein, die Base wächst mit, wenn eine Figur breit steht.

## Wünsche von Lennart (21./22.12.2026) – umgesetzt in 1.0

- Figurengenerator für Tabletop-Spiele, allgemein, an keine Lizenz angelehnt; Orks, Elfen usw. zur Auswahl, Farben und Waffen anpassbar.
- Flache Figuren mit Dicke, die von allein stehen, dazu eine runde Base.
- Übliche Tabletop-Größen, dazu größere Figuren; vereinfachte Darstellung, damit es gut druckbar bleibt.
- Farbige Rückansicht.

## Offen (Stand 23.12.2026)

1. **Probedruck und Bambu Studio:** `Probeplatte_3.0.3mf` aus dem Chat vom 23.12.2026 öffnen, slicen und drucken. Sie ersetzt die Probeplatte 2.0 und die Zubehör-Probeplatte: Ritterin zu Fuß und zu Pferd, Ork, zwei Strebepfeiler und zwei Zustandsringe mit den vier Filamenten der Stadtkarten (Schwarz, Weiß, Marineblau, Grün); neu bauen mit `test/probeplatte.mjs`. Prüfen: Sitz im Schlitz (Spiel 0,2 mm, Klemmrippen 0,3 mm), auch auf der länglichen Base; Kreuzsteckung der Strebepfeiler; Ring um die 32-mm-Base; Standfestigkeit; Deckkraft von Weiß auf dem schwarzen Kern (0,6 mm); ob kleine Teile in der ersten Schicht haften (Augen, Hauer, Hände); Lesbarkeit der Unterseite. Danach die Werte in `js/params.js` (`DRUCK`) und `js/zubehoer/bau.js` (`SPIEL`), die Mindestmaße in `js/umriss.js` (`minBreite`, `minFleck`) und die Zeiten in `js/export.js` (`FLUSS`, `TEIL_S`) und `js/zubehoer/bauen.js` (`RICHT`) anpassen.
2. **Mindestmaße der Untersetzer:** Ändern sie sich nach Finns Testdruck (Wissensspeicher 09), hier nachziehen.
3. **Echtes Handy:** Seite auf iPhone (Safari) und Android (Chrome) ausprobieren.
4. **Spielzeug-Frage** vor einem Verkauf klären (Wissensspeicher 03 und 15).

## Hinweis für die anderen Generatoren

`offset2` in `js/lib/geo.js` (Clipper) konnte in seltenen Fällen eine ganze Farbfläche verschwinden lassen: Liegt unten an der Form ein Splitter ohne Fläche, läuft der Versatz verkehrt herum. Hier ist das seit 2.0 abgefangen (`versatzSicher`). Dieselbe Funktion ohne diese Absicherung steckt im Brückengenerator (`js/lib/geo.js`) und im Generator 3D-Shop (`quellcode/stadtkarte/src/core/geo.js`). Ob der Fehler dort je auftritt, ist nicht untersucht.

## Ideen

- **Mehr Völker und Berufe:** Zentaur, Drache als große Figur, Untote mit Rüstung, Stadtwache, Händlerin, Pirat.
- **Mehr Tiere:** Greif, Drache zum Reiten, Hund, Kamel, Raben als kleine Begleiter auf der Base der Figur.
- **Mehr Zubehör:** Figurenkassette für einen ganzen Trupp, Häuser und Dächer für den Mauer-Baukasten, Zielmarker mit Nummern, Lebenspunkte- und Rundenzähler, Schablonen für Kreise und Kegel, Spielleiterschirm (Wissensspeicher 22).
- **Spielfiguren-Set** mit gleichen Umrissen in sechs Farben, z. B. für Brettspiele – erst nach der Spielzeug-Frage.
- **Eigenes Zeichen** als Bild (SVG) für Schild, Banner und Deckel – nur mit Hinweis auf fremde Rechte.
- **Magnet-Tasche** in der Unterseite der Base (z. B. 5 × 2 mm); Magnete sind bei Spielzeug heikel, deshalb erst nach der Spielzeug-Frage.
- **Aufnahme in den Generator 3D-Shop** (Liste `quellcode/gemeinsam/produkte.js`) und ggf. Kundenversion (Wissensspeicher 13, 14). Aufbau und Gestaltung der Seite sind schon darauf ausgelegt.
