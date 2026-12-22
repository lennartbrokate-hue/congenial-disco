# Figurengenerator

Ein Programm im Browser, das **farbige Tabletop-Figuren zum Hinstellen** für den Bambu Lab P1S baut: Volk, Waffen, Rüstung und Farben wählen, Bambu-Studio-Projekt herunterladen, drucken, in die Base stecken. Die Figuren sind flach (3 mm dick) und haben vorn und hinten ein eigenes, farbiges Bild: kantig gezeichnet, mit kräftiger schwarzer Kontur und ohne dünne Linien.

<p><img src="bilder/beispiele.png" width="100%" alt="Die 18 Vorlagen: Halbling, Zwerg, Goblin, Skelett, Ritterin, Totenmagier, Elf, Ork, Schwertwache, Kopfgeldjäger, Echse, Dämon, Barbar, Magier, Golem, Bannerträger, Troll und Minotaurus"></p>

**Online:** https://lennartbrokate-hue.github.io/congenial-disco/ – immer der Stand von `main` (GitHub Pages). Wird das Repository umbenannt, ändert sich die Adresse mit (`https://lennartbrokate-hue.github.io/<neuer Name>/`) und die alte läuft ins Leere; die Seite selbst läuft unter jedem Namen.

Gehört zum Projekt „3D-Druckservice Rostock“ (Idee I-021, Wissensspeicher Dokument 20). Geometriekern (Manifold), Schrift, Prüfungen, STL und Bambu-Projektdatei stammen aus dem [Brückengenerator](https://github.com/lennartbrokate-hue/Brueckengenerator) bzw. dem [Generator 3D-Shop](https://github.com/fbw159/Generator_3D-Shop) (Ordner `js/lib/`).

## Bedienung

1. **Figur** – 18 fertige Vorlagen oder ein Volk: Mensch, Elf, Zwerg, Halbling, Ork, Goblin, Skelett, Echse, Dämon und als große Figuren Troll, Minotaurus, Golem.
2. **Kopf** – 6 Gesichter, 8 Kopfbedeckungen (Helm, Topfhelm, Hörnerhelm, Kapuze, Zauberhut, Federhut, Krone, Stirnband), Haare, Bärte.
3. **Ausrüstung** – 3 Haltungen, 18 Waffen, 11 Dinge für die zweite Hand (Schilde, Dolch, Laterne, Buch, Trank, Zauberkugel …), 6 Rüstungen, Rücken (Umhang, Köcher, Rucksack, Flügel), 14 Zeichen für Schild, Rock, Umhang und Banner. „Spiegeln“ tauscht links und rechts.
4. **Farben** – vier Filamente aus der Standardpalette (oder eine eigene Farbe) und darunter, welches Teil welches Filament bekommt.
5. **Größe und Base** – Maßstab 28, 32, 40, 54 oder 75 mm, Base rund, sechseckig oder eckig mit Pflaster, Wiese, Erde, Dielen, Wasser, Lava oder glatt, farbiger Rand, Name.
6. **Trupp** – bis zu 40 verschiedene Figuren mit Stückzahl, Basen auf Wunsch durchnummeriert, „Diese vier Filamente für alle Figuren“ für eine gemeinsame Platte.

**Würfeln** erfindet eine neue Figur. Die Ansicht wechselt zwischen **Figur**, **Trupp**, **Druckbild** (Vorder- und Rückseite, wie sie gedruckt werden) und **Platte**. Downloads: **Bambu-Studio-Projekt (.3mf)**, **STL-Dateien** und **Prüfbericht**. „Link“ kopiert eine Adresse, in der alle Einstellungen stecken; „Speichern“ und „Laden“ machen dasselbe als Datei.

<p><img src="bilder/vorn_hinten.png" width="100%" alt="Ork, Ritterin und Dämon jeweils von vorn und von hinten"></p>

## Neu in Version 2.0

- **Alles neu gezeichnet** im Stil „Klare Kontur“ (Stilprobe A, von Lennart ausgewählt): kleinere Köpfe, kantige Umrisse, Augen als Schlitze, gedeckte Farben. Es soll kein Kinderspielzeug sein.
- **Keine dünnen Linien:** Es gelten dieselben Mindestmaße wie bei den Untersetzern (siehe unten).
- **Waffen rutschen nicht mehr hinter die Ohren:** Ohren und Hörner liegen auf beiden Seiten immer unter dem, was die Figur in den Händen hält.
- **Der Pixel-Stil ist weg.** Links und Dateien aus Version 1.0 lassen sich weiter öffnen und erscheinen im neuen Stil.
- Neue Farbrolle „Holz und Griffe“, zwei Farben mehr in der Palette (Rot kräftig und Kobaltblau, beide PLA Basic), Orks stehen auf der nächstgrößeren Base.

## So wird gedruckt

<p><img src="bilder/druckbahnen.png" width="100%" alt="Druckbahnen von Ritterin, Ork und Elf in 28 mm, jeweils Vorder- und Rückseite: jede Farbfläche ist geschlossen gefüllt"></p>

*Druckbahnen im kleinsten Maßstab (28 mm) aus Testschnitten mit PrusaSlicer, 0,4-mm-Düse – kein Foto.*

- **Figur liegt auf dem Gesicht:** Die Vorderseite bekommt die Struktur der PEI-Platte und die saubersten Farbkanten. Keine Überhänge, keine Stützen.
- **Farbe nur außen:** Vorn und hinten liegen die Farben je 0,6 mm tief (3 Schichten), der Kern dazwischen und alle Konturen sind Konturfarbe (Schwarz). Die Seitenkanten sind dadurch einfarbig, und es bleibt bei etwa **18 Farbwechseln je Platte – egal, wie viele Figuren darauf liegen**.
- **Base auf derselben Platte:** Sie ist genau so hoch, wie die Figur dick ist; ihre Farben liegen in denselben Schichten wie die Rückseite der Figur und kosten keinen Wechsel extra.
- **Mindestmaße** (wie bei den Untersetzern, Wissensspeicher 09): Farbflächen, Linien und schwarze Stege mindestens **1,0 mm** breit, Farbflecken mindestens **3 mm²**. Nur Spitzen und Kerben laufen kurz bis auf 0,5 mm aus. Im Maßstab 28 mm sind es im selben Verhältnis 0,9 mm und 2,3 mm², sonst gingen die Gesichter verloren. Konturen 1,0–1,9 mm je nach Maßstab, im Umriss ist nichts schmaler als 1,4 mm. Was zu fein wäre, macht der Generator breiter oder lässt es weg. Kleiner ist nur die Schrift auf der Base: Striche 0,8–1,2 mm.
- **Projektdatei:** P1S, 0,20 mm, massiv, Wandgenerator Arachne, Naht hinten, Textured PEI, Reinigungsturm; in der ersten Schicht druckt die größte Farbfläche zuerst. Höchstens vier Filamente je Platte (ein AMS), sonst verteilt der Generator auf mehrere Platten.

<p><img src="bilder/platte.png" width="60%" alt="Druckplatte mit zehn Figuren, zehn nummerierten Basen und Reinigungsturm"></p>

| Maßstab | Mensch bis zum Scheitel | Base Goblin / Mensch / Ork | Troll bis zum Scheitel | Base Troll | Dicke |
|---|---|---|---|---|---|
| 28 mm | 33 mm | 25 / 25 / 32 mm | 42 mm | 40 mm | 3 mm |
| **32 mm** (Standard) | 37 mm | 25 / 32 / 40 mm | 47 mm | 50 mm | 3 mm |
| 40 mm | 47 mm | 32 / 40 / 50 mm | 59 mm | 60 mm | 3 mm |
| 54 mm | 63 mm | 40 / 50 / 60 mm | 80 mm | 80 mm | 3–4 mm |
| 75 mm | 88 mm | 60 / 80 / 100 mm | 111 mm | 100 mm | 3–5 mm |

Der Maßstab meint wie im Tabletop üblich die Höhe bis zu den Augen. Steht eine Figur besonders breit, nimmt der Generator die nächstgrößere Base; jede Größe von 25 bis 100 mm lässt sich auch selbst wählen.

**Richtwerte** (32 mm): eine Ritterin rund 47 min und 15 g, zehn Goblins auf einer Platte zusammen gut 2½ Stunden und 48 g, fünf Orks 2 h 20 min und 56 g. An elf Testschnitten mit PrusaSlicer nachgeprüft (Gesamtzeit −7 bis +10 %), noch nicht an echten Drucken.

## Zusammenbau

Figur von oben in den Schlitz der Base drücken – zwei kleine Rippen halten sie, der Fels um den Schlitz stützt. Für den Spieltisch einen Tropfen Sekundenkleber in den Schlitz geben. Auf der Unterseite der Base stehen Hersteller und Charge (0,4 mm vertieft).

Startwerte, noch nicht im Druck erprobt: Spiel 0,2 mm je Seite, Klemmrippen 0,3 mm. Beides steht in `js/params.js` unter `DRUCK`.

## Recht (Orientierung, keine Rechtsberatung)

- Alle Figuren, Waffen und Zeichen sind **eigene, allgemeine Fantasy-Zeichnungen** aus dem Generator. Es werden keine fremden Modelle, Bilder oder Daten verwendet.
- **Keine Figuren, Namen oder Zeichen aus Spielen, Büchern und Filmen nachstellen** – auch nicht in Angebot, Titel oder Schlagworten (Wissensspeicher 03, 04). „Ork“, „Elf“, „Goblin“ sind allgemeine Begriffe; feste Namen von Spielsystemen und Fraktionen nicht.
- **Bewusst kein Kreuz als Zeichen:** Rot auf Weiß ist als Rotes Kreuz geschützt, Weiß auf Rot ähnelt dem Schweizer Wappen ([§ 125 OWiG](https://www.gesetze-im-internet.de/owig_1968/__125.html)), und im Ring auf dem Rundschild sähe es aus wie das Keltenkreuz, dessen Verwendung grundsätzlich strafbar ist ([BGH, 3 StR 164/08](https://www.hrr-strafrecht.de/hrr/3/08/3-164-08.pdf)). Beim Ergänzen neuer Zeichen ebenso auf Runen und Abzeichen achten.
- **Vor einem Verkauf klären:** ob die Figuren als Spielzeug gelten (dann CE und weitere Pflichten, Wissensspeicher 03). Bis dahin nur Test und eigener Gebrauch. Kleinteile: nicht für Kinder unter 3 Jahren.
- Mit Namen auf der Base sind es personalisierte Stücke (Widerrufsrecht, Wissensspeicher 03).
- Bibliotheken und Schriften: siehe [LIZENZEN.txt](LIZENZEN.txt).

## Dateien

- `index.html`, `style.css` – Seite
- `js/app.js` – Oberfläche, Farben, Trupp, Downloads; `js/worker.js` – Rechenprozess im Hintergrund
- `js/params.js` – Druckwerte, Palette, Standardfarben, Vorlagen, Grenzen
- `js/figur/` – die Zeichnungen: `formen.js` (Kurven), `figur.js` (Völker, Haltungen, Zusammensetzen), `koerper.js` (Rüstungen), `koepfe.js`, `waffen.js`, `beiwerk.js` (Rücken, Schilde, was in den Händen liegt), `embleme.js`
- `js/umriss.js` – macht aus der Zeichnung druckbare Flächen (Umriss, Konturen, Mindestmaße)
- `js/base.js` – Base mit Schlitz, Böden, Schrift, Unterseite
- `js/model.js` – Körper je Filament, Platten, Reihenfolge der ersten Schicht, Passprobe
- `js/export.js` – Richtwerte, Prüfbericht, 3MF, STL
- `js/preview.js` (3D-Ansicht mit three.js), `js/maler.js` (Kacheln)
- `js/lib/` – aus Brückengenerator und Generator 3D-Shop übernommen; `js/vendor.js` – Bibliotheken über jsDelivr (feste Versionen)
- `test/` – Tests und Bilder für diese Seite
- `Liste_naechste_Version.md` – Wünsche und offene Punkte

### So wird gezeichnet

**Neue Waffe, neuer Helm, neues Volk:** ein Eintrag in der passenden Datei unter `js/figur/` genügt, Kachel und Würfel kommen von selbst. Rüstungen sind einmal am Menschen gezeichnet und werden auf jedes Volk umgerechnet (`umrechnung` in `figur.js`).

- Gezeichnet wird in Einheiten: 100 = Höhe eines Menschen, Y = 0 der Boden, X aus Sicht des Betrachters. Bei 32 mm sind 2,9 Einheiten 1,0 mm und 25 Einheiten² 3 mm².
- Einzelheiten als **Flächen statt als Striche**. Striche, Lücken und Hautstege mindestens 3 Einheiten breit, Augen, Zähne und Zehen mindestens 29 Einheiten² groß.
- Teile liegen wie Papier übereinander: `z` ist die Reihenfolge von vorn, `zb` die von hinten. Ohren und Hörner tragen `ohr: 1` und liegen auf beiden Seiten unter allem, was in den Händen liegt.
- Zeichen bekommen die Rolle `zeichen`: hell oder, wenn der Stoff schon hell ist, in Konturfarbe.
- Danach `test/regeln_test.mjs` laufen lassen – der Test prüft genau diese Regeln.

Kein Bauschritt nötig. Lokal zum Ausprobieren einen kleinen Webserver im Ordner starten (z. B. `python -m http.server 8765`) und `http://localhost:8765` öffnen – per Doppelklick startet der Rechenprozess nicht.

## Tests

```
# Bibliotheken lokal (einmalig), dann NODE_MODULES auf den Ordner setzen:
npm install manifold-3d@3.5.5 fflate@0.8.2 opentype.js@1.3.4 @fontsource/fira-sans@5.3.1 @fontsource/archivo-black@5.3.1 three@0.170.0
export NODE_MODULES=$PWD/node_modules
node --import ./test/register.mjs test/regeln_test.mjs       # Zeichenregeln: Ohren unter Waffen, Mindestmaße, ein Stück
node --import ./test/register.mjs test/zufall_test.mjs 400   # Zufallsfiguren bauen und prüfen
python3 test/browser_test.py                                 # alle Knöpfe, Dateien, Link (Playwright, Chrome)
python3 test/phone_test.py                                   # sechs Bildschirmgrößen, echte Touch-Ereignisse
node --import ./test/register.mjs test/schnitt.mjs a.3mf projekt.json   # Datei für einen Testschnitt mit PrusaSlicer (test/p1s.ini)
python3 test/bilder.py                                       # Bilder für diese Seite neu erzeugen
```

Stand 22.12.2026 (Version 2.0): **Regeltest** ohne Fehler – Waffen liegen in allen 10.896 Kombinationen aus Volk, Haltung, Waffe und Zweithand über Ohren und Hörnern, die Mindestmaße halten (60 Zufallsfiguren je Maßstab, vorn und hinten gemessen). **Zufallstest** 400 von 400 Figuren ohne Fehler (alle Maßstäbe, Böden und Formen: Netze geschlossen, keine umgeklappten Dreiecke, jede Figur ein Stück, Steg und Base überschneiden sich nur an den Klemmrippen). **Browser-Test** 39 Prüfungen (alle Vorlagen und Auswahlkacheln, Farben, Trupp, vier Downloads, Link, Laden auch einer Datei aus Version 1.0, Zurücknehmen) und **Handy-Test** 47 Prüfungen (320 × 568 bis Tablet, quer, Drehen mit einem und Zoomen mit zwei Fingern) ohne Fehler. Projektdateien in allen fünf Maßstäben mit `verify3mf.py` aus dem Generator 3D-Shop gegen die P1S-Profile von Bambu Studio geprüft, Druckbahnen in elf Testschnitten mit PrusaSlicer angesehen (28, 32 und 54 mm). **Noch ohne Test in Bambu Studio selbst, ohne Probedruck und ohne echtes Handy.**
