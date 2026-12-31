// Besonderheiten je Bauteil
export const extra = {
    kerze: 'Elektrodenabstand 0,97 bis 1,09 mm, Anzugsmoment 16,3 bis 24,4 Nm. Neu alle 2 Jahre oder alle 48.000 km.', kolben: 'Bohrung 98,4 mm, Hub 111,1 mm, zusammen 1690 cm³.', nockenwelle: 'Zwei Stück, daher der Name Twin Cam.',
    ansaugung: 'Elektronische Einspritzung mit je einer Düse pro Zylinder.', luftfilterdeckel: 'Mit dem 103-Schriftzug: 103 Kubikzoll Hubraum.', primaerkette: '34 Zähne am Motor, 46 an der Kupplung. Ölfüllung beim Wechsel rund 1,0 Liter.', getriebe: '6 Gänge. Füllmenge beim Wechsel rund 0,83 Liter. Die Zahnräder sind hier vereinfacht dargestellt, die Übersetzungen stimmen.',
    riemen: '32 Zähne vorn, 66 hinten. Durchhang 14,3 bis 15,9 mm bei 4,5 kg Druck, kalt und unbeladen gemessen.', vorderreifen: 'MT90B16, Luftdruck kalt 2,5 bar (36 psi).', hinterreifen: 'MU85B16 mit Weißwand, Luftdruck kalt 2,8 bar (40 psi).', bremsbelag: 'Mindestens 1,02 mm Belag, darunter sofort tauschen.',
    federbein: 'Liegen versteckt unter dem Getriebe. Deshalb sieht das Heck aus wie bei einem alten Starrrahmen, federt aber.', schwinge: 'Als Dreieck gebaut, damit sie wie ein ungefederter Starrrahmen aussieht. Daher der Name Softail.', oeltank: 'Hufeisenform um die Batterie. Füllmenge mit Filter rund 2,8 Liter, zuerst 1,9 Liter einfüllen und dann nach Messstab.', batterie: '12 V, 19 Ah, sitzt mitten im Öltank.',
    scheinwerfer: 'Auf dem Foto steckt ein LED-Einsatz, vermutlich Zubehör. Die Nummern unten gelten für das Serienteil.', zusatzlampen: 'Auch hier sieht es nach LED-Einsätzen aus. Die Nummern gelten für die Serie.', vorderrad: 'Speichenrad mit 40 Speichen.', hinterrad: 'Speichenrad mit 40 Speichen.', 'tasche-r': 'Leder-Optik mit Nieten, Schnallen und Conchos.', tacho: 'Mit Tacho, Zündschloss und Tankdeckeln.', gepaecktraeger: 'Steht nicht im Serienkatalog, also Zubehör.', sturzbuegel: 'Steht nicht im Serienkatalog, also Zubehör.', rahmen: 'Der Motor ist fest mit ihm verschraubt.',
};
// Rundgang: [Titel, Text, sichtbare Hauptteile, Optionen]
export const tour = [
    ['Luft holen', 'Alles beginnt hinter dem runden 103-Deckel. Der Luftfilter hält den Staub zurück, dahinter spritzt die Einspritzung das Benzin dazu.', ['luftfilterdeckel', 'luftfilter', 'ansaugung'], { e: 0.3 }],
    ['Vier Takte', 'Ansaugen, verdichten, zünden, ausstoßen. Jeder Kolben braucht dafür zwei Umdrehungen. Beim Zünden leuchtet es kurz auf.', ['kolben', 'pleuel', 'kurbelwelle'], { x: 1, run: 1 }],
    ['Zwei Nockenwellen', 'Twin Cam heißt: zwei Nockenwellen, eine je Zylinder. Sie drücken über Stößelstangen und Kipphebel die Ventile auf.', ['nockenwelle', 'stoessel', 'ventile'], { x: 1, run: 1 }],
    ['Die Ruhe im Rahmen', 'Zwei Ausgleichswellen laufen gegen die Kurbelwelle. Deshalb darf der Motor hier fest im Rahmen sitzen.', ['ausgleich', 'kurbelwelle'], { x: 1, run: 1 }],
    ['Kraft übergeben', 'Links bringt die Primärkette die Kraft zur Kupplung. Ziehst du den Hebel, trennen sich die Scheiben.', ['primaerkette', 'kupplung'], { x: 1, run: 1, az: 205 }],
    ['Sechs Gänge', 'Alle Zahnräder drehen immer mit. Rot leuchtet das Paar, das gerade arbeitet. Die Messinggabeln schieben es fest. Unter „Motor starten“ schaltest du selbst.', ['getriebe', 'schaltung'], { x: 1, run: 1, demo: 1 }],
    ['Leise nach hinten', 'Der Zahnriemen braucht kein Fett und macht kaum Lärm. Er dreht das Hinterrad.', ['riemen', 'hinterrad'], { x: 1, run: 1, az: 215 }],
    ['Das Softail-Geheimnis', 'Sie sieht hinten ungefedert aus. Die Federbeine liegen aber versteckt unter dem Getriebe.', ['federbein', 'schwinge'], { x: 1, el: 2 }],
    ['Und wieder zum Stehen', 'Die Beläge klemmen die Scheibe ein. Sind sie dünner als 1,02 mm, müssen neue rein.', ['bremsscheibe-v', 'bremssattel-v', 'bremsbelag-v'], { az: 160, e: 0 }],
];
