# Liste für die nächste Version

Wünsche und offene Punkte. Neue Wünsche aus dem Chat hier und im Wissensspeicher (Dokument 20) eintragen.

## Für die nächste Version

1. **Waffen rutschen hinters Ohr** (Lennart, 22.12.2026): Bei Figuren mit langen Ohren verschwindet die Waffe manchmal hinter dem Ohr.
   - *Ursache:* In der Vorderansicht liegen die Ohren über der Waffe (`z` 45 bei Elf und Goblin, sonst 39; Waffe 31,5, Hand 33). In der Rückansicht ist es genauso (`zb` 77 bzw. 39 gegen 31,5) – die Waffe steckt also von beiden Seiten gesehen hinter dem Ohr, und das sieht falsch aus.
   - *Betroffen* (nachgemessen im Maßstab 32 mm, mehr als 1,5 mm² verdeckt): vor allem der Goblin, bei 45 von 72 Kombinationen aus Haltung und Waffe oder Zweithand, im Angriff teils die halbe Waffe (Hackmesser 51 %). Elf bei 20 von 72, höchstens 9 % der Waffe. Bei den übrigen Völkern nur einzelne, meist Doppelaxt und Hammer, beim Troll auch die Armbrust.
   - *Lösungsidee, noch nicht ausprobiert:* In der Vorderansicht die Ohren knapp unter die Waffe legen (`kopfTeile` in `js/figur/koepfe.js`), hinten bleiben sie oben. Beim Goblin zusätzlich die Waffe weiter nach außen halten oder drehen (`haltung` in `js/figur/figur.js`), damit sich die Umrisse weniger überschneiden. Danach alle Völker, Haltungen und Waffen auf Kontaktbögen ansehen, auch mit Schulterplatten und Helmen.
2. **Weniger kindlich, kein Kinderspielzeug** (Lennart, 22.12.2026): Die Figuren sollen erwachsener wirken.
   - *Was heute kindlich wirkt* (Claudes Einschätzung): große Köpfe – Mensch und Ork sind 2,7 Köpfe hoch, der Goblin nur 2,0 –, runde Augen mit Pupillen, grinsende Münder, weiche Formen, bunte Farben.
   - *Richtung, noch nicht ausprobiert:* schlankere Proportionen (etwa 4 bis 5 Köpfe hoch), kantigere Umrisse, Augen als schmale Schlitze oder im Schatten von Helm und Kapuze, harte Schattenflächen wie bei einem Holzschnitt, gedecktere Standardfarben aus der Palette, kräftigere Posen.
   - *Zählt auch rechtlich:* Ein Hinweis „kein Spielzeug“ hilft nicht, wenn eine Figur wie Spielzeug aussieht; Produkte für Erwachsene sollen als solche gestaltet sein (Wissensspeicher 03, Abschnitt F). Die Frage an die IHK bleibt trotzdem offen.
   - *Vorgehen:* Der neue Stil betrifft alle Zeichnungen in `js/figur/`. Deshalb zuerst zwei, drei Stilproben an Ork und Ritterin zeigen, Lennart wählt aus, erst dann alle Völker umzeichnen.
   - *Stand 22.12.2026:* Drei Stilproben (A Klare Kontur, B Holzschnitt, C Zinnfigur) sind fertig und liegen mit Bild und Messwerten in `entwuerfe/stilproben/`. **Offen: Lennarts Auswahl.** Wunsch 3 ist in den Proben schon eingehalten.
