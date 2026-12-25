// Lädt Warenkorb und Nährwerte von knuspr.de und zeigt die Summen an.

const CART_URL = `${location.origin}/services/frontend-service/v2/cart`;
const COMPOSITION_URL = `${location.origin}/api/v1/products/composition`;
const PANEL_ID = "knuspr-naehrwerte";

const compositions = new Map(); // productId → Nährwertangaben, für diese Seite

async function getJson(url) {
  const response = await fetch(url, { credentials: "include" });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
}

async function loadCart() {
  // Der Zusatz unterscheidet unsere Abfrage von denen der Seite, siehe unten.
  const cart = await getJson(`${CART_URL}?source=naehrwerte`);
  return Object.values(cart.data.items);
}

async function loadCompositions(items) {
  const ids = items.map((item) => item.productId).filter((id) => !compositions.has(id));
  if (ids.length === 0) return;
  const query = ids.map((id) => `products=${id}`).join("&");
  const found = await getJson(`${COMPOSITION_URL}?${query}`);
  for (const id of ids) {
    compositions.set(id, found.find((entry) => entry.productId === id));
  }
}

let latestRun = 0;

async function refresh() {
  const run = ++latestRun;
  let content;
  try {
    const items = await loadCart();
    await loadCompositions(items);
    content = items.length > 0 ? renderResult(sumNutrition(items, compositions)) : [];
  } catch (error) {
    console.warn("Nährwerte:", error);
    content = [element("p", "Nährwerte konnten nicht geladen werden.")];
  }
  if (run === latestRun) show(content); // sonst ist schon eine neuere unterwegs
}

// ---- Anzeige ----

function element(tag, ...children) {
  const node = document.createElement(tag);
  node.append(...children);
  return node;
}

function renderResult({ totals, estimated, corrected, skipped }) {
  const number = (value) => Math.round(value).toLocaleString("de-DE");
  const cell = (value, label) => element("div", element("dd", value), element("dt", label));

  const content = [
    element("h2", "Nährwerte im Warenkorb"),
    element(
      "dl",
      cell(number(totals.kcal), "kcal"),
      cell(`${number(totals.protein)} g`, "Eiweiß"),
      cell(`${number(totals.fat)} g`, "Fett"),
      cell(`${number(totals.sugar)} g`, "Zucker"),
    ),
  ];
  for (const [title, names] of [
    ["Davon geschätzt", estimated],
    ["Angabe von knuspr.de korrigiert", corrected],
  ]) {
    if (names.length === 0) continue;
    content.push(element("h3", `${title} (${names.length})`));
    content.push(element("p", names.join(", ")));
  }

  const reasons = [
    ["Ohne Nährwertangabe", skipped.noValues],
    ["Ohne Gewichtsangabe", skipped.noWeight],
    ["Nährwertangabe unmöglich", skipped.implausible],
  ].filter(([, names]) => names.length > 0);

  if (reasons.length > 0) content.push(element("h3", "Nicht mitgerechnet"));
  for (const [reason, names] of reasons) {
    content.push(element("p", `${reason} (${names.length}): ${names.join(", ")}`));
  }
  return content;
}

function show(content) {
  document.getElementById(PANEL_ID)?.remove();
  if (content.length === 0) return;
  const panel = element("aside", ...content);
  panel.id = PANEL_ID;
  document.body.append(panel);
}

// ---- Start ----

// Nach jeder Änderung lädt die Seite ihren Warenkorb neu. Das sehen wir hier und
// rechnen dann auch neu. So hängt nichts am Aufbau der Seite.
let timer;
new PerformanceObserver((list) => {
  if (list.getEntriesByName(CART_URL).length === 0) return;
  clearTimeout(timer);
  timer = setTimeout(refresh, 200);
}).observe({ type: "resource" });

refresh();
