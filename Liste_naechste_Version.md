# Liste für die nächste Version

Wünsche und offene Punkte. Neue Wünsche aus dem Chat hier und im Wissensspeicher (Dokument 20) eintragen.

## Wünsche von Lennart (21./22.12.2026) – umgesetzt in 1.0

- Figurengenerator für Tabletop-Spiele, allgemein, an keine Lizenz angelehnt; Orks, Elfen usw. zur Auswahl, Farben und Waffen anpassbar.
- Flache Figuren mit Dicke, die von allein stehen, dazu eine runde Base.
- Übliche Tabletop-Größen, dazu größere Figuren; vereinfachte Darstellung (Comic oder Pixel), damit es gut druckbar bleibt.
- Farbige Rückansicht.

## Offen (Stand 22.12.2026)

1. **Probedruck und Bambu Studio:** eine Projektdatei öffnen und slicen, dann eine Probeplatte in 32 mm drucken – am einfachsten Ork, Skelett und Goblin mit denselben vier Filamenten Schwarz, Grün, Marineblau und Weiß (die stecken für die Stadtkarten ohnehin im AMS), rund 1 h 20 min. Prüfen: Sitz im Schlitz (Spiel 0,2 mm, Klemmrippen 0,3 mm), Standfestigkeit, Deckkraft von Weiß und Beige auf dem schwarzen Kern (0,6 mm), ob kleine Teile in der ersten Schicht haften (Pupillen, Nasenlöcher, Augenweiß), Lesbarkeit von Name und Unterseite. Danach die Werte in `js/params.js` (`DRUCK`) und die Zeitformel in `js/export.js` (`FLUSS`, `TEIL_S`) anpassen.
2. **Falls die feinen Teile ausreißen** (bei den Untersetzern war das ein Thema): `MIN` und `konturBreite` in `js/umriss.js` von 0,5 auf 0,6 mm und mehr anheben oder 40 mm als Standard nehmen.
3. **Echtes Handy:** Seite auf iPhone (Safari) und Android (Chrome) ausprobieren.
4. **Spielzeug-Frage** vor einem Verkauf klären (Wissensspeicher 03 und 15).

## Ideen

- **Mehr Völker und Berufe:** Zentaur, Drache als große Figur, Untote mit Rüstung, Tiere als Begleiter (Wolf, Bär, Adler), Stadtwache, Händlerin, Pirat.
- **Reittiere** und breite Figuren auf ovaler oder 60 × 35-mm-Base.
- **Geländeteile im selben Stil:** Bäume, Mauern, Fässer, Truhen, Torbogen – flach zum Hinstellen.
- **Spielhilfen:** Zustands-Ringe für die Base, Lebenspunkte als kleine Marken, Aufbewahrungsschiene für einen ganzen Trupp.
- **Spielfiguren-Set** mit gleichen Umrissen in sechs Farben, z. B. für Brettspiele.
- **Eigenes Zeichen** als Bild (SVG) für Schild und Banner – nur mit Hinweis auf fremde Rechte.
- **Magnet-Tasche** in der Unterseite der Base (z. B. 5 × 2 mm); Magnete sind bei Spielzeug heikel, deshalb erst nach der Spielzeug-Frage.
- **Aufnahme in den Generator 3D-Shop** (Liste `quellcode/gemeinsam/produkte.js`) und ggf. Kundenversion (Wissensspeicher 13, 14). Aufbau und Gestaltung der Seite sind schon darauf ausgelegt.
