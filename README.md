# Nährwerte für den Knuspr-Warenkorb

Browser-Erweiterung, die auf [knuspr.de](https://www.knuspr.de) die Summe von
kcal, Eiweiß, Fett und Zucker aller Lebensmittel im Warenkorb anzeigt.
Die Anzeige läuft bei jeder Änderung mit. Ein Klick darauf öffnet eine Tabelle mit
allen Produkten und ihren Werten für die gesamte Menge im Warenkorb, ein weiterer
Klick schließt sie wieder. Einzustellen gibt es nichts.

![Anzeige im Warenkorb](docs/screenshot.jpg)

Aufgeklappt, mit Beispieldaten:

![Tabelle mit allen Produkten](docs/tabelle.png)

Privates Projekt, keine offizielle Erweiterung von Knuspr.

## Installieren

Es gibt keinen Build-Schritt. Der Ordner `extension` ist die fertige Erweiterung.

**Safari**

1. Einstellungen → Erweitert → „Funktionen für Web-Entwickler anzeigen“ einschalten.
2. Einstellungen → Entwickler → „Temporäre Erweiterung hinzufügen …“ und den Ordner `extension` wählen.
3. knuspr.de öffnen und der Erweiterung den Zugriff auf die Seite erlauben.

Nach einem Neustart von Safari muss Schritt 2 wiederholt werden.

**Chrome und Edge:** `chrome://extensions` oder `edge://extensions` öffnen,
Entwicklermodus einschalten, „Entpackte Erweiterung laden“, Ordner `extension` wählen.

**Firefox:** `about:debugging#/runtime/this-firefox` öffnen, „Temporäres Add-on laden“,
`extension/manifest.json` wählen.

## So wird gerechnet

Für jedes Produkt: Nährwert pro 100 g × Gewicht der Packung × Menge.

Angaben von knuspr.de haben Vorrang. Ist ein Produkt in Litern verkauft, aber
pro 100 g ausgezeichnet, gilt 1 l = 1 kg, bei Öl und Mayonnaise 0,92 kg.

Tierbedarf, Drogerie, Haushalt und Babyartikel (außer Nahrung) zählen nicht mit und
stehen nur in der Tabelle, als „kein Lebensmittel“. Mineralwasser zählt mit null.

### Ersatzwerte

Vielen frischen Produkten fehlen auf knuspr.de die Nährwerte, zum Beispiel den
meisten Hähnchenbrustfilets. Stückware wie Eier hat dort kein Gewicht. Für beides
enthält `extension/estimates.js` feste Ersatzwerte:

- **Nährwerte** für 457 Artikel. Bei Fleisch & Fisch und Obst & Gemüse sind damit
  451 von 461 Artikeln ohne Angabe abgedeckt (Stand 25.12.2026).
- **Essbares Gewicht** für 97 Artikel, die es nur in Stück, Bund oder Packung gibt.
- **Essbarer Anteil** bei Ware mit Knochen, Schale oder Kern.

Die Anzeige nennt jedes so gerechnete Produkt unter „Davon geschätzt“.

Die Nährwerte stammen aus dem Bundeslebensmittelschlüssel, bei wenigen Lebensmitteln
von einem vergleichbaren Artikel auf knuspr.de. Gewichte und essbare Anteile sind
übliche Werte und geschätzt.

### Korrekturen

Einige Angaben auf knuspr.de sind offensichtlich falsch. Gefunden wurden sie mit einem
Vergleich: 9 kcal pro Gramm Fett und je 4 kcal pro Gramm Kohlenhydrate und Eiweiß
müssen ungefähr die angegebene Energie ergeben (Stand 25.12.2026, rund 9.000
Lebensmittel mit Nährwerten).

- **kJ und kcal vertauscht**, damals bei 13 Produkten. Das erkennt die Erweiterung selbst.
- **37 Einzelfälle** stehen in `extension/corrections.js`, jeweils mit falschem und
  richtigem Wert. Beispiel: Lachsfilet mit 202 statt 20,2 g Eiweiß pro 100 g.

Eine Korrektur gilt nur, solange knuspr.de den falschen Wert noch nennt. Betroffene
Produkte stehen in der Anzeige unter „Angabe von knuspr.de korrigiert“.

### Grenzen

- Was weder eine Angabe noch einen Ersatzwert hat, steht mit Grund unter
  „Nicht mitgerechnet“. Das betrifft auch neue Artikel, bis die Datei ergänzt ist,
  und Eis in Millilitern.
- Nährwerte von knuspr.de rechnet die Erweiterung auf das ganze Packungsgewicht um.
  Bei Ware mit Knochen oder Schale ist die Summe dann etwas zu hoch.

## Datenschutz und Abfragen

Die Erweiterung hat keinen eigenen Server, speichert nichts und verlangt keine
Berechtigungen außer dem Zugriff auf `www.knuspr.de`. Sie liest nur und verändert
den Warenkorb nie. Beim Laden einer Seite und nach jeder Änderung am Warenkorb
stellt sie höchstens zwei Abfragen:

| Abfrage | Zweck |
|---|---|
| `GET /services/frontend-service/v2/cart?source=naehrwerte` | Produkte, Menge, Gewicht, Kategorie |
| `GET /api/v1/products/composition?products=…` | Nährwerte, nur für neu hinzugekommene Produkte |

Beides sind Schnittstellen, die knuspr.de für die eigene Webseite nutzt. Sie sind
nicht öffentlich dokumentiert und können sich ändern.

## Aufbau

```
extension/        die Erweiterung (Manifest V3, JavaScript ohne Abhängigkeiten)
  manifest.json
  corrections.js  bekannte Fehler in den Angaben von knuspr.de
  estimates.js    Ersatzwerte für Produkte ohne Angaben
  nutrition.js    Rechnung, ohne Netzwerk und ohne DOM
  content.js      Abfragen und Anzeige
  content.css
  icons/
test/             Tests der Rechnung, Aufruf: node --test
docs/             Bildschirmfotos
```

## Quelle der Ersatzwerte

Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0 – Deutsche
Nährstoffdatenbank. Karlsruhe. <https://doi.org/10.25826/Data20251217-134202-0>,
Lizenz [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de). Die Werte sind
ausgewählt, auf eine Nachkommastelle gerundet und Artikeln von knuspr.de zugeordnet.
