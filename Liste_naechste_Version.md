# Liste für die nächste Version

Wünsche und offene Punkte. Neue Wünsche aus dem Chat hier und im Wissensspeicher (Dokument 20) eintragen.

## Für die nächste Version

1. **Tiere mit aufnehmen** (Lennart, 22.12.2026) – beides: als eigene Figuren (wilde Tiere, Begleiter) und als Reittiere mit Reiter.
   - *Noch offen:* Welche Tiere?
   - *Vorschlag von Claude, noch nicht abgesprochen:* mit Wolf, Bär, Wildschwein, Pferd, Adler und Riesenspinne anfangen. Von der Seite gezeichnet erkennt man sie am besten, und die Rückseite ist dann dasselbe Bild gespiegelt. Reiter: Das Tier steht seitlich, der Oberkörper des Reiters ist zum Betrachter gedreht, dazu ein Bein an der Flanke. So lassen sich Köpfe, Waffen und Rüstungen der Völker weiterverwenden, und jedes Volk kann auf jedem Reittier sitzen. Fertige Vorlagen z. B. Ritterin auf Pferd, Goblin auf Wolf, Ork auf Wildschwein, Zwerg auf Bär – allgemeine Fantasy, nichts aus einem Spiel nachzeichnen.
   - *Was dafür nötig ist:* ein eigener Bauplan ohne Hände, Waffen und Rüstungen der Völker, dafür mit Haltung, Fellfarben und z. B. Sattel oder Halsband; eine ovale oder längliche Base (z. B. 60 × 35 mm), die gibt es noch nicht. Die Mindestmaße gelten genauso, also keine dünnen Beine und Schwänze.

Dazu kommen die Ergebnisse des Probedrucks (unten, Punkt 1).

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

## Offen (Stand 22.12.2026)

1. **Probedruck und Bambu Studio:** `Figuren_Probeplatte_2.0_32mm.3mf` aus dem Chat vom 22.12.2026 öffnen, slicen und drucken – Ritterin, Ork, Skelett und Goblin mit den vier Filamenten der Stadtkarten (Schwarz, Weiß, Marineblau, Grün). Prüfen: Sitz im Schlitz (Spiel 0,2 mm, Klemmrippen 0,3 mm), Standfestigkeit, Deckkraft von Weiß auf dem schwarzen Kern (0,6 mm), ob kleine Teile in der ersten Schicht haften (Augen, Hauer, Hände), Lesbarkeit von Name und Unterseite. Danach die Werte in `js/params.js` (`DRUCK`), die Mindestmaße in `js/umriss.js` (`minBreite`, `minFleck`) und die Zeitformel in `js/export.js` (`FLUSS`, `TEIL_S`) anpassen.
2. **Mindestmaße der Untersetzer:** Ändern sie sich nach Finns Testdruck (Wissensspeicher 09), hier nachziehen.
3. **Echtes Handy:** Seite auf iPhone (Safari) und Android (Chrome) ausprobieren.
4. **Spielzeug-Frage** vor einem Verkauf klären (Wissensspeicher 03 und 15).

## Hinweis für die anderen Generatoren

`offset2` in `js/lib/geo.js` (Clipper) konnte in seltenen Fällen eine ganze Farbfläche verschwinden lassen: Liegt unten an der Form ein Splitter ohne Fläche, läuft der Versatz verkehrt herum. Hier ist das seit 2.0 abgefangen (`versatzSicher`). Dieselbe Funktion ohne diese Absicherung steckt im Brückengenerator (`js/lib/geo.js`) und im Generator 3D-Shop (`quellcode/stadtkarte/src/core/geo.js`). Ob der Fehler dort je auftritt, ist nicht untersucht.

## Ideen

- **Mehr Völker und Berufe:** Zentaur, Drache als große Figur, Untote mit Rüstung, Stadtwache, Händlerin, Pirat.
- **Geländeteile im selben Stil:** Bäume, Mauern, Fässer, Truhen, Torbogen – flach zum Hinstellen.
- **Spielhilfen:** Zustands-Ringe für die Base, Lebenspunkte als kleine Marken, Aufbewahrungsschiene für einen ganzen Trupp.
- **Spielfiguren-Set** mit gleichen Umrissen in sechs Farben, z. B. für Brettspiele – erst nach der Spielzeug-Frage.
- **Eigenes Zeichen** als Bild (SVG) für Schild und Banner – nur mit Hinweis auf fremde Rechte.
- **Magnet-Tasche** in der Unterseite der Base (z. B. 5 × 2 mm); Magnete sind bei Spielzeug heikel, deshalb erst nach der Spielzeug-Frage.
- **Aufnahme in den Generator 3D-Shop** (Liste `quellcode/gemeinsam/produkte.js`) und ggf. Kundenversion (Wissensspeicher 13, 14). Aufbau und Gestaltung der Seite sind schon darauf ausgelegt.
