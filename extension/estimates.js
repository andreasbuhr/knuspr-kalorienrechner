// Ersatzwerte für Produkte, zu denen knuspr.de keine Nährwerte oder kein Gewicht
// nennt. Angaben von knuspr.de haben Vorrang, siehe nutrition.js.
//
// Nährwerte: Max Rubner-Institut (2025), Bundeslebensmittelschlüssel (BLS),
// Version 4.0, https://doi.org/10.25826/Data20251217-134202-0, Lizenz CC BY 4.0.
// Auswahl, Rundung auf eine Nachkommastelle und Zuordnung zu Artikeln stammen aus
// diesem Projekt. Wo der BLS nichts Passendes enthält, dient ein vergleichbarer
// Artikel von knuspr.de als Vorlage. Der steht dann in Klammern dabei.
//
// Stand der Artikelliste: 25.12.2026

// [Lebensmittel, kcal, Eiweiß, Fett, Zucker, { essbarer Anteil: [Artikelnummern] }]
// Nährwerte pro 100 g essbarem Anteil. Der essbare Anteil zieht Knochen, Schalen und
// Kerne vom Packungsgewicht ab. Er ist geschätzt und stammt nicht aus dem BLS.
const FOODS = [
  // Geflügel
  ["Hähnchen Brustfilet, roh", 109, 23.3, 1.8, 0, { 1: [11304, 11306, 11310, 18971, 32508, 119922, 119924] }],
  ["Hähnchen Unterschenkel, mit Haut, roh", 151, 18.6, 8.6, 0, { 0.67: [11308, 18973, 32512] }],
  ["Hähnchen Oberschenkel, mit Haut, roh", 212, 17.2, 16, 0, {
    1: [11309, 32510],
    0.79: [19496],
    0.73: [11305, 18977, 32509],
  }],
  ["Hähnchen Flügel, mit Haut, roh", 199, 18.3, 13.9, 0, { 0.54: [11312, 18974, 32513] }],
  ["Hähnchen ganz, entbeint, mit Haut, roh", 186, 18.4, 12.5, 0, { 0.7: [11302, 18976, 32507, 121170] }],
  ["Hähnchen Leber, roh", 112, 17.4, 4.2, 0, { 1: [32516] }],
  ["Hähnchen Herz, roh", 165, 13.1, 12.5, 0, { 1: [32515] }],
  ["Pute Brust, ohne Haut, roh", 105, 24.1, 1, 0, {
    1: [11460, 11461, 18975, 30241, 32496, 32497, 32498, 32499, 32500],
  }],
  ["Pute Keule, ohne Haut, roh", 114, 20.5, 3.6, 0, { 1: [11462, 32504], 0.7: [32505] }],
  ["Ente Fleisch, mit Haut, roh", 227, 18.1, 17.2, 0, { 0.65: [122223] }],
  ["Wachtel Fleisch, ohne Haut, roh", 128, 21.8, 4.5, 0, { 0.75: [118096] }],
  ["Geflügelbratwurst", 184, 10.9, 15.5, 0, { 1: [10036] }],
  // Schwein
  ["Schwein Schnitzel (Oberschale) roh", 106, 22.2, 1.9, 0, { 1: [11285, 17734, 102833, 102838, 333176] }],
  ["Schwein Lachsbraten, roh", 115, 23.6, 2.4, 0, { 1: [7802, 11465, 102835, 102840, 333175] }],
  ["Schwein Kotelett (Rücken/cranial) roh", 175, 21, 10.1, 0, {
    1: [30291],
    0.85: [333185],
    0.8: [7806, 30290],
  }],
  ["Schwein Kamm, roh", 175, 19.2, 10.9, 0, { 1: [7803, 11287, 11288, 102834] }],
  ["Schwein Filet/Lende, roh", 118, 22.8, 3, 0, { 1: [7804, 8623, 30212, 102830, 333186] }],
  ["Schwein Gulasch (Restbug) roh", 121, 21.5, 3.8, 0, { 1: [333178] }],
  ["Schwein Bauch (wie gewachsen) roh", 324, 17.7, 28.1, 0, { 1: [7805] }],
  ["Schwein Schwartenbraten (Krustenbraten) roh", 222, 19.9, 15.8, 0, { 1: [31515, 333177] }],
  ["Schwein Dicke Rippe roh", 196, 19.7, 13.1, 0, { 0.65: [7809] }],
  ["Schwein Hackfleisch, roh", 271, 17.9, 22.1, 0, { 1: [124198] }],
  ["Rostbratwurst", 178, 15.9, 12.7, 0, { 1: [10023] }],
  // Rind und Kalb
  ["Rind/Schwein, Hackfleisch gemischt, roh", 236, 18.8, 17.8, 0, { 1: [62435] }],
  ["Rind Hackfleisch, roh", 224, 19.1, 16.4, 0, { 1: [62434] }],
  ["Rind Hüfte, roh", 110, 22.1, 2.4, 0, { 1: [21277, 31402, 124197, 329055] }],
  ["Rind Roastbeef (Rücken) roh", 130, 22.5, 4.5, 0, { 1: [11271, 21276, 30841, 31401] }],
  ["Rind Filet/Lende, roh", 121, 21.2, 4, 0, { 1: [14144, 78808, 94241] }],
  ["Rind Hochrippe, roh", 155, 20.6, 8.1, 0, { 1: [11279, 21278, 21279] }],
  ["Flanksteak (Knuspr-Artikel 328667)", 130, 20, 5, 0, { 1: [31403, 31506, 88858] }],
  ["Wagyu Steak aus der Schulter (Knuspr-Artikel 100321)", 186, 19, 12, 1, { 1: [117701] }],
  ["Rind Bug/Schulter, roh", 128, 20.2, 5.3, 0, { 1: [14147, 17808, 102832] }],
  ["Rind Brustkern/Mittelbrust, roh", 200, 18.6, 14, 0, { 1: [102315] }],
  ["Rind Roulade (Oberschale) roh", 124, 20.9, 4.5, 0, { 1: [333180] }],
  ["Rind Gulasch (Bug) roh", 128, 20.2, 5.3, 0, { 1: [11281, 17757, 88857] }],
  ["Rind Hinterhesse, roh", 140, 21.4, 6, 0, { 1: [102831] }],
  ["Rind Keule, roh", 148, 21, 7.1, 0, { 1: [11275, 102841] }],
  ["Rind Kochfleisch (Hüfte) roh", 110, 22.1, 2.4, 0, { 1: [8799, 333183] }],
  ["Kalb Steak (Rücken) roh", 107, 20.9, 2.6, 0, { 1: [32072] }],
  ["Kalb Schnitzel (Keule) roh", 89, 20.7, 0.7, 0, { 1: [32069, 32070] }],
  ["Kalb Gulasch (Bug) roh", 94, 21.2, 1, 0, { 1: [32058] }],
  ["Kalb Filet/Lende, roh", 101, 21.2, 1.8, 0, { 1: [32073] }],
  ["Kalb Keule, roh", 89, 20.7, 0.7, 0, { 1: [32068] }],
  ["Kalb Bratenfleisch (Bug) roh", 94, 21.2, 1, 0, { 1: [32057] }],
  ["Kalbsbratwurst (Knuspr-Artikel 100327)", 170, 15, 12, 0, { 1: [77375] }],
  // Lamm
  ["Lamm Nuss, roh", 121, 20, 4.6, 0, { 1: [78938], 0.8: [78946] }],
  ["Schaf Hinterhaxe, mager, roh", 112, 20.4, 3.4, 0, { 0.65: [78945] }],
  ["Lamm Muskelfleisch, roh", 116, 20.8, 3.7, 0, { 1: [77350, 78944] }],
  ["Lamm Kotelett, roh", 217, 18.5, 15.9, 0, { 0.75: [78942] }],
  // Fisch und Meeresfrüchte
  ["Forelle/Regenbogenforellen-Filet mit Haut, roh", 136, 19, 6.5, 0, { 0.55: [90327] }],
  ["Forelle geräuchert", 137, 21.2, 5.5, 0, { 0.65: [30565] }],
  ["Bachsaibling roh", 109, 21.2, 2.7, 0, { 1: [30568] }],
  ["Makrele roh", 149, 18.6, 8.3, 0, { 0.6: [11645] }],
  ["Miesmuschel roh", 60, 10.5, 2, 0, { 0.25: [93193] }],
  ["Lachs roh", 180, 19.9, 11.2, 0, { 1: [19014, 30426] }],
  ["Königslachs roh", 180, 19.9, 11.2, 0, { 1: [28966] }],
  ["Rotbarsch/Goldbarsch, roh", 92, 15.3, 3.5, 0, { 1: [12911] }],
  ["Goldbutt/Scholle, roh", 76, 17.2, 0.8, 0, { 1: [21049] }],
  ["Schwertfisch roh", 106, 19.4, 3.1, 0, { 1: [11722] }],
  ["Heilbutt/Weißer Heilbutt, roh", 133, 20.1, 5.8, 0, { 1: [12909] }],
  ["Zander roh", 86, 20, 0.7, 0, { 1: [334800] }],
  ["Seezunge roh", 87, 17.5, 1.9, 0, { 0.65: [28962] }],
  ["Dorsch/Kabeljau, roh", 79, 17.8, 0.8, 0, { 1: [12910] }],
  ["Seeteufel roh", 66, 14.9, 0.8, 0, { 1: [11652] }],
  ["Thunfisch roh", 139, 22.4, 5.5, 0, { 1: [11650] }],
  ["Steinbutt roh", 82, 16.7, 1.7, 0, { 0.5: [16434] }],
  ["Tintenfisch gekocht", 71, 15.1, 1.2, 0, { 1: [27144] }],
  ["Europäische Auster roh", 67, 9, 2.9, 0, { 1: [67041] }],
  ["Garnele/Granat/Krabbe, gekocht", 94, 19.1, 2, 0, { 1: [30456] }],
  ["Lachsrogen roh", 113, 22.4, 2.6, 0, { 1: [18742] }],
  ["Wolfsbarsch Filet (Knuspr-Artikel 20432)", 153, 20, 7.9, 0.5, { 0.5: [11771, 28967] }],
  ["Dorade (Knuspr-Artikel 78933)", 121, 18.3, 5.3, 0, { 0.5: [11651, 30424] }],
  // Eier
  ["Hühnerei roh", 135, 13.2, 9, 0.3, { 1: [121381] }],
  // Obst und Nüsse
  ["Apfel roh", 58, 0.4, 0.5, 10.5, {
    0.92: [11272, 14498, 14508, 14510, 14604, 18913, 25370, 25607, 25802, 25803, 26801, 29832, 61602, 61605, 91540, 98555, 101835, 102558, 119557, 120474, 123610, 333052, 333174],
  }],
  ["Birne roh", 58, 0.3, 0.3, 10.1, { 1: [22003], 0.92: [8639, 77793, 90451, 103307, 333801] }],
  ["Nektarine roh", 48, 1.1, 0.2, 8.2, { 0.92: [30305] }],
  ["Süßkirsche roh", 70, 0.9, 0.3, 13.7, { 0.88: [89423] }],
  ["Zitrone roh", 40, 0.7, 0.4, 3.2, { 0.65: [12313, 22488] }],
  ["Limette roh", 28, 0.5, 0.2, 1.9, { 1: [20751], 0.65: [30087] }],
  ["Grapefruit roh", 35, 0.5, 0.2, 6.5, { 1: [22261, 87826] }],
  ["Orange roh", 49, 1, 0.2, 8.9, { 0.72: [12311, 14088, 22491, 30090] }],
  ["Clementine roh", 48, 0.9, 0.2, 9.2, { 0.75: [14430, 15113, 15114, 28504, 28743, 93464] }],
  ["Mandarine roh", 53, 1, 0.3, 10.1, { 0.7: [26170] }],
  ["Pampelmuse/Pomelo, roh", 46, 0.9, 0.4, 7.8, { 1: [27854] }],
  ["Kumquat roh", 51, 0.7, 0.3, 10.1, { 1: [95329] }],
  ["Banane roh", 79, 1.3, 0.4, 13.9, { 0.67: [102988, 333000] }],
  ["Kochbanane roh", 130, 1.2, 0.1, 7.7, { 0.65: [31889] }],
  ["Avocado roh", 132, 1.4, 12.5, 1.4, { 1: [18366, 89828, 95326] }],
  ["Kiwi roh", 61, 0.9, 0.5, 10.1, { 1: [21967, 48309, 333799], 0.85: [334931] }],
  ["Kaki roh", 67, 0.7, 0.3, 14.1, { 1: [62840] }],
  ["Mango roh", 60, 0.7, 0.5, 11, { 1: [14542, 98400, 101552], 0.65: [89022] }],
  ["Papaya roh", 46, 0.7, 0.1, 9.6, { 1: [98401] }],
  ["Ananas roh", 46, 0.5, 0.1, 9.4, { 1: [21951] }],
  ["Granatapfel roh", 79, 0.7, 0.6, 16.1, { 1: [20449, 98461, 332464] }],
  ["Maracuja/Passionsfrucht, roh", 57, 0.7, 0.2, 9.5, { 0.55: [32551, 91630] }],
  ["Litschi roh", 83, 0.9, 0.3, 17.9, { 0.6: [334748] }],
  ["Mangostane roh", 67, 0.6, 0.6, 14.1, { 0.3: [89018] }],
  ["Karambole/Sternfrucht, roh", 27, 1.2, 0.5, 3.5, { 1: [19200] }],
  ["Feige roh", 52, 1.3, 0.5, 9.6, { 1: [95368] }],
  ["Drachenfrucht (Knuspr-Artikel 205)", 36, 1, 0.4, 7.1, { 1: [30667, 98405] }],
  ["Honigmelone roh", 46, 0.5, 0.1, 10.1, { 1: [91196] }],
  ["Wassermelone roh", 35, 0.6, 0.4, 6.7, { 1: [20724] }],
  ["Weintraube rot, roh", 80, 0.6, 0.1, 17.5, { 1: [21955] }],
  ["Weintraube weiß, roh", 72, 0.7, 0.2, 15.5, { 1: [21957] }],
  ["Erdbeere roh", 38, 0.8, 0.4, 5.9, { 1: [100005] }],
  ["Himbeere roh", 43, 1, 0.3, 5.2, { 1: [87863, 117619] }],
  ["Heidelbeere roh", 61, 0.5, 0.6, 9.7, { 1: [14176, 22492] }],
  ["Johannisbeere rot, roh", 39, 1.4, 0.2, 4.3, { 1: [32164] }],
  ["Kokoswasser (Fruchtwasser)", 10, 0.3, 0.4, 1.3, { 1: [76663] }],
  ["Erdnuss geröstet", 620, 29, 49.7, 4.9, { 0.72: [27208] }],
  ["Haselnuss", 667, 16.3, 63.3, 3.9, { 0.42: [62019] }],
  ["Walnuss", 721, 16.1, 70.6, 2.7, { 0.43: [27811] }],
  ["Edelkastanie/Marone", 210, 2.9, 1.9, 13.9, { 0.8: [332995] }],
  ["Edelkastanie/Marone, gekocht", 197, 2.8, 1.8, 12.9, { 1: [68823] }],
  // Verarbeitete Produkte, bei denen knuspr.de nur die Energie nennt
  ["Kräuterquark (Knuspr-Artikel 10092)", 135, 8.5, 9.3, 3.6, { 1: [48758] }],
  ["Grill- und Pfannenkäse (Knuspr-Artikel 88415)", 323, 24, 25, 1, { 1: [8145, 8146] }],
  ["Geflügel-Fleischwurst (Knuspr-Artikel 92949)", 236, 13, 20, 0.5, { 1: [78638] }],
  ["Tortilla Chips (Knuspr-Artikel 125823)", 472, 6.6, 20, 0.8, { 1: [4816] }],
  // Gemüse, Pilze und Kräuter
  ["Speisezwiebel roh", 34, 1.2, 0.2, 6, {
    1: [80045, 91449],
    0.92: [14582, 14587, 14603, 16590, 18113, 31918, 49168, 93520, 100288, 331784, 334749],
  }],
  ["Frühlingszwiebel/Lauchzwiebel, roh", 27, 1.9, 0.2, 2.8, { 1: [30607, 122239] }],
  ["Porree/Lauch, roh", 36, 2.1, 0.3, 3.8, { 1: [90601], 0.6: [14377, 14589, 17822] }],
  ["Knoblauch roh", 97, 6.1, 0.4, 2, { 0.88: [14090] }],
  ["Karotte/Möhre, roh", 40, 0.8, 0.4, 6.4, {
    1: [78941, 99050],
    0.85: [14562, 14607, 15103, 16593, 16596, 16598, 18169, 29096, 31377, 72331, 120065],
  }],
  ["Karotten/Möhren, gekocht", 40, 0.8, 0.4, 6.4, { 1: [90598] }],
  ["Kartoffel geschält, roh", 83, 1.9, 0.1, 0.9, {
    0.85: [14544, 14547, 16026, 16027, 20787, 21201, 21202, 21203, 32772],
  }],
  ["Kartoffel ungeschält, gekocht", 71, 1.8, 0.6, 1.1, { 1: [90596] }],
  ["Batate/Süßkartoffel, roh", 119, 1.6, 0.6, 5.5, { 0.85: [59919] }],
  ["Knollensellerie roh", 30, 1.6, 0.3, 2.1, { 1: [16619], 0.75: [16068, 333666] }],
  ["Bleichsellerie roh", 17, 1.2, 0.1, 1.4, { 1: [14379, 16196] }],
  ["Gemüsefenchel roh", 27, 1.4, 0.2, 3, { 1: [98715], 0.85: [29097, 78004] }],
  ["Rote Rübe/Rote Bete, roh", 43, 2.1, 0.1, 7.2, { 0.8: [14393] }],
  ["Rote Rübe/Rote Bete, gekocht", 58, 1.6, 0.3, 10.4, { 1: [32596, 77049] }],
  ["Radieschen roh", 18, 1.1, 0.1, 2.1, { 1: [18540, 30609] }],
  ["Pastinake roh", 59, 2.7, 0.4, 3.1, { 0.8: [28587] }],
  ["Wurzelpetersilie roh", 76, 2.9, 0.5, 6.1, { 0.75: [14576, 28590] }],
  ["Schwarzwurzel roh", 61, 1.4, 0.4, 4, { 0.6: [333661] }],
  ["Suppengrün/Suppenkraut, roh", 33, 2.2, 0.3, 3.3, { 1: [14380, 78939, 92734], 0.75: [32066] }],
  ["Tomate roh", 22, 1, 0.1, 3.3, {
    0.97: [14381, 14407, 18318, 20756, 28262, 28263, 28277, 67916, 80896, 87614, 100458, 101398, 102321, 333566, 333800, 334213],
  }],
  ["Gurke roh", 16, 1.1, 0.2, 2, { 1: [14538], 0.95: [28506, 78698] }],
  ["Zucchini roh", 22, 1.3, 0.3, 2, { 1: [29094, 103198] }],
  ["Aubergine roh", 19, 0.6, 0.2, 2.7, { 0.9: [20990] }],
  ["Gemüsepaprika rot, roh", 36, 1, 0.2, 6.2, {
    0.8: [12812, 27742, 31285, 31376, 93142, 98392, 98394, 98396, 98397, 98398, 98399, 334264, 334265],
  }],
  ["Kürbis Hokkaido (C. maxima) roh", 30, 1.4, 0.2, 4.6, { 1: [91905], 0.85: [14580, 94597, 332448] }],
  ["Kürbis Pumpkin (C. pepo) roh", 36, 1.1, 0.1, 5.1, { 0.8: [26314, 122538] }],
  ["Broccoli roh", 35, 3.6, 0.6, 1.4, { 0.95: [98462], 0.7: [15081] }],
  ["Blumenkohl roh", 35, 2.4, 0.3, 2.2, { 1: [14233, 15083, 332434] }],
  ["Romanesco roh", 35, 2.4, 0.3, 2.2, { 1: [13047] }],
  ["Kohlrabi roh", 28, 1.9, 0.2, 3.7, { 1: [14369, 98717, 102504] }],
  ["Rosenkohl roh", 40, 4.5, 0.3, 1.6, { 0.8: [121260] }],
  ["Weißkohl roh", 32, 1.4, 0.2, 4.4, { 1: [77042], 0.8: [14365, 14556] }],
  ["Spitzkohl roh", 31, 1.2, 0.2, 4.4, { 0.8: [14367, 87825] }],
  ["Rotkohl roh", 28, 1.6, 0.2, 3.7, { 1: [77043], 0.8: [14366, 14553] }],
  ["Wirsing roh", 37, 2.8, 0.3, 3.5, { 1: [94406], 0.75: [14368] }],
  ["Chinakohl roh", 18, 1.8, 0.2, 1.2, { 1: [94401], 0.8: [18319] }],
  ["Grünkohl roh", 53, 4.2, 0.7, 2.6, { 1: [100281], 0.6: [16610, 91451] }],
  ["Pak Choi roh", 16, 1.8, 0.2, 0.8, { 0.9: [95230] }],
  ["Sauerkraut abgetropft, roh", 23, 1.1, 0.3, 0.8, { 1: [19186] }],
  ["Spinat roh", 18, 2.1, 0.3, 0.8, { 1: [49169, 71946] }],
  ["Mangold roh", 17, 1.9, 0.3, 0.7, { 1: [98726], 0.85: [333659] }],
  ["Zuckererbse roh", 38, 3.6, 0.2, 3.2, { 0.95: [98403, 98404] }],
  ["Okra roh", 32, 2.1, 0.2, 3.1, { 0.9: [98464] }],
  ["Kopfsalat roh", 18, 1.5, 0.2, 1.7, { 1: [14230, 32035] }],
  ["Eisbergsalat roh", 15, 0.8, 0.2, 1.6, { 1: [14231, 30894] }],
  ["Römischer Salat/Romanasalat, roh", 14, 1.2, 0.1, 1.3, { 1: [19543, 77620, 332437], 0.85: [17323] }],
  ["Schnittsalat/Pflücksalat, roh", 15, 1.2, 0.1, 1.2, {
    1: [14362, 16638, 20845, 20846, 20853, 32036, 61173, 98720, 122173],
  }],
  ["Feldsalat/Rapunzel, roh", 18, 1.9, 0.4, 0.8, { 1: [16592, 20847, 28975, 71996, 78379, 332436] }],
  ["Rucola roh", 21, 3.6, 0.4, 0, { 1: [16366, 20848, 28983, 78380, 98718, 101700] }],
  ["Radicchio roh", 20, 1.4, 0.3, 1.6, { 0.8: [78002] }],
  ["Gartenkresse roh", 31, 4.2, 0.7, 0.2, { 1: [98564, 98566, 98567] }],
  ["Alfalfasprossen/Alfalfakeimlinge, roh", 29, 4, 0.7, 0.3, { 1: [71900] }],
  ["Mungbohnensprossen/Mungbohnenkeimlinge, roh", 19, 3.2, 0.3, 0.3, { 1: [17995] }],
  ["Champignon roh", 28, 3.7, 0.3, 0.2, { 1: [19198, 76649, 77962, 77963] }],
  ["Austernpilz roh", 32, 3.3, 0.2, 1.1, { 1: [16579, 72067, 72068, 76647, 76648] }],
  ["Shiitakepilz roh", 30, 2.5, 0.2, 2.4, { 1: [90034] }],
  ["Trüffel roh", 73, 8.3, 0.5, 0.6, { 1: [14537, 16693] }],
  ["Sauerampfer roh", 25, 3.2, 0.4, 0.7, { 1: [15119] }],
  ["Basilikum roh", 23, 3.2, 0.6, 0.3, { 1: [15125, 17994] }],
  ["Schnittlauch roh", 29, 2.6, 0.7, 1.5, { 1: [15121, 99457] }],
  ["Minze (Knuspr-Artikel 848)", 44, 3.8, 0.7, 0, { 1: [15108, 103111] }],
  ["Koriander (Knuspr-Artikel 852)", 23, 2.1, 0.5, 0, { 1: [15104] }],
  ["Dill (Knuspr-Artikel 850)", 55, 4, 1, 0, { 1: [15100] }],
  ["Thymian (Knuspr-Artikel 857)", 47, 1, 1, 0, { 1: [15127] }],
  ["Rosmarin (Knuspr-Artikel 855)", 54, 1.5, 2, 0, { 1: [103113] }],
  ["Petersilienblatt roh", 33, 4.1, 0.4, 0.9, {
    1: [15086, 15106, 15110, 15111, 15128, 15292, 20835, 21016, 26936, 91862, 91863, 98463, 98580, 103112, 334515],
  }],
];

