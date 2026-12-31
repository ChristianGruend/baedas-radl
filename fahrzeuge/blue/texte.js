// Besonderheiten je Bauteil
export const extra = {
    kolben: 'Bohrung 88,8 mm, Hub 108 mm, zusammen 1340 cm³.', nockenwelle: 'Beim Evo genügt eine einzige Nockenwelle mit vier Nocken, angetrieben über Zahnräder.', ansaugung: 'Je nach Baujahr mit Vergaser oder Einspritzung. Hier ist der Vergaser gebaut.', getriebe: '5 Gänge mit den echten Zahnzahlen: 32/17 am Ausgang, dazu 31/18, 27/23, 23/27 und 19/29.', primaerkette: 'Ab Modelljahr 1994: 25 Zähne am Motor, 36 an der Kupplung.', riemen: '32 Zähne vorn, 70 hinten.', 'bremsscheibe-v': 'Vorn gleich zwei Stück.', federbein: 'Zwei Stück mit Luftunterstützung.', oeltank: 'Seitendeckel in Wagenfarbe. Der Öltank sitzt bei ihr ab 1993 unter dem Getriebe.', oelwanne: 'Bei ihr ab 1993 zugleich der Öltank.', tacho: 'Konsole mit Tankdeckel. Die Instrumente sitzen vorn in der Verkleidung.', rahmen: 'Der Motor hängt in Gummi, damit die Vibrationen nicht bei Fahrer und Sozius ankommen.', vorderrad: 'Gussrad in Schwarz.', hinterrad: 'Gussrad in Schwarz.',
};
// Rundgang: [Titel, Text, sichtbare Hauptteile, Optionen]
export const tour = [
    ['Die blaue Ultra', 'Verkleidung, Koffer, Tour-Pak und zwei Antennen mit Fahne. Gebaut für die ganz langen Strecken.', [], { e: 0 }],
    ['Das Herz: der Evo', 'Zwei Zylinder im 45-Grad-Winkel, 1340 cm³. Beide Pleuel sitzen auf einem gemeinsamen Zapfen.', ['kolben', 'pleuel', 'kurbelwelle'], { x: 1, run: 1 }],
    ['Der Harley-Schlag', 'Zwischen den Zündungen liegen einmal 315 und einmal 405 Grad. Das ergibt kurz, lang, kurz, lang. Unter „Motor starten“ hörst du es.', ['kolben', 'kerze-f', 'kerze-r'], { x: 1, run: 1 }],
    ['Eine Nockenwelle', 'Der Evo braucht nur eine. Vier Nocken steuern alle Ventile.', ['nockenwelle', 'stoessel', 'ventile'], { x: 1, run: 1 }],
    ['Fünf Gänge', 'Hier drehen sich die Räder mit den echten Zahnzahlen. Rot leuchtet das Paar, das gerade arbeitet.', ['getriebe', 'schaltung'], { x: 1, run: 1, demo: 1 }],
    ['In Gummi gelagert', 'Der Motor hängt in Gummi. So bleibt das Schütteln im Rahmen und der Kaffee im Bauch.', ['rahmen', 'schwinge'], { x: 1 }],
    ['Alles dabei', 'Zwei Koffer und das Tour-Pak. Mehr Gepäckraum braucht keiner.', ['tourpak', 'tourpakdeckel', 'tasche-r', 'tasche-l'], { e: 0.35, az: -35 }],
];
