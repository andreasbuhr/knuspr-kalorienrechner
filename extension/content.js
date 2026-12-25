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
  let result = null;
  try {
    const items = await loadCart();
    await loadCompositions(items);
    result = calculateCart(items, compositions);
  } catch (error) {
    console.warn("Nährwerte:", error);
  }
  if (run !== latestRun) return; // es ist schon eine neuere Abfrage unterwegs
  cart = result;
  render();
}

// ---- Anzeige ----

let cart = null; // letztes Ergebnis von calculateCart, null nach einem Fehler
let expanded = false; // zeigt die Tabelle mit allen Produkten

const STATUS_TEXT = {
  estimated: "geschätzt",
  corrected: "Angabe korrigiert",
  noValues: "ohne Nährwertangabe",
  noWeight: "ohne Gewichtsangabe",
  implausible: "Nährwertangabe unmöglich",
  notFood: "kein Lebensmittel",
};

function render() {
  let panel = document.getElementById(PANEL_ID);
  if (cart?.rows.length === 0) {
    panel?.remove();
    return;
  }
  if (!panel) {
    panel = element("aside");
    panel.id = PANEL_ID;
    panel.addEventListener("click", toggle);
    document.body.append(panel);
  }
  // Beim Neuzeichnen bleiben Tastaturfokus und Rollposition erhalten.
  const hadFocus = panel.contains(document.activeElement);
  const scrollTop = panel.querySelector(".details")?.scrollTop ?? 0;

  panel.classList.toggle("expanded", cart !== null && expanded);
  panel.replaceChildren(...renderContent());

  if (hadFocus) panel.querySelector("button")?.focus({ preventScroll: true });
  if (expanded) panel.querySelector(".details")?.scrollTo(0, scrollTop);
}

// Ein Klick auf die Anzeige klappt sie auf, der nächste wieder zu. Der Knopf im Kopf
// macht dasselbe für die Tastatur, sein Klick kommt ebenfalls hier an.
function toggle() {
  if (cart === null) return;
  expanded = !expanded;
  render();
}

function renderContent() {
  if (cart === null) return [element("p", "Nährwerte konnten nicht geladen werden.")];
  const { totals, rows } = cart;
  const details = expanded ? [renderTable(rows)] : renderNotes(rows);
  return [renderHeader(totals), ...details];
}

function renderHeader(totals) {
  const button = element("button", "Nährwerte im Warenkorb");
  button.type = "button";
  button.setAttribute("aria-expanded", expanded);

  const [kcal, protein, fat, sugar] = formatValues(totals);
  const cell = (value, label) => element("div", element("dd", value), element("dt", label));
  return element(
    "header",
    button,
    element("dl", cell(kcal, "kcal"), cell(protein, "Eiweiß"), cell(fat, "Fett"), cell(sugar, "Zucker")),
  );
}

function renderNotes(rows) {
  const names = (status) => rows.filter((row) => row.status === status).map((row) => row.name);
  const content = [];

  for (const [title, status] of [
    ["Davon geschätzt", "estimated"],
    ["Angabe von knuspr.de korrigiert", "corrected"],
  ]) {
    const list = names(status);
    if (list.length === 0) continue;
    content.push(element("h3", `${title} (${list.length})`), element("p", list.join(", ")));
  }

  const skipped = ["noValues", "noWeight", "implausible"].filter((status) => names(status).length > 0);
  if (skipped.length > 0) content.push(element("h3", "Nicht mitgerechnet"));
  for (const status of skipped) {
    const list = names(status);
    const reason = STATUS_TEXT[status][0].toUpperCase() + STATUS_TEXT[status].slice(1);
    content.push(element("p", `${reason} (${list.length}): ${list.join(", ")}`));
  }
  return content;
}

// Alle Produkte mit den Werten für die gesamte Menge, die energiereichsten zuerst.
function renderTable(rows) {
  const rank = ({ status, values }) => (values ? values.kcal : status === "notFood" ? -2 : -1);
  const sorted = [...rows].sort((a, b) => rank(b) - rank(a));

  const head = ["Produkt", "kcal", "Eiweiß", "Fett", "Zucker"].map((title) => {
    const cell = element("th", title);
    cell.scope = "col";
    return cell;
  });
  const body = sorted.map((row) => {
    const info = [`${row.quantity} × ${row.size}`, STATUS_TEXT[row.status]].filter(Boolean).join(", ");
    const name = element("th", row.name, element("small", info));
    name.scope = "row";
    return element("tr", name, ...formatValues(row.values).map((value) => element("td", value)));
  });
  const table = element("table", element("thead", element("tr", ...head)), element("tbody", ...body));
  const details = element("div", table);
  details.className = "details";
  return details;
}

function formatValues(values) {
  if (!values) return ["–", "–", "–", "–"];
  const number = (value) => Math.round(value).toLocaleString("de-DE");
  const { kcal, protein, fat, sugar } = values;
  return [number(kcal), `${number(protein)} g`, `${number(fat)} g`, `${number(sugar)} g`];
}

function element(tag, ...children) {
  const node = document.createElement(tag);
  node.append(...children);
  return node;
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