// Essbares Gewicht einer Packung in Gramm, für Produkte, die knuspr.de nur in
// Stück, Bund oder Packungen angibt. Übliche Größen, geschätzt.
const PIECE_GRAMS = {
  // Eier: M 51 g, L 60 g, gemischt oder ohne Angabe 51 bis 55 g pro Ei, ohne Schale
  16645: 330, 16646: 550, 16647: 550, 16648: 550, 30454: 510, 30455: 306, 94797: 306, 96170: 600,
  98834: 510, 98835: 360, 98836: 510, 98838: 306, 98908: 510, 121166: 1530, 121381: 510, 126700: 510,
  126701: 510,
  // Obst
  1: 180, 2: 600, 4: 600, 29: 190, 133: 270, 177: 75, 198: 60, 202: 50,
  205: 150, 11488: 700, 14542: 340, 18366: 140, 19200: 115, 20449: 180, 20724: 720, 20751: 50,
  21951: 700, 21967: 100, 22003: 225, 22261: 250, 27854: 440, 30667: 240, 48309: 75, 62840: 190,
  76663: 300, 87826: 250, 89828: 140, 91196: 900, 95326: 280, 95368: 190, 98400: 540, 98401: 210,
  98405: 240, 98461: 180, 100005: 245, 101552: 300, 332464: 180, 333799: 70,
  // Gemüse, Salat und Kräuter
  24: 400, 31: 250, 43: 280, 262: 380, 858: 25, 859: 25, 860: 25, 994: 330,
  12547: 450, 13047: 430, 14230: 250, 14231: 400, 14233: 550, 14362: 250, 14369: 250, 14379: 600,
  14380: 525, 14538: 380, 15083: 450, 16196: 450, 16619: 450, 16638: 250, 17994: 20, 18540: 130,
  19543: 360, 30607: 100, 30609: 130, 30894: 320, 32035: 250, 32036: 250, 77620: 220, 98580: 50,
  98715: 250, 98717: 250, 99457: 20, 103111: 20, 103112: 20, 103113: 20, 122239: 100,
  // Fleisch und Meeresfrüchte
  67041: 60, 334746: 400, 334747: 400,
};

// Artikelnummer → Nährwerte pro 100 g Packungsinhalt
const ESTIMATED_VALUES = new Map();
for (const [, kcal, protein, fat, sugar, articles] of FOODS) {
  for (const [share, ids] of Object.entries(articles)) {
    for (const id of ids) {
      ESTIMATED_VALUES.set(id, {
        kcal: kcal * share,
        protein: protein * share,
        fat: fat * share,
        sugar: sugar * share,
        per: "g",
      });
    }
  }
}
