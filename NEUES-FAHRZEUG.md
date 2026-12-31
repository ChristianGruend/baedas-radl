# Neues Fahrzeug anlegen

```bash
node neu.mjs hayabusa "Hayabusa" "Suzuki" "GSX1300R"
node build.mjs
```

Danach steht es mit Platzhalterwerten auf der Startseite. Alles Eigene liegt in `fahrzeuge/<kürzel>/`:

1. `fahrzeug.js`: Maße, Übersetzungen, `leistung` (Vollgaskurve, Masse, Luftwiderstand), Lack, Lampen. Werte mit Quelle notieren.
2. `karosserie.js`: Rahmen, Tank, Verkleidung. Einheit 1 = 100 mm, x vorn, y oben, z rechts.
3. `texte.js`: Besonderheiten und Rundgang. `teile.js`: nur belegte Bestellnummern.
4. Optional `wartung.js`, `strom.js`, `fluss.js` (Vorbild: `fahrzeuge/heritage/`). Was fehlt, blendet die App aus.
5. Ein Bild als `bilder/<kürzel>.jpg`.

Den Motor liefert ein Baustein in `src/antriebe/`. Vorhanden ist nur `harley-v2.js`. Andere Bauarten, etwa ein Reihenvierzylinder, brauchen einmalig einen eigenen Baustein mit denselben Rückgabewerten (`K`, `T`, `cp`, `deck`, `rx`), dazu eine passende Tonaufnahme.

`build.mjs` prüft Steckbrief und Verweise und bricht bei Fehlern mit einer Meldung ab.
