# Nährwerte für den Knuspr-Warenkorb

Browser-Erweiterung, die auf [knuspr.de](https://www.knuspr.de) die Summe von
kcal, Eiweiß, Fett und Zucker aller Lebensmittel im Warenkorb anzeigt.
Die Anzeige läuft bei jeder Änderung mit. Es gibt nichts zu bedienen und nichts
einzustellen.

![Anzeige im Warenkorb](docs/screenshot.jpg)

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

Verwendet werden nur Angaben von knuspr.de. Geschätzt wird nichts, mit einer
Ausnahme: Ist ein Produkt in Litern verkauft, aber pro 100 g ausgezeichnet, gilt
1 l = 1 kg, bei Öl und Mayonnaise 0,92 kg.

Tierbedarf, Drogerie, Haushalt, Babyartikel (außer Nahrung) und Mineralwasser
werden still übergangen. Lebensmittel, die nicht mitgerechnet werden können,
nennt die Anzeige mit dem Grund:

| Grund | Beispiel |
|---|---|
| Ohne Nährwertangabe | viel frisches Obst und Gemüse, einiges Frischfleisch |
| Ohne Gewichtsangabe | Stückware wie Eier („10 Stk“), Eis in Millilitern |
| Nährwertangabe unmöglich | Lachsfilet mit 202 g Eiweiß pro 100 g |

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
  nutrition.js    Rechnung, ohne Netzwerk und ohne DOM
  content.js      Abfragen und Anzeige
  content.css
  icons/
test/             Tests der Rechnung, Aufruf: node --test
docs/             Bildschirmfoto
```
