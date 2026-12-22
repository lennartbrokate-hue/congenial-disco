# Stilproben für die nächste Version

Entwürfe vom 22.12.2026 zu Lennarts Wünschen „weniger kindlich“ und „keine dünnen Linien“. Sie liegen nur in diesem Zweig (`stilproben`), auf `main` ist der Generator unverändert. **Lennart wählt einen Stil aus, erst dann werden alle Figuren umgezeichnet.**

![Bisherige Figuren und die drei Stilproben A, B und C](stilproben.png)

Ritterin und Ork sind neu gezeichnet: kleinere Köpfe (die Ritterin ist rund 4½ Köpfe hoch, der Ork gut 3, bisher beide 2,7), kantige Umrisse, Augen als schmale Schlitze oder im Schatten. Alle drei Stile kommen aus derselben Zeichnung:

| | Name | Schlüssel | Idee | Filamente |
|---|---|---|---|---|
| A | Klare Kontur | `kontur` | volle Farbflächen, Kontur 1,05 mm | 4 |
| B | Holzschnitt | `holz` | harte Schatten in Schwarz, Kontur 0,9 mm | 3 |
| C | Zinnfigur | `zinn` | Metall aus einer weißen und einer grauen Fläche direkt nebeneinander, dazu eine Farbe, Kontur 0,9 mm | 4 |

## Gemessen im Maßstab 32 mm

- Ritterin 33 × 37 mm, Ork 41 × 43 mm. Farbflächen und schwarze Stege sind mindestens 0,76 mm breit, gezeichnet auf 0,8 mm (zwei Bahnen); schmaler sind nur ausgerundete Ecken. Bisher waren es 0,65 mm.
- Kleinster Farbfleck 1,4 mm² (Ritterin B), sonst mindestens 1,6 mm².
- Testschnitt mit PrusaSlicer (0,4-mm-Düse) angesehen: jede Farbfläche besteht aus mindestens zwei Bahnen.
- Druckdatei mit allen sechs Figuren (zwei Platten) mit `verify3mf.py` geprüft. Nicht in Bambu Studio geöffnet, nichts gedruckt.

## Was noch fehlt

- Die Rückseite ist hier nur schwarz; in der fertigen Version bekommt sie wieder ein eigenes Bild.
- Base ohne Muster, Waffen und Rüstung fest eingezeichnet, nichts davon wählbar.
- Der Prüfbericht nennt für die Proben noch die alte Konturbreite.
- Das Ohr-Problem (Wunsch 1) wird beim Umzeichnen gelöst.

## Dateien

- `js/stil/figuren.js` – die beiden Zeichnungen, `js/stil/stile.js` – die drei Stile und ihre Farben. Eingehängt mit je einer Zeile in `js/model.js` und `js/params.js`: Eine Figur mit `probe: { figur, stil }` wird aus den Proben gebaut, alle anderen wie bisher.
- `zeig.mjs` – flache Übersicht, `breiten.mjs` – Breiten messen, `final.py` – 3D-Ansichten, `tafel.py` – Vergleichsbild (braucht die Bilder aus `final.py`), `druck.py` – Druckdatei.

```sh
export NODE_MODULES=/pfad/zu/node_modules OUT=/tmp/stilproben      # Pakete wie bei den Tests, siehe README im Hauptordner
node --import ./test/register.mjs entwuerfe/stilproben/zeig.mjs $OUT/flach.png kontur,holz,zinn 16
node --import ./test/register.mjs entwuerfe/stilproben/breiten.mjs
python3 entwuerfe/stilproben/final.py && python3 entwuerfe/stilproben/tafel.py
python3 entwuerfe/stilproben/druck.py
```

Verworfen: ausgefranste Schattenkanten (sahen wie Beschädigungen aus), Schatten durch bloßes Verschieben (nur Kleckse) und ein reiner Schattenriss (das Gesicht ging verloren).
