# Bädas Radl

**Zwei Harleys fürs Handy: zerlegen, starten, schalten, verstehen.** Eine einzige HTML-Datei, die auch offline läuft.

<p align="center">
  <a href="https://christiangruend.github.io/baedas-radl/"><img src="bilder/zerlegen.gif" alt="Eine schwarze Heritage Softail zerlegt sich in ihre Einzelteile und setzt sich wieder zusammen" width="800"></a>
</p>

<p align="center"><strong><a href="https://christiangruend.github.io/baedas-radl/">▶ Im Browser ausprobieren</a></strong></p>

*English: An interactive 3D model of two Harley-Davidson motorcycles in a single offline HTML file. Take them apart, start the engine, shift gears, tap any part to learn what it does. The interface is in German.*

## Warum

„Bäda“ ist mein Vater. Er ist über 60 und fährt Harley, und ich wollte ihm etwas bauen, das ihm seine Maschine erklärt. Deshalb gibt es große Knöpfe, klare Sätze und immer einen Hinweis, was man als Nächstes tun kann.

<p align="center">
  <img src="bilder/app.jpg" alt="Vier Handyansichten: Motorrad komplett, bei laufendem Motor zerlegt, Stromkreis Anlassen und Weg des Motoröls" width="100%">
</p>

## Was es kann

- **Zerlegen:** Ein Regler zieht das Motorrad auseinander, auch bei laufendem Motor.
- **Motor starten:** Kolben, Ventile, Nockenwellen, Kupplung und Getriebe bewegen sich im richtigen Verhältnis zueinander. Mit Röntgenblick und Zeitlupe.
- **Prüfstand:** Leistung und Drehmoment live auf der Kurve, dazu 0 auf 100 und 0 auf Höchstgeschwindigkeit mit Bestwert. Berechnet aus Motordaten, Gewicht und Luftwiderstand, nicht gemessen.
- **Schalten:** N zwischen 1 und 2, Kupplung automatisch oder von Hand. Wer sie schnippen lässt, würgt ab.
- **Antippen:** Zu jedem Teil steht da, was es tut und worauf man achten sollte.
- **Teilenummern:** 278 Einträge, beim Bauen automatisch mit den Teilekatalogen abgeglichen. Mit Einkaufszettel zum Verschicken.
- **Strom (Heritage):** Zehn Stromkreise am Modell und als Schaltplan, mit Kabelfarben und Steckerkontakten.
- **Flüssigkeiten (Heritage):** Wege von Luft, Benzin, Abgas, Ölen und Bremsflüssigkeit, dazu Mengen und Sorten.
- **Wartung:** Kilometerstand eingeben, passende Inspektion sehen, Teil für Teil am Modell durchgehen.

| | Black Heritage | Blue Road |
|---|---|---|
| Vorbild | Heritage Softail Classic (FLSTC) | Electra Glide Ultra Classic (FLHTCU) |
| Motor | Twin Cam 103B, 1690 cm³ | Evolution, 1340 cm³ |
| Getriebe | 6 Gänge | 5 Gänge mit echten Zahnzahlen |
| Besonderheit | Ausgleichswellen, versteckte Federbeine | Motor in Gummi gelagert, schüttelt sich im Leerlauf |

## Was stimmt und was nicht

Bohrung, Hub, Zündabstand (315/405 Grad) und Übersetzungen folgen den echten Daten. Die äußere Form ist nach Fotos modelliert, sie ist **kein maßhaltiger Bauplan**. Einige Innenteile sind vereinfacht. Teilenummern vor dem Bestellen mit der Fahrgestellnummer beim Händler abgleichen. Bei der Wartung gehen Handbuch und Werkstatt vor. Der Schaltplan ist aus Unterlagen zum Modelljahr 2015 übertragen, die Lage der Kabel im Modell ist vereinfacht.

## Selbst bauen

```bash
npm install
node build.mjs
```

Das Ergebnis liegt in `docs/index.html`.

| Datei | Inhalt |
|---|---|
| `fahrzeuge/<kürzel>/` | Alles zu einem Fahrzeug: Steckbrief, Karosserie, Texte, Teilenummern, Wartung, Strom, Flüssigkeiten |
| `src/bau.js`, `src/fahrwerk.js` | Setzt ein Fahrzeug aus Bausteinen zusammen, komplett aus Code, keine 3D-Modelldateien |
| `src/antriebe/` | Motor und Getriebe als Baustein, bisher Harley Big Twin |
| `src/main.js` | Bedienung, Kamera, Fahrphysik, Prüfstand |
| `src/sound.js` | Motorklang aus einzelnen Arbeitszyklen echter Aufnahmen |
| `pruefen.mjs` | Prüft Steckbriefe und gleicht Teilenummern mit den Katalogen ab |

Ein weiteres Motorrad anlegen: siehe [NEUES-FAHRZEUG.md](NEUES-FAHRZEUG.md).

Kataloge und Handbücher gehören Harley-Davidson und liegen nicht im Repository. Ohne sie überspringt der Build die Prüfung und nutzt den zuletzt geprüften Stand.

## In Arbeit

- Vollständige Teileliste der Heritage, bis zur Schraube

## Dank

- [three.js](https://threejs.org) (MIT), Schriften Oswald und Barlow (SIL OFL)
- Motoraufnahmen von [lupole](https://freesound.org/people/lupole/sounds/351281/) und [valeriocn](https://freesound.org/people/valeriocn/sounds/869327/), beide CC0
- Gebaut mit KI-Unterstützung in [Hermes Agent](https://github.com/NousResearch/hermes-agent)

## Rechtliches

Code unter [MIT-Lizenz](LICENSE). Privates Hobbyprojekt ohne Verbindung zu Harley-Davidson. Harley-Davidson, Heritage Softail, Electra Glide und Twin Cam sind Marken der jeweiligen Inhaber und werden nur zur Beschreibung der Vorbilder genannt.