3. **Keine dünnen Linien** (Lennart, 22.12.2026): dünne Linien usw. vermeiden.
   - *Heute* (gemessen an den 18 Vorlagen in 32 mm): Konturen 0,65 mm, Striche in Gesicht und Kleidung 0,66 mm, also je nur eine Druckbahn. Rund ein Viertel der schwarzen Innenflächen ist schmaler als 0,8 mm. Bei 40 mm sind Konturen und Striche gut 0,8 mm breit, nur noch 4 % sind schmaler. Im Umriss (Bogensehne, Pfeile, Schäfte) ist nichts schmaler als 1,0 mm.
   - *Ziel:* nichts unter 0,8 mm (zwei Bahnen), Konturen eher 1 mm, dünne Teile im Umriss kräftiger. Einzelheiten als Flächen statt als Striche zeichnen; Falten, Nieten, Haar- und Fellstriche weglassen oder zusammenfassen. Auch die Base durchsehen (Fugen, Grashalme, Schrift).
   - *Nur `MIN` und `konturBreite` in `js/umriss.js` hochzusetzen reicht voraussichtlich nicht:* Die Striche stehen fest in den Zeichnungen (meist 1,9 Einheiten), und bei dickeren Linien laufen die Gesichter zu. Deshalb zusammen mit Wunsch 2 umsetzen – weniger, größere und kantigere Flächen helfen beidem.
   - *Mindestmaße abgleichen:* Für die Untersetzer legt Auftrag 4 des Modellplans sie fest (Wissensspeicher 09 und 15, Punkt 41, am 22.12.2026 noch offen) – möglichst dieselben Werte nehmen.

## Wünsche von Lennart (21./22.12.2026) – umgesetzt in 1.0

- Figurengenerator für Tabletop-Spiele, allgemein, an keine Lizenz angelehnt; Orks, Elfen usw. zur Auswahl, Farben und Waffen anpassbar.
- Flache Figuren mit Dicke, die von allein stehen, dazu eine runde Base.
- Übliche Tabletop-Größen, dazu größere Figuren; vereinfachte Darstellung (Comic oder Pixel), damit es gut druckbar bleibt.
- Farbige Rückansicht.

## Offen (Stand 22.12.2026)

1. **Probedruck und Bambu Studio:** eine Projektdatei öffnen und slicen, dann eine Probeplatte in 32 mm drucken – am einfachsten Ork, Skelett und Goblin mit denselben vier Filamenten Schwarz, Grün, Marineblau und Weiß (die stecken für die Stadtkarten ohnehin im AMS), rund 1 h 20 min. Prüfen: Sitz im Schlitz (Spiel 0,2 mm, Klemmrippen 0,3 mm), Standfestigkeit, Deckkraft von Weiß und Beige auf dem schwarzen Kern (0,6 mm), ob kleine Teile in der ersten Schicht haften (Pupillen, Nasenlöcher, Augenweiß), Lesbarkeit von Name und Unterseite. Danach die Werte in `js/params.js` (`DRUCK`) und die Zeitformel in `js/export.js` (`FLUSS`, `TEIL_S`) anpassen.
2. **Feine Teile:** steht jetzt oben als Wunsch 3. Der Probedruck zeigt, ab welcher Breite Linien und Punkte sicher haften – den Wert dort übernehmen.
3. **Echtes Handy:** Seite auf iPhone (Safari) und Android (Chrome) ausprobieren.
4. **Spielzeug-Frage** vor einem Verkauf klären (Wissensspeicher 03 und 15).

## Ideen

- **Mehr Völker und Berufe:** Zentaur, Drache als große Figur, Untote mit Rüstung, Tiere als Begleiter (Wolf, Bär, Adler), Stadtwache, Händlerin, Pirat.
- **Reittiere** und breite Figuren auf ovaler oder 60 × 35-mm-Base.
- **Geländeteile im selben Stil:** Bäume, Mauern, Fässer, Truhen, Torbogen – flach zum Hinstellen.
- **Spielhilfen:** Zustands-Ringe für die Base, Lebenspunkte als kleine Marken, Aufbewahrungsschiene für einen ganzen Trupp.
- **Spielfiguren-Set** mit gleichen Umrissen in sechs Farben, z. B. für Brettspiele – erst nach der Spielzeug-Frage.
- **Eigenes Zeichen** als Bild (SVG) für Schild und Banner – nur mit Hinweis auf fremde Rechte.
- **Magnet-Tasche** in der Unterseite der Base (z. B. 5 × 2 mm); Magnete sind bei Spielzeug heikel, deshalb erst nach der Spielzeug-Frage.
- **Aufnahme in den Generator 3D-Shop** (Liste `quellcode/gemeinsam/produkte.js`) und ggf. Kundenversion (Wissensspeicher 13, 14). Aufbau und Gestaltung der Seite sind schon darauf ausgelegt.
