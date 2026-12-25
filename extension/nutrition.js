// Rechnet aus Warenkorb und Nährwertangaben die Summen aus.
// Kein Netzwerk, kein DOM. Deshalb ohne Browser testbar. Braucht corrections.js und
// estimates.js.

// Kategorien von knuspr.de, die nicht in die Rechnung gehören.
const NON_FOOD_CATEGORIES = new Set([
  700, // Tierbedarf
  712, // Drogerie
  773, // Blumen, Haushalt & Garten
  842, 847, 855, 1779, 2961, // Baby & Kinder, alles außer Babynahrung
]);

const WATER_CATEGORIES = new Set([119]); // Mineral- & Heilwasser
const ICE_CREAM_CATEGORIES = new Set([511]);

const NOTHING = { kcal: 0, protein: 0, fat: 0, sugar: 0 };

// items:        Produkte aus dem Warenkorb
// compositions: Nährwertangaben, Map von productId auf Antwort der API
//
// Liefert die Summen und je Produkt eine Zeile. values gilt für die gesamte Menge im
// Warenkorb und ist null, wenn das Produkt nicht mitgerechnet ist. status sagt, woher
// die Werte stammen oder warum sie fehlen, siehe calculateItem.
function calculateCart(items, compositions) {
  const rows = items.map((item) => ({
    name: item.productName,
    quantity: item.quantity,
    size: item.textualAmount,
    ...calculateItem(item, compositions.get(item.productId)),
  }));
  const totals = { ...NOTHING };
  for (const { values } of rows) {
    if (values) addTo(totals, values, 1);
  }
  return { totals, rows };
}

function calculateItem(item, composition) {
  if (isInCategory(item, NON_FOOD_CATEGORIES)) return { status: "notFood", values: null };
  if (isInCategory(item, WATER_CATEGORIES)) return { status: "given", values: NOTHING };

  const given = readValues(item, composition);
  const usable = given !== null && isPlausible(given);
  const values = usable ? given : ESTIMATED_VALUES.get(item.productId);
  if (!values) return { status: given ? "implausible" : "noValues", values: null };

  const portions = portionsPerPackage(item, values);
  if (!portions) return { status: "noWeight", values: null };

  let status = "given";
  if (usable && given.corrected) status = "corrected";
  if (!usable || item.productId in PIECE_GRAMS) status = "estimated";
  return { status, values: addTo({ ...NOTHING }, values, portions * item.quantity) };
}

function addTo(sum, values, factor) {
  for (const key of Object.keys(sum)) sum[key] += values[key] * factor;
  return sum;
}

function isInCategory(item, categories) {
  return (item.parentCategoryIds ?? []).some((id) => categories.has(id));
}

// Nährwerte pro 100 g oder 100 ml, oder null, wenn es keine gibt.
function readValues(item, composition) {
  for (const entry of composition?.nutritionalValues ?? []) {
    const portion = /^100\s*(g|ml)$/.exec(entry.portion);
    if (!portion) continue;

    const amount = (key) => entry.values[key]?.amount;
    const energy = readEnergy(amount("energyKJ"), amount("energyKCal"));
    if (energy === null) continue;

    // Fehlen neben der Energie einzelne Werte, bedeutet das bei knuspr.de
    // „nichts drin“ (Kohlenhydrate im Fisch, Fett im Saft).
    const values = {
      kcal: energy.kcal,
      protein: amount("protein") ?? 0,
      fat: amount("fats") ?? 0,
      sugar: amount("sugars") ?? 0,
      carbs: amount("carbohydrates") ?? 0,
      per: portion[1],
      corrected: energy.swapped,
    };
    // Energie ganz ohne Nährstoffe gibt es nur bei Getränken (Alkohol).
    const isEmpty = values.protein + values.fat + values.sugar + values.carbs === 0;
    if (isEmpty && values.kcal > 20 && item.unit !== "l") continue;

    applyCorrections(item.productId, values);
    return values;
  }
  return null;
}

// Ein Wert in kJ ist das 4,2-Fache des Werts in kcal. Ist es andersherum, sind die
// beiden Angaben vertauscht.
function readEnergy(kJ, kcal) {
  if (kcal == null) return kJ == null ? null : { kcal: kJ / 4.184, swapped: false };
  const swapped = kJ > 0 && kcal / kJ > 3.5 && kcal / kJ < 5;
  return { kcal: swapped ? kJ : kcal, swapped };
}

function applyCorrections(productId, values) {
  for (const [key, [wrong, right]] of Object.entries(CORRECTIONS[productId] ?? {})) {
    if (values[key] !== wrong) continue;
    values[key] = right;
    values.corrected = true;
  }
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
    if (isInCategory(item, ICE_CREAM_CATEGORIES)) return null;
    const isOil = fat > 70; // Öl, Mayonnaise
    return amount * (isOil ? 0.92 : 1);
  }
  return (PIECE_GRAMS[item.productId] ?? 0) / 100 || null; // Stückware
}
