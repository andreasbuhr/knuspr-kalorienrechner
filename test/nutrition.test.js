// Aufruf: node --test
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const context = vm.createContext({});
vm.runInContext(readFileSync(path.join(__dirname, "../extension/nutrition.js"), "utf8"), context);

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
  const product = { productId: 1, productName: "Test", quantity: 1, unit: "kg", volume: "1", parentCategoryIds: [532], ...item };
  const compositions = new Map(nutrition ? [[1, { nutritionalValues: [nutrition] }]] : []);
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
  near(sum({}, values("100 g", 418.4, null, 0, 0, 0, 0)).totals.kcal, 1000);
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
