// Bordnetz der Heritage Softail Classic, übertragen aus dem Harley-Davidson Softail-Werkstatthandbuch 2015, Anhang B
// (Bilder B-3, B-4, B-8, B-10, B-11, B-12, B-16; Ausführung "Except FXSB and FLS").
// Der Hauptkabelbaum 2016 trägt eine andere Nummer (69201077 statt 70238-12): Abweichungen sind möglich.
export const FARBEN = { BK: ['Schwarz', '#1b1c1e'], BN: ['Braun', '#7a4a2a'], R: ['Rot', '#d8231f'], O: ['Orange', '#f08a24'], Y: ['Gelb', '#f0d020'], GN: ['Grün', '#2f7d3a'], BE: ['Blau', '#2a62c8'], V: ['Violett', '#7b3fa0'], GY: ['Grau', '#8b9097'], W: ['Weiß', '#f2f2ee'], LGN: ['Hellgrün', '#93d14f'], PK: ['Rosa', '#f09ab8'], TN: ['Hellbraun', '#c9a878'] };
export const farbe = (c) => c.split('/').map((k) => FARBEN[k][0]).join(' mit Streifen ');

// Gerät: [Name, Stecker, Einbauort, zugehöriges Bauteil im 3D-Modell]
export const GERAETE = {
  batterie: ['Batterie', '', 'In der Mitte des Öltanks', 'batterie'],
  anlasser: ['Anlasser', '128', 'Hinter dem Motor, Anschluss oben', 'anlasser'],
  sicherung: ['Sicherungen', '64', 'Unter dem Sitz', 'sitz'],
  regler: ['Laderegler', '77, 47', 'Vorn unten am Rahmen', 'rahmen'],
  stator: ['Lichtmaschine', '47', 'Im Primärtrieb auf der Kurbelwelle', 'lichtmaschine'],
  bcm: ['Zentralsteuergerät (BCM)', '242, 259', 'Elektrikhalter hinter der Kotflügelverlängerung', 'fender-h'],
  ecm: ['Motorsteuergerät (ECM)', '78-1, 78-2', 'Unter dem Sitz, vor dem Hinterradkotflügel', 'sitz'],
  abs: ['ABS-Steuergerät', '166', 'Elektrikhalter hinter der Kotflügelverlängerung', 'fender-h'],
  abs_v: ['ABS-Einheit vorn', '254', 'Vorn am Rahmen über dem Laderegler', 'rahmen'],
  abs_h: ['ABS-Einheit hinten', '255', 'Unter dem Elektrikhalter', 'fender-h'],
  rad_v: ['Raddrehzahlsensor vorn', '167', 'Stecker unter dem Tank links', 'vorderrad'],
  rad_h: ['Raddrehzahlsensor hinten', '168', 'Stecker am Elektrikhalter', 'hinterrad'],
  zschloss: ['Zündschloss', '33', 'Unter der Tankkonsole', 'tacho'],
  tacho: ['Tacho', '39', 'In der Tankkonsole', 'tacho'],
  kontroll: ['Kontrollleuchten', '21', 'Unter der Tankkonsole', 'tacho'],
  tankuhr: ['Tankanzeige', '117', 'Vorn links am Tank', 'tank'],
  pumpe: ['Benzinpumpe mit Tankgeber', '141', 'Oben im Tank', 'tank'],
  links: ['Lenkerschalter links', '24', 'Stecker unter dem Tank links', 'lenker'],
  rechts: ['Lenkerschalter rechts', '22-1, 22-2', 'Stecker unter dem Tank rechts', 'lenker'],
  haupt: ['Scheinwerfer', '38', 'Stecker unter dem Tank links', 'scheinwerfer'],
  zusatz: ['Zusatzlampen', '73, 109', 'Stecker und Schalter hinter der Gabelverkleidung', 'zusatzlampen'],
  blink_v: ['Blinker vorn', '31', 'Stecker unter dem Tank rechts', 'zusatzlampen'],
  heck: ['Rücklicht und Blinker hinten', '7, 94', 'Stecker unter dem Sitz, Platine im Rücklicht', 'ruecklicht'],
  hupe: ['Hupe', '122', 'Links zwischen den Zylindern', 'hupe'],
  bremse_h: ['Bremslichtschalter hinten', '121', 'Rechts am Getriebe', 'getriebegehaeuse'],
  leerlauf: ['Leerlaufschalter', '131', 'Oben auf dem Getriebe', 'getriebegehaeuse'],
  oeldruck: ['Öldruckschalter', '120', 'Vorn rechts am Kurbelgehäuse', 'gehaeuse-r'],
  spule: ['Zündspule', '83', 'Stecker hinten an der Spule', 'kerze-f'],
  kurbel: ['Kurbelwellensensor', '79', 'Stecker hinter dem Reglerhalter', 'gehaeuse-l'],
  staender: ['Seitenständersensor', '133', 'Stecker hinter dem Reglerhalter', 'staender'],
  tempo: ['Geschwindigkeitssensor', '65', 'Oben am Getriebegehäuse', 'getriebegehaeuse'],
  duese_v: ['Einspritzdüse vorn', '84', 'Unter dem Tank', 'ansaugung'],
  duese_h: ['Einspritzdüse hinten', '85', 'Unter dem Tank', 'ansaugung'],
  leerluft: ['Leerlaufsteller (IAC)', '87', 'Unter dem Tank', 'ansaugung'],
  map: ['Saugrohrdrucksensor (MAP)', '80', 'Oben auf dem Ansaugmodul', 'ansaugung'],
  iat: ['Ansauglufttemperatur (IAT)', '89', 'Hinter der Luftfilter-Grundplatte', 'ansaugung'],
  tps: ['Drosselklappensensor (TPS)', '88', 'Hinter der Luftfilter-Grundplatte', 'ansaugung'],
  et: ['Motortemperatursensor (ET)', '90', 'Hinten am vorderen Zylinder, links', 'zylinder-f'],
  lambda_v: ['Lambdasonde vorn', '138', 'Stecker hinter dem Laderegler', 'auspuff'],
  lambda_h: ['Lambdasonde hinten', '137', 'Stecker unter dem Sitz vor der Batterie', 'auspuff'],
  deko: ['Dekompressionsventile (ACR)', '203F, 203R', 'Stecker am Drosselklappengehäuse', 'kopf-f'],
  diagnose: ['Diagnosestecker (DLC)', '91', 'Unter dem Sitz', 'sitz'],
  klappe_e: ['Ansaugklappe', '178', 'Luftfilter-Grundplatte, je nach Ausführung', 'luftfilter'],
  klappe_a: ['Auspuffklappe', '179', 'Auspuffhalter, je nach Ausführung', 'auspuff'],
  tankent: ['Tankentlüftungsventil', '95', 'Elektrikhalter, je nach Ausführung', 'fender-h'],
  masse1: ['Massepunkt 1', 'GND1', 'Unter dem Sitz, linker Massebolzen', 'rahmen'],
  masse2: ['Massepunkt 2', 'GND2', 'Rechter Massebolzen', 'rahmen'],
};
// Stromkreis: [Name, Was hier passiert, Wenn etwas nicht geht]
export const KREISE = {
  laden: ['Batterie und Laden', 'Die Lichtmaschine erzeugt Wechselstrom. Der Laderegler macht Gleichstrom daraus und lädt damit die Batterie. Über die 40-Ampere-Hauptsicherung wird alles andere versorgt.', 'Batterie immer wieder leer: Pole auf festen Sitz prüfen, dann Ladespannung messen lassen.'],
  start: ['Anlassen', 'Zündschloss und Lenkerschalter melden dem Zentralsteuergerät, was du willst. Ist alles in Ordnung, schaltet es den Anlasser ein.', 'Nichts passiert: Not-Aus-Schalter am Lenker prüfen, Leerlauf einlegen, Kupplung ziehen, dann Batterie prüfen.'],
  zuendung: ['Zündung', 'Der Sensor an der Kurbelwelle sagt dem Motorsteuergerät, wo die Kolben stehen. Es löst den Funken über die Zündspule aus, für jeden Zylinder einzeln.', 'Ruckeln oder Aussetzer: zuerst Zündkerzen und Zündkabel ansehen.'],
  sprit: ['Benzin und Einspritzung', 'Die Pumpe drückt Benzin zu den beiden Einspritzdüsen. Sensoren messen Luft, Temperatur und Abgas, daraus berechnet das Motorsteuergerät die Menge.', 'Beim Einschalten der Zündung summt die Pumpe rund zwei Sekunden. Bleibt es still, Sicherungen und Pumpe prüfen lassen.'],
  licht: ['Licht', 'Das Zentralsteuergerät schaltet Fernlicht, Abblendlicht, Standlicht und Rücklicht. Die Zusatzlampen hängen über einen eigenen Schalter am Abblendlicht.', 'Eine Lampe dunkel: Leuchtmittel und Stecker prüfen. Alles dunkel: Batterie und Hauptsicherung.'],
  blinker: ['Blinker, Bremslicht, Hupe', 'Die Tasten am Lenker schicken nur eine Nachricht. Den Strom für Blinker, Bremslicht und Hupe schaltet das Zentralsteuergerät.', 'Bremslicht mit beiden Bremsen testen, denn jede hat ihren eigenen Schalter.'],
  anzeige: ['Tacho und Kontrollleuchten', 'Tacho, Tankanzeige und Leuchten in der Tankkonsole.', 'Rote Öllampe während der Fahrt: sofort Motor aus.'],
  daten: ['Datenleitung (CAN)', 'Zwei verdrillte Drähte, über die alle Steuergeräte miteinander sprechen. Weiß-Rot und Weiß-Schwarz.', 'Hier niemals Zubehör anklemmen.'],
  abs: ['ABS', 'Sensoren an beiden Rädern melden das Tempo. Droht ein Rad zu blockieren, lässt das ABS dort kurz Druck ab.', 'Leuchtet die ABS-Lampe während der Fahrt weiter, bremst sie normal, aber ohne ABS. Werkstatt.'],
  masse: ['Masse', 'Der gemeinsame Rückweg des Stroms zur Batterie.', 'Seltsame Fehler an mehreren Stellen kommen oft von einem lockeren oder rostigen Massepunkt.'],
};
// Leitung: [Kreis, von, Pin, nach, Pin, Farbe, Aufgabe]
export const LEITUNGEN = [
  ['laden', 'batterie', '+', 'anlasser', 'Bolzen', 'R', 'Pluskabel'], ['laden', 'anlasser', 'Bolzen', 'sicherung', '64 B', 'R', 'Zur Hauptsicherung 40 A'], ['laden', 'sicherung', '64 A', 'bcm', '259/1', 'R', 'Dauerstrom'], ['laden', 'regler', '77 P', 'sicherung', '64 A', 'R', 'Ladestrom'], ['laden', 'sicherung', '64 A', 'abs', '166/11 und 20', 'R', 'Dauerstrom'],
  ['laden', 'stator', '47/1 bis 3', 'regler', '47/1 bis 3', 'BK', 'Wechselstrom, drei Leitungen'], ['laden', 'sicherung', '64/2', 'links', '24/1', 'R/O', 'Batteriesicherung 15 A'], ['laden', 'sicherung', '64/2', 'rechts', '22-1/1', 'R/O', 'Batteriesicherung 15 A'], ['laden', 'sicherung', '64/2', 'ecm', '78-2/18', 'R/O', 'Batteriesicherung 15 A'], ['laden', 'sicherung', '64/2', 'tacho', '39/5', 'R/O', 'Batteriesicherung 15 A'], ['laden', 'sicherung', '64/2', 'kontroll', '21/6', 'R/O', 'Batteriesicherung 15 A'], ['laden', 'sicherung', '64/4', 'diagnose', '91/6', 'R/BE', 'Zubehörsicherung 15 A'], ['laden', 'batterie', '−', 'masse1', '', 'BK', 'Massekabel'], ['laden', 'regler', '77 N', 'masse2', '', 'BK', 'Masse'],
  ['start', 'zschloss', '33/2', 'bcm', '242/C3', 'W/BE', 'Zündung ein'], ['start', 'zschloss', '33/1', 'masse1', '', 'BK/GN', 'Masse'], ['start', 'rechts', '22-2/1', 'bcm', '242/C4', 'W/GY', 'Not-Aus-Schalter'], ['start', 'leerlauf', '131-1', 'bcm', '242/D3', 'W', 'Leerlauf eingelegt'], ['start', 'bcm', '242/L2', 'anlasser', '128', 'R/BK', 'Anlasser ein'], ['start', 'staender', '133/2', 'ecm', '78-1/8', 'LGN/GY', 'Seitenständer'], ['start', 'ecm', '78-2/9', 'staender', '133/1', 'R/W', '5 Volt für den Sensor'], ['start', 'bcm', '242/L3', 'deko', '203/1', 'R/GN', 'Stromversorgung'], ['start', 'ecm', '78-2/4', 'deko', '203/2', 'LGN/R', 'Dekompression ein'],
  ['zuendung', 'bcm', '242/L3', 'ecm', '78-2/16', 'R/GN', 'Stromversorgung'], ['zuendung', 'bcm', '242/L3', 'spule', '83 A', 'R/GN', 'Stromversorgung'], ['zuendung', 'ecm', '78-1/1', 'spule', '83 C', 'GY/BE', 'Funke hinten'], ['zuendung', 'ecm', '78-1/2', 'spule', '83 D', 'GN/BE', 'Funke vorn'], ['zuendung', 'spule', '83 B', 'ecm', '78-1/9', 'LGN/BN', 'Ionenstrom-Messung'], ['zuendung', 'kurbel', '79/1', 'ecm', '78-1/16', 'R', 'Kurbelwinkel, Signal hoch'], ['zuendung', 'kurbel', '79/2', 'ecm', '78-1/18', 'BK', 'Kurbelwinkel, Signal tief'],
  ['sprit', 'bcm', '242/F4', 'pumpe', '141 A', 'R/BN', 'Benzinpumpe ein'], ['sprit', 'bcm', '242/L3', 'duese_v', '84 A', 'R/GN', 'Stromversorgung'], ['sprit', 'bcm', '242/L3', 'duese_h', '85 A', 'R/GN', 'Stromversorgung'], ['sprit', 'ecm', '78-1/5', 'duese_v', '84 B', 'GN/Y', 'Einspritzen vorn'], ['sprit', 'ecm', '78-1/6', 'duese_h', '85 B', 'GY/Y', 'Einspritzen hinten'],
  ['sprit', 'ecm', '78-2/13', 'leerluft', '87 A', 'GY/W', 'Leerlaufsteller B tief'], ['sprit', 'ecm', '78-2/12', 'leerluft', '87 B', 'GN/W', 'Leerlaufsteller B hoch'], ['sprit', 'ecm', '78-2/11', 'leerluft', '87 C', 'GY/O', 'Leerlaufsteller A tief'], ['sprit', 'ecm', '78-2/1', 'leerluft', '87 D', 'GN/O', 'Leerlaufsteller A hoch'],
  ['sprit', 'map', '80 B', 'ecm', '78-1/7', 'GY', 'Saugrohrdruck'], ['sprit', 'ecm', '78-2/9', 'map', '80 C', 'R/W', '5 Volt für den Sensor'], ['sprit', 'map', '80 A', 'ecm', '78-2/7', 'BK/W', 'Sensormasse'], ['sprit', 'iat', '89/1', 'ecm', '78-2/6', 'GN/GY', 'Lufttemperatur'], ['sprit', 'iat', '89/2', 'ecm', '78-2/7', 'BK/W', 'Sensormasse'], ['sprit', 'tps', '88/3', 'ecm', '78-2/15', 'GN/V', 'Stellung der Drosselklappe'], ['sprit', 'ecm', '78-2/9', 'tps', '88/1', 'R/W', '5 Volt für den Sensor'], ['sprit', 'tps', '88/2', 'ecm', '78-2/7', 'BK/W', 'Sensormasse'], ['sprit', 'et', '90 A', 'ecm', '78-2/8', 'GN', 'Motortemperatur'], ['sprit', 'et', '90 B', 'ecm', '78-2/7', 'BK/W', 'Sensormasse'],
  ['sprit', 'bcm', '242/L3', 'lambda_v', '138/1', 'R/GN', 'Stromversorgung'], ['sprit', 'lambda_v', '138/2', 'ecm', '78-1/3', 'BK/O', 'Heizung'], ['sprit', 'lambda_v', '138/3', 'ecm', '78-1/17', 'GN/BN', 'Messwert Abgas'], ['sprit', 'lambda_v', '138/4', 'ecm', '78-2/7', 'BK/W', 'Sensormasse'], ['sprit', 'bcm', '242/L3', 'lambda_h', '137/1', 'R/GN', 'Stromversorgung'], ['sprit', 'lambda_h', '137/2', 'ecm', '78-1/15', 'BK/PK', 'Heizung'], ['sprit', 'lambda_h', '137/3', 'ecm', '78-2/17', 'GY/BN', 'Messwert Abgas'], ['sprit', 'lambda_h', '137/4', 'ecm', '78-2/7', 'BK/W', 'Sensormasse'],
  ['sprit', 'bcm', '242/L3', 'klappe_e', '178/1', 'R/GN', 'Stromversorgung'], ['sprit', 'ecm', '78-2/2', 'klappe_e', '178/2', 'LGN/V', 'Ansaugklappe'], ['sprit', 'bcm', '242/L3', 'klappe_a', '179/1', 'R/GN', 'Stromversorgung'], ['sprit', 'ecm', '78-2/3', 'klappe_a', '179/3', 'LGN/O', 'Auspuffklappe stellen'], ['sprit', 'klappe_a', '179/4', 'ecm', '78-2/14', 'LGN/BE', 'Auspuffklappe Rückmeldung'], ['sprit', 'bcm', '242/L3', 'tankent', '95 A', 'R/GN', 'Stromversorgung'], ['sprit', 'ecm', '78-2/5', 'tankent', '95 B', 'LGN/BK', 'Tankentlüftung'],
  ['licht', 'bcm', '242/M3', 'haupt', '38/2', 'BE/W', 'Fernlicht'], ['licht', 'bcm', '242/M4', 'haupt', '38/3', 'BE/Y', 'Abblendlicht'], ['licht', 'bcm', '242/L4', 'haupt', '38/1', 'BE/BK', 'Standlicht'], ['licht', 'haupt', '38/3', 'zusatz', '109', 'Y', 'Zum Schalter der Zusatzlampen'], ['licht', 'zusatz', '109', 'zusatz', '73/1 und 2', 'GY/BK', 'Zusatzlampen'], ['licht', 'bcm', '242/J3', 'heck', '7/7', 'BE', 'Rücklicht'], ['licht', 'bcm', '242/M2', 'heck', '7/2', 'R/Y', 'Zubehörstrom'], ['licht', 'bcm', '242/J3', 'tankuhr', '117/1', 'BE', 'Beleuchtung Tankanzeige'],
  ['blinker', 'bcm', '242/J2', 'blink_v', '31/2', 'BE/O', 'Blinker vorn rechts'], ['blinker', 'bcm', '242/J4', 'blink_v', '31/5', 'BE/PK', 'Blinker vorn links'], ['blinker', 'bcm', '242/K2', 'heck', '7/1', 'BE/BN', 'Blinker hinten rechts'], ['blinker', 'bcm', '242/K4', 'heck', '7/3', 'BE/V', 'Blinker hinten links'], ['blinker', 'bcm', '242/K3', 'heck', '7/6', 'BE/R', 'Bremslicht'], ['blinker', 'bremse_h', '121-1', 'bcm', '242/F3', 'BE/GN', 'Hinterradbremse getreten'], ['blinker', 'bcm', '242/E4', 'hupe', '122-1', 'R/V', 'Hupe'],
  ['anzeige', 'oeldruck', '120', 'bcm', '242/E3', 'W/O', 'Öldruck'], ['anzeige', 'tacho', '39/1', 'kontroll', '21/3', 'W/O', 'Öllampe'], ['anzeige', 'tacho', '39/4', 'kontroll', '21/2', 'BE/W', 'Fernlichtlampe'], ['anzeige', 'tacho', '39/6', 'kontroll', '21/5', 'W', 'Leerlauflampe'], ['anzeige', 'tacho', '39/10', 'kontroll', '21/1', 'BE/PK', 'Blinklampe links'], ['anzeige', 'tacho', '39/12', 'kontroll', '21/4', 'BE/O', 'Blinklampe rechts'], ['anzeige', 'pumpe', '141 B', 'tankuhr', '117/2', 'W/Y', 'Tankinhalt'], ['anzeige', 'pumpe', '141 B', 'tacho', '39/9', 'W/Y', 'Tankinhalt'], ['anzeige', 'tempo', '65 B', 'ecm', '78-1/4', 'LGN/Y', 'Geschwindigkeit'], ['anzeige', 'ecm', '78-2/9', 'tempo', '65 A', 'R/W', '5 Volt für den Sensor'],
  ...[['tacho', '39/2', '39/8'], ['links', '24/3', '24/4'], ['rechts', '22-1/3', '22-1/4'], ['ecm', '78-1/14', '78-1/13'], ['abs', '166/18', '166/19'], ['diagnose', '91/1', '91/3']].flatMap(([g, h, l]) => [['daten', 'bcm', '242/D2', g, h, 'W/R', 'CAN hoch'], ['daten', 'bcm', '242/E2', g, l, 'W/BK', 'CAN tief']]),
  ['abs', 'rad_v', '167 A', 'abs', '166/15', 'O/BE', 'Vorderrad, Signal hoch'], ['abs', 'rad_v', '167 B', 'abs', '166/5', 'O/BK', 'Vorderrad, Signal tief'], ['abs', 'rad_h', '168 A', 'abs', '166/13', 'O/PK', 'Hinterrad, Signal hoch'], ['abs', 'rad_h', '168 B', 'abs', '166/12', 'O/BN', 'Hinterrad, Signal tief'],
  ['abs', 'abs', '166/1', 'abs_v', '254 B', 'O/R', 'Vorn: Strom'], ['abs', 'abs', '166/2', 'abs_v', '254 A', 'O/GN', 'Vorn: Druck aufbauen'], ['abs', 'abs', '166/4', 'abs_v', '254 C', 'O/GY', 'Vorn: Druck ablassen'], ['abs', 'abs', '166/10', 'abs_h', '255 B', 'O/V', 'Hinten: Strom'], ['abs', 'abs', '166/9', 'abs_h', '255 A', 'O/Y', 'Hinten: Druck aufbauen'], ['abs', 'abs', '166/7', 'abs_h', '255 C', 'O/W', 'Hinten: Druck ablassen'],
  ...[['pumpe', '141 D'], ['haupt', '38/4'], ['hupe', '122-2'], ['diagnose', '91/2'], ['leerlauf', '131-2'], ['abs', '166/6'], ['abs_v', '254 D'], ['abs_h', '255 D'], ['bremse_h', '121-2'], ['blink_v', '31/1 und 6'], ['heck', '7/4, 5 und 8'], ['klappe_a', '179/2']].map(([g, p]) => ['masse', g, p, 'masse2', '', 'BK', 'Masse']),
  ...[['ecm', '78-1/10 und 78-2/10'], ['bcm', '242/G4'], ['tacho', '39/7'], ['links', '24/2'], ['rechts', '22-1/2'], ['pumpe', '141 C'], ['tankuhr', '117/4'], ['tempo', '65 C'], ['staender', '133/3']].map(([g, p]) => ['masse', g, p, 'masse1', '', 'BK/GN', 'Masse']),
];

