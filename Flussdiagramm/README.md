# flussdiagramm-spiel

Interaktives webbasiertes Lernspiel mit Flussdiagramm und Einsetz-Puzzle zum Thema Tarifrunde, Streik und Arbeitsrecht.

## Web-App

- `index.html` enthält die statische Hauptanwendung und die Spiellogik.
- `unterrichtsmaterial.js` enthält Lerntexte und Quellenwissen.
- `tarif-toni.js`, `tarif-toni-robot.js` und `tarif-toni.css` enthalten den Lernbegleiter, seine SVG-Figur und die Darstellung.
- `manifest.webmanifest` und `service-worker.js` stellen die PWA-Basis bereit.
- `liquid-glass.css` enthält das visuelle Grunddesign.

## Tests

Einmalig nach dem Klonen oder wenn Abhängigkeiten fehlen:

```powershell
npm install
npx playwright install chromium
```

Statische Prüfung ohne Browser:

```powershell
npm run test:static
```

Browser-E2E-Smokes für Desktop und Handy:

```powershell
npm run test:e2e
```

Kompletter Testlauf:

```powershell
npm run test:all
```

Dependency-freier PowerShell-Fallback, falls Node.js oder npm in der aktuellen Shell nicht verfügbar sind:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\check-static.ps1
```

Die Prüfungen validieren unter anderem Karten, Slots, Lösungszuordnung, Lernmaterial, Lösungssperre, Prüfungsmodus-Markierungen, Toni-Positionierung, lokale Asset-Referenzen, Manifest-Icons und Service-Worker-Cacheeinträge. Die E2E-Smokes decken Startzustand, Lernmodus, richtige und falsche Prüfungsabgabe, Lösung anzeigen und mobile Layout-Stabilität ab.

Tarif Toni 2.0 steht zwischen Spielsteuerung und Spielfeld. Die Farben und Einstellungen bleiben lokal gespeichert, der Chatverlauf bleibt nur im Arbeitsspeicher. Der lokale Katalog in `toni-wissen.js` beantwortet Fachfragen. „Warum passt das (nicht)?“ erklärt gesetzte Karten. Externe Quellenlinks brauchen Internet. Im Prüfungsmodus bleibt Toni auch nach der Abgabe neutral. Sobald alle Felder belegt sind, kannst du mit „Prüfen“ die Zuordnungen auswerten oder mit „Lösung anzeigen“ die Musterlösung einblenden.

## iOS-App

Eine native SwiftUI-Version liegt im Ordner [`ios`](ios/README.md).


## Designreferenz

Siehe [`APPLE_WEB_DESIGN_SYSTEM.md`](APPLE_WEB_DESIGN_SYSTEM.md) für die Apple-inspirierte UI-Spezifikation.

Im Lernmodus öffnet „Karte üben“ eine Übung zur Auswahl. „Feld üben“ bezieht sich auf die besetzte Station. „Wiederholen“ greift offene Fehler der Runde auf. Unter „Lerneinstellungen“ lässt sich das Übungsformat auf diesem Gerät speichern und wieder löschen.
