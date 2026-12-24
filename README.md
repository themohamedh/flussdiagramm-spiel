# flussdiagramm-spiel

Interaktives webbasiertes Lernspiel mit Flussdiagramm und Einsetz-Puzzle zum Thema Tarifrunde, Streik und Arbeitsrecht.

## Tarifverhandlungs-Simulator 1.0

Öffne über die Startseite den [Simulator](simulator.html). Wähle eine Branche und starte als Arbeitnehmer, Gewerkschaftsvertreter oder Arbeitgeber. Setze vor jeder Entscheidung ein Ziel. Tarif Toni erklärt die Folgen und zeigt auf Wunsch Hintergrundwissen. Vergleiche nach dem Fachcheck zwei Verläufe aus unterschiedlichen Rollen.

- Im Simulator öffnet „Toni fragen“ die Hilfe zur Phase und ein Eingabefeld für eigene Fragen. Das funktioniert lokal und ohne Konto.
- Der Browser speichert eine Runde unter `tarif-simulator:1`. Ein Rollenwechsel ersetzt sie nach Bestätigung. Auf gemeinsam genutzten Geräten nach dem Spielen „Zur Auswahl“ und „Runde löschen“ wählen.
- Für die Offline-Nutzung die Seite einmal online über HTTPS oder localhost öffnen und die Installation des Service Workers abwarten. Der native Build bündelt die Dateien direkt.
- [Spielmodell, Quellen und Testbericht](docs/simulator/README.md) · [Rollenauswahl](docs/simulator/rollen.webp) · [Mobile Ansicht](docs/simulator/mobil.webp) · [Urabstimmung](docs/simulator/votum.webp) · [Auswertung](docs/simulator/ergebnis.webp)

## Web-App

- `index.html` enthält die statische Hauptanwendung und die Spiellogik.
- `unterrichtsmaterial.js` enthält Lerntexte und Quellenwissen.
- `tarif-toni.js`, `tarif-toni-robot.js` und `tarif-toni.css` enthalten den Lernbegleiter, seine SVG-Figur und die Darstellung.
- `manifest.webmanifest` und `service-worker.js` stellen die PWA-Basis bereit.
- `liquid-glass.css` enthält das visuelle Grunddesign.

## Tarif Toni offline nutzen

Im Lernmodus die Figur oder „Toni fragen“ öffnen. „Warum passt das (nicht)?“ erklärt die letzte Zuordnung. Über das Auswahlfeld lassen sich frühere Karten prüfen. Fragen wie „Was bedeutet Nachwirkung?“ oder „Wer darf einen Tarifvertrag abschließen?“ führen zu kurzen, redaktionell hinterlegten Antworten. Bei unklaren Fragen bietet Toni eine Auswahl an.

Die Web-App und der Simulator verwenden den [lokalen Themenkatalog](toni-wissen.js). Es gibt keine Serverfunktion für Fragen und keine Schlüssel einzurichten. Die Links öffnen die Quellen erst beim Anklicken. Im Prüfungsmodus bleibt Toni auch nach der Abgabe neutral. Sobald alle Felder belegt sind, kannst du mit „Prüfen“ die Zuordnungen auswerten oder mit „Lösung anzeigen“ die Musterlösung einblenden.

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

Den lokalen Themenkatalog und alle Fragen der Simulatorphasen prüfen

```powershell
npm run test:toni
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

Tarif Toni 2.0 steht zwischen Spielsteuerung und Spielfeld. Die Farben und Einstellungen bleiben lokal gespeichert, der Chatverlauf bleibt nur im Arbeitsspeicher. Siehe [Gestaltung, Prüfungsgrenzen und Tests](docs/tarif-toni-glass.md).

## iOS-App

Eine native SwiftUI-Version liegt im Ordner [`ios`](ios/README.md).


## Designreferenz

Siehe [`APPLE_WEB_DESIGN_SYSTEM.md`](APPLE_WEB_DESIGN_SYSTEM.md) für die Apple-inspirierte UI-Spezifikation.

Im Lernmodus öffnet „Karte üben“ eine Übung zur Auswahl. „Feld üben“ bezieht sich auf die besetzte Station. „Wiederholen“ greift offene Fehler der Runde auf. Unter „Lerneinstellungen“ lässt sich das Übungsformat auf diesem Gerät speichern und wieder löschen.

Nach einer vollständig richtig gelösten Lernrunde zeigt [Tonis Lernbericht](docs/lernbericht/README.md), welche Wortkarten direkt passten, wo du nachgebessert hast und welche Denkfrage du als Nächstes üben kannst. Die Auswertung bleibt im Arbeitsspeicher der Runde.
