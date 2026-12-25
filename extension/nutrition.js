// Rechnet aus Warenkorb und Nährwertangaben die Summen aus.
// Kein Netzwerk, kein DOM. Deshalb ohne Browser testbar. Braucht estimates.js.

// Kategorien von knuspr.de, die nicht in die Rechnung gehören.
const IGNORED_CATEGORIES = new Set([
  700, // Tierbedarf
  712, // Drogerie
  773, // Blumen, Haushalt & Garten
  842, 847, 855, 1779, 2961, // Baby & Kinder, alles außer Babynahrung
  119, // Mineral- & Heilwasser: trinkbar, aber ohne Nährwert
]);

const ICE_CREAM_CATEGORY = 511;

// items:        Produkte aus dem Warenkorb
// compositions: Nährwertangaben, Map von productId auf Antwort der API
//
// estimated nennt die Produkte, die mit Ersatzwerten aus estimates.js gerechnet sind,
// skipped die Lebensmittel, die nicht in den Summen stecken.
function sumNutrition(items, compositions) {
  const totals = { kcal: 0, protein: 0, fat: 0, sugar: 0 };
  const estimated = [];
  const skipped = { noValues: [], noWeight: [], implausible: [] };

  for (const item of items) {
    if (isInCategory(item, IGNORED_CATEGORIES)) continue;

    const given = readValues(compositions.get(item.productId));
    const usable = given !== null && isPlausible(given);
    const values = usable ? given : ESTIMATED_VALUES.get(item.productId);
    if (!values) {
      (given ? skipped.implausible : skipped.noValues).push(item.productName);
      continue;
    }
    const portions = portionsPerPackage(item, values);
    if (!portions) {
      skipped.noWeight.push(item.productName);
      continue;
    }
    for (const key of Object.keys(totals)) {
      totals[key] += values[key] * portions * item.quantity;
    }
    if (!usable || item.productId in PIECE_GRAMS) estimated.push(item.productName);
  }
  return { totals, estimated, skipped };
}

function isInCategory(item, categories) {
  return (item.parentCategoryIds ?? []).some((id) => categories.has(id));
}

// Nährwerte pro 100 g oder 100 ml, oder null, wenn es keine gibt.
function readValues(composition) {
  for (const entry of composition?.nutritionalValues ?? []) {
    const portion = /^100\s*(g|ml)$/.exec(entry.portion);
    if (!portion) continue;

    const amount = (key) => entry.values[key]?.amount;
    const kJ = amount("energyKJ");
    const kcal = amount("energyKCal") ?? (kJ == null ? null : kJ / 4.184);
    if (kcal == null) continue;

    // Fehlen neben der Energie einzelne Werte, bedeutet das bei knuspr.de
    // „nichts drin“ (Kohlenhydrate im Fisch, Fett im Saft).
    return {
      kcal,
      protein: amount("protein") ?? 0,
      fat: amount("fats") ?? 0,
      sugar: amount("sugars") ?? 0,
      carbs: amount("carbohydrates") ?? 0,
      per: portion[1],
    };
  }
  return null;
}

// In 100 g können nicht mehr als 100 g Nährstoffe stecken, und reines Fett hat
// 900 kcal. Beides mit etwas Luft für Rundungen. Findet vergessene Kommas.
function isPlausible({ kcal, protein, fat, carbs }) {
  return protein + fat + carbs <= 101 && kcal <= 930;
}

// Wie viele Portionen zu 100 g oder 100 ml stecken in einer Packung?
// null, wenn sich das aus den Angaben nicht ergibt.
function portionsPerPackage(item, { per, fat }) {
  const amount = Number(item.volume) * 10; // kg oder l in 100er-Portionen
  if (item.unit === "kg") return amount;
  if (item.unit === "l") {
    if (per === "ml") return amount;
    // Verkauft in Litern, Nährwerte pro 100 g: Hier zählt die Dichte.
    // Eis enthält je nach Sorte sehr unterschiedlich viel Luft.
    if (isInCategory(item, new Set([ICE_CREAM_CATEGORY]))) return null;
    const isOil = fat > 70; // Öl, Mayonnaise
    return amount * (isOil ? 0.92 : 1);
  }
  return (PIECE_GRAMS[item.productId] ?? 0) / 100 || null; // Stückware
}
