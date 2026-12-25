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
  return JSON.parse(JSON.stringify(context.sumNutrition([product], compositions)));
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
  const { totals, skipped } = sum({}, values("100 g", 881, 211, 14.2, null, null, 21));
  near(totals.sugar, 0);
  near(totals.protein, 210);
  assert.deepEqual(skipped.noValues, []);
});

test("nennt Lebensmittel, die nicht mitgerechnet werden", () => {
  assert.deepEqual(sum({}, null).skipped.noValues, ["Test"]);
  assert.deepEqual(sum({}, values("100 g", null, null, null, null, null, null)).skipped.noValues, ["Test"]);
  assert.deepEqual(sum({ unit: "piece", volume: "10" }, quark).skipped.noWeight, ["Test"]);
  assert.deepEqual(sum({ unit: "l", parentCategoryIds: [510, 511] }, quark).skipped.noWeight, ["Test"]);
  const salmon = sum({ volume: "0.25" }, salmonWithoutComma);
  assert.deepEqual(salmon.skipped.implausible, ["Test"]);
  assert.equal(salmon.totals.protein, 0);
});

test("lässt Haushaltswaren, Tierfutter und Wasser still weg", () => {
  for (const category of [773, 700, 712, 847, 119]) {
    const { totals, skipped } = sum({ parentCategoryIds: [category] }, quark);
    assert.equal(totals.kcal, 0);
    assert.deepEqual(Object.values(skipped).flat(), []);
  }
});

test("rechnet Hähnchenbrust ohne Angabe mit Ersatzwerten", () => {
  const { totals, estimated, skipped } = sum({ productId: 119922, volume: "0.5000", quantity: 2 }, null);
  near(totals.kcal, 1090);
  near(totals.protein, 233);
  assert.deepEqual(estimated, ["Test"]);
  assert.deepEqual(Object.values(skipped).flat(), []);
});

test("zieht bei Ersatzwerten den Knochenanteil ab", () => {
  near(sum({ productId: 11308, volume: "1" }, null).totals.protein, 186 * 0.67);
});

test("nimmt Angaben von knuspr.de, sobald es sie gibt", () => {
  const { totals, estimated } = sum({ productId: 119922 }, quark);
  near(totals.protein, 120);
  assert.deepEqual(estimated, []);
});

test("rechnet Eier über das geschätzte Gewicht", () => {
  const egg = values("100 g", 640, 153, 11, 0.5, 0.5, 13);
  const { totals, estimated } = sum({ productId: 96170, unit: "piece", volume: "10.0000" }, egg);
  near(totals.protein, 78); // 10 Eier zu 60 g ohne Schale
  assert.deepEqual(estimated, ["Test"]);
});

test("ersetzt unmögliche Angaben, wenn es einen Ersatzwert gibt", () => {
  const { totals, estimated } = sum({ productId: 119922 }, salmonWithoutComma);
  near(totals.protein, 233);
  assert.deepEqual(estimated, ["Test"]);
});

test("erkennt vertauschte kJ und kcal", () => {
  const { totals, corrected } = sum({}, values("100 g", 152, 636, 8, 0, 0, 20));
  near(totals.kcal, 1520);
  assert.deepEqual(corrected, ["Test"]);
  assert.deepEqual(sum({}, quark).corrected, []);
});

test("korrigiert bekannte Fehler, aber nur, solange sie bestehen", () => {
  const wrong = sum({ productId: 17562, volume: "0.25" }, salmonWithoutComma);
  near(wrong.totals.protein, 50.5);
  near(wrong.totals.fat, 39.25);
  assert.deepEqual(wrong.corrected, ["Test"]);

  const fixed = sum({ productId: 17562 }, values("100 g", 924, 222, 15.5, 0, 0, 20));
  near(fixed.totals.protein, 200);
  assert.deepEqual(fixed.corrected, []);
});

test("rechnet feste Produkte ohne Nährstoffe nicht mit null Eiweiß", () => {
  const onlyEnergy = values("100 g", 1333, 321, null, null, null, null);
  assert.deepEqual(sum({}, onlyEnergy).skipped.noValues, ["Test"]);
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
