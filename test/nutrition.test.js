// Aufruf: node --test
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const context = vm.createContext({});
for (const file of ["corrections.js", "estimates.js", "nutrition.js"]) {
  vm.runInContext(readFileSync(path.join(__dirname, "../extension", file), "utf8"), context);
}
const FOODS = vm.runInContext("FOODS", context);
const CORRECTIONS = vm.runInContext("CORRECTIONS", context);
const PIECE_GRAMS = vm.runInContext("PIECE_GRAMS", context);

const values = (portion, kJ, kcal, fats, carbohydrates, sugars, protein) => ({
  portion,
  values: {
    energyKJ: { amount: kJ },
    energyKCal: { amount: kcal },
    fats: { amount: fats },
    carbohydrates: { amount: carbohydrates },
    sugars: { amount: sugars },
    protein: { amount: protein },
  },
});

// Echte Angaben von knuspr.de, abgerufen am 25.12.2026
const quark = values("100 g", 281, 66, 0.2, 4.1, 4.1, 12);
const oil = values("100 g", 3378, 822, 91.3, 0, 0, 0);
const salmonWithoutComma = values("100 g", 924, 222, 157, null, null, 202);

function sum(item, nutrition) {
  const product = { productId: 999999999, productName: "Test", quantity: 1, unit: "kg", volume: "1", parentCategoryIds: [532], ...item };
  const compositions = new Map(nutrition ? [[product.productId, { nutritionalValues: [nutrition] }]] : []);
  // Umweg über JSON, weil die Objekte aus einem anderen Kontext stammen
  const { totals, rows } = JSON.parse(JSON.stringify(context.calculateCart([product], compositions)));
  return { totals, row: rows[0], status: rows[0].status };
}
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} statt ${expected}`);

test("rechnet Gewicht und Menge ein", () => {
  const { totals } = sum({ volume: "0.2500", quantity: 4 }, quark);
  near(totals.kcal, 660);
  near(totals.protein, 120);
  near(totals.fat, 2);
  near(totals.sugar, 41);
});

test("versteht 100g ohne Leerzeichen und 100 ml", () => {
  near(sum({}, { ...quark, portion: "100g" }).totals.kcal, 660);
  near(sum({ unit: "l" }, { ...quark, portion: "100 ml" }).totals.kcal, 660);
});

test("rechnet Öl über die Dichte um", () => {
  near(sum({ unit: "l" }, oil).totals.kcal, 822 * 9.2);
});

test("rechnet kJ um, wenn kcal fehlen", () => {
  near(sum({}, values("100 g", 418.4, null, 0, 25, 25, 0)).totals.kcal, 1000);
});

test("zählt fehlende Einzelwerte als 0", () => {
  const { totals, status } = sum({}, values("100 g", 881, 211, 14.2, null, null, 21));
  near(totals.sugar, 0);
  near(totals.protein, 210);
  assert.equal(status, "given");
});

test("nennt Lebensmittel, die nicht mitgerechnet werden", () => {
  assert.equal(sum({}, null).status, "noValues");
  assert.equal(sum({}, values("100 g", null, null, null, null, null, null)).status, "noValues");
  assert.equal(sum({ unit: "piece", volume: "10" }, quark).status, "noWeight");
  assert.equal(sum({ unit: "l", parentCategoryIds: [510, 511] }, quark).status, "noWeight");
  const salmon = sum({ volume: "0.25" }, salmonWithoutComma);
  assert.equal(salmon.status, "implausible");
  assert.equal(salmon.row.values, null);
  assert.equal(salmon.totals.protein, 0);
});

test("rechnet Haushaltswaren und Tierfutter nicht mit", () => {
  for (const category of [773, 700, 712, 847]) {
    const { totals, status } = sum({ parentCategoryIds: [category] }, quark);
    assert.equal(totals.kcal, 0);
    assert.equal(status, "notFood");
  }
});

test("kennt Wasser ohne Nährwerte", () => {
  const { row, status } = sum({ parentCategoryIds: [115, 119], unit: "l" }, null);
  assert.equal(status, "given");
  assert.deepEqual(row.values, { kcal: 0, protein: 0, fat: 0, sugar: 0 });
});

test("liefert je Produkt die Werte für die gesamte Menge", () => {
  const items = [
    { productId: 1, productName: "Quark", quantity: 4, textualAmount: "250 g", unit: "kg", volume: "0.25" },
    { productId: 119922, productName: "Huhn", quantity: 2, textualAmount: "500 g", unit: "kg", volume: "0.5" },
  ];
  const { totals, rows } = context.calculateCart(items, new Map([[1, { nutritionalValues: [quark] }]]));
  assert.deepEqual([rows[0].name, rows[0].quantity, rows[0].size], ["Quark", 4, "250 g"]);
  near(rows[0].values.protein, 120);
  near(rows[1].values.protein, 233);
  near(totals.protein, 353);
});

test("rechnet Hähnchenbrust ohne Angabe mit Ersatzwerten", () => {
  const { totals, status } = sum({ productId: 119922, volume: "0.5000", quantity: 2 }, null);
  near(totals.kcal, 1090);
  near(totals.protein, 233);
  assert.equal(status, "estimated");
});

test("zieht bei Ersatzwerten den Knochenanteil ab", () => {
  near(sum({ productId: 11308, volume: "1" }, null).totals.protein, 186 * 0.67);
});

test("nimmt Angaben von knuspr.de, sobald es sie gibt", () => {
  const { totals, status } = sum({ productId: 119922 }, quark);
  near(totals.protein, 120);
  assert.equal(status, "given");
});

test("rechnet Eier über das geschätzte Gewicht", () => {
  const egg = values("100 g", 640, 153, 11, 0.5, 0.5, 13);
  const { totals, status } = sum({ productId: 96170, unit: "piece", volume: "10.0000" }, egg);
  near(totals.protein, 78); // 10 Eier zu 60 g ohne Schale
  assert.equal(status, "estimated");
});

test("ersetzt unmögliche Angaben, wenn es einen Ersatzwert gibt", () => {
  const { totals, status } = sum({ productId: 119922 }, salmonWithoutComma);
  near(totals.protein, 233);
  assert.equal(status, "estimated");
});

test("erkennt vertauschte kJ und kcal", () => {
  const { totals, status } = sum({}, values("100 g", 152, 636, 8, 0, 0, 20));
  near(totals.kcal, 1520);
  assert.equal(status, "corrected");
  assert.equal(sum({}, quark).status, "given");
});

test("korrigiert bekannte Fehler, aber nur, solange sie bestehen", () => {
  const wrong = sum({ productId: 17562, volume: "0.25" }, salmonWithoutComma);
  near(wrong.totals.protein, 50.5);
  near(wrong.totals.fat, 39.25);
  assert.equal(wrong.status, "corrected");

  const fixed = sum({ productId: 17562 }, values("100 g", 924, 222, 15.5, 0, 0, 20));
  near(fixed.totals.protein, 200);
  assert.equal(fixed.status, "given");
});

test("rechnet feste Produkte ohne Nährstoffe nicht mit null Eiweiß", () => {
  const onlyEnergy = values("100 g", 1333, 321, null, null, null, null);
  assert.equal(sum({}, onlyEnergy).status, "noValues");
  near(sum({ productId: 8145 }, onlyEnergy).totals.protein, 240);
  near(sum({ unit: "l" }, onlyEnergy).totals.kcal, 3210); // Alkohol
});

test("die Korrekturen sind in sich stimmig", () => {
  for (const [id, fields] of Object.entries(CORRECTIONS)) {
    for (const [key, [wrong, right]] of Object.entries(fields)) {
      assert.ok(["kcal", "protein", "fat", "sugar"].includes(key), id);
      assert.notEqual(wrong, right, id);
    }
  }
});

test("die Ersatzwerte sind in sich stimmig", () => {
  const seen = new Set();
  for (const [name, kcal, protein, fat, sugar, articles] of FOODS) {
    assert.ok(protein + fat + sugar <= 100, name);
    // Mit dem Zucker allein fehlen Stärke und Säuren, deshalb nur eine Untergrenze.
    assert.ok(kcal * 1.1 + 5 >= 4 * protein + 9 * fat + 4 * sugar, name);
    for (const [share, ids] of Object.entries(articles)) {
      assert.ok(share > 0.2 && share <= 1, name);
      for (const id of ids) {
        assert.ok(!seen.has(id), `${id} ist doppelt zugeordnet`);
        seen.add(id);
      }
    }
  }
  for (const [id, grams] of Object.entries(PIECE_GRAMS)) {
    assert.ok(grams >= 20 && grams <= 2000, id);
  }
});