// Lage im 3D-Modell (vereinfacht): Einheit 100 mm, x vorn, y oben, z rechte Seite
export const ORT = { batterie: [-2.85, 5.8, 0.2], anlasser: [-0.95, 4.6, 0.2], sicherung: [-3.4, 6.5, 0.5], regler: [3.5, 2.4, 0.3], stator: [0.65, 3, -1.2], bcm: [-6.9, 6.6, -0.5], ecm: [-4.2, 6.6, 0.1], abs: [-7.6, 7, 0.5], abs_v: [3.7, 3.5, 0.3], abs_h: [-6.9, 5.9, 0.4], rad_v: [8.1, 3.3, 0.7], rad_h: [-8.1, 3.3, 0.9], zschloss: [1.3, 8.8, 0], tacho: [2.3, 9.3, 0], kontroll: [0.4, 8.35, 0], tankuhr: [1.3, 8.7, -0.85], pumpe: [-0.3, 7.7, 0], links: [2.4, 10.8, -3.2], rechts: [2.4, 10.8, 3.2], haupt: [5.5, 8.75, 0], zusatz: [5.6, 8.4, 1.75], blink_v: [5.5, 7.35, -1.9], heck: [-11.1, 5.8, 0], hupe: [0.65, 5.7, -1.3], bremse_h: [-1.8, 2.3, 1.1], leerlauf: [-2.1, 4.1, 0.2], oeldruck: [1.95, 3.1, 0.9], spule: [1, 6.6, -0.8], kurbel: [1.8, 3.4, -0.9], staender: [2.2, 1.7, -1.1], tempo: [-2.8, 4, 0.7], duese_v: [1.05, 5.95, 0.4], duese_h: [0.25, 5.95, 0.4], leerluft: [0.45, 6.3, 0.65], map: [0.85, 6.35, 0.3], iat: [1, 5.4, 1], tps: [0.3, 5.45, 1.05], et: [1.4, 5, -0.75], lambda_v: [3, 4.9, 1.4], lambda_h: [-1.2, 5, 1.5], deko: [1.6, 6.6, 0.7], diagnose: [-3.9, 6.6, -0.6], klappe_e: [0.9, 5.1, 1.2], klappe_a: [-4.6, 3.3, 1.6], tankent: [-6.4, 6.2, -0.7], masse1: [-3.1, 6.3, -0.7], masse2: [-3.1, 6.3, 0.75] };
