// Offensichtliche Fehler in den Angaben von knuspr.de, gefunden am 25.12.2026 beim
// Durchsehen aller Lebensmittel.
//
// Aufbau: { Artikelnummer: { Feld: [falscher Wert, richtiger Wert] } }, pro 100 g.
// Ersetzt wird nur, solange knuspr.de den falschen Wert noch nennt. Wird er dort
// berichtigt, ist der Eintrag hier wirkungslos und kann weg.
//
// Vertauschte kJ und kcal erkennt nutrition.js selbst, sie stehen nicht hier.
const CORRECTIONS = {
  // Komma oder Ziffer verrutscht. Der neue Wert passt zur angegebenen Energie.
  7037: { fat: [92, 62] }, // Alnatura Kokos geraspelt
  12374: { fat: [15.15, 1.15] }, // Klobeck Bratensülze
  17562: { protein: [202, 20.2], fat: [157, 15.7] }, // Deutsche See Lachsfilet
  25128: { fat: [48, 4.8] }, // Bebivita Fruchtriegel
  79572: { kcal: [985, 99] }, // Ludwigsluster Kochschinken, 414 kJ
  88034: { fat: [9, 1.5] }, // MIIL Milch 1,5 % laktosefrei
  103100: { fat: [1.3, 19.3] }, // Feinkost Paradies Mango Creme
  121406: { sugar: [83, 8.3] }, // JUWEL Rosé Glühwein
  334775: { kcal: [11, 111] }, // Kugler Kartoffelsalat, 466 kJ

  // Wert in der falschen Spalte oder falsch umgerechnet
  13041: { protein: [3, 7.2], fat: [9, 21] }, // Bresso Kräuter, wie Artikel 16613
  22165: { kcal: [36, 369] }, // Holle Crunchy Snack, 1542 kJ
  22578: { protein: [0.1, 7.6], fat: [7.6, 3.3] }, // Herzberger Laugenbrezel
  72234: { kcal: [248, 59], fat: [59, 2.7] }, // Frosta Gemüse Pfanne, 248 sind kJ
  90054: { kcal: [109, 50] }, // Mountain Dew
  98074: { kcal: [41, 401], fat: [28, 41] }, // Miil Mascarpone
  99790: { kcal: [357, 85] }, // Lillet Rosé Grapefruit, 357 sind kJ
  101231: { kcal: [304, 73] }, // Wirsching Silvaner, 304 sind kJ
  124475: { protein: [0.5, 30] }, // Pfitscher Schinkenspeck, wie Artikel 45549
  332969: { kcal: [1976, 472] }, // Lakrids Dark & Sea Salt, 1976 sind kJ

  // Pro Stück oder Packung angegeben statt pro 100 g
  475: { protein: [2.6, 9.1], fat: [5.1, 17.9], sugar: [0.4, 1.4] }, // Chio Popcorn
  14074: { protein: [1.9, 5.4], fat: [7.4, 21.1], sugar: [11, 31.4] }, // Milka Cake & Choc
  14075: { protein: [1.4, 5], fat: [7, 25], sugar: [8.6, 30.7] }, // Milka Soft Moo
  28956: { kcal: [516, 115], protein: [15.75, 3.5], fat: [13.95, 3.1], sugar: [13.95, 3.1] }, // Every. Naked Taco

  // Ein Wert passt nicht zu den anderen und ist aus ihnen berechnet
  7979: { fat: [15.9, 91.4] }, // Viani Olivenöl
  7988: { fat: [65.6, 0] }, // Viani Aceto Balsamico
  8018: { fat: [32.2, 13.6] }, // Bontà Lucane Focaccine
  8021: { fat: [11.2, 32.6] }, // Sal de Ibiza Trüffel Chips
  18071: { kcal: [160, 404] }, // Lumb grobe Mettwurst
  19513: { kcal: [106, 173] }, // Bleuel Geflügelwiener, 106 kcal hat allein das Fett
  78639: { kcal: [285, 471] }, // Jeden Tag Cookies
  78965: { protein: [4.7, 9], fat: [113, 13] }, // RANA Ravioli
  127179: { protein: [0, 67] }, // Go-Keto Protein Shake Choco
  127184: { protein: [0, 67] }, // Go-Keto Protein Shake Vanilla
  334747: { fat: [12, 4.1] }, // Eidmann Stielrippchen

  // Von einem anderen Produkt übernommen
  // Hähnchenkeulen mit den Werten von Brustfilet (Artikel 124212). Ersetzt durch die
  // Werte aus dem BLS, abzüglich 27 % und 33 % Knochen, siehe estimates.js.
  124214: { kcal: [110, 155], protein: [22, 12.5], fat: [2, 11.7] },
  124215: { kcal: [110, 101], protein: [22, 12.4], fat: [2, 5.7] },
  // Grasland Prime Rib mit den Werten von Flank und Tri Tip. Ersetzt durch die Werte
  // des Schultersteaks (Artikel 100321).
  100316: { kcal: [130, 186], protein: [22.4, 19], fat: [4.5, 12] },
};
