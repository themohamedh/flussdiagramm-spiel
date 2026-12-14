# Prüfung der lokalen Lernhilfe

Stand 14. Dezember 2026. Ausgangspunkte waren der Simulator `c690f8a`, der lokale Toni `6eab1df` und der ältere adaptive Entwurf `fe2d6bb`.

## Wiederholbare Tests

- `npm test` prüft unter anderem die synchronen Toni-Dateien in beiden Spieleinstiegen, lokale Quellen, Simulatorphasen, Cache-Einträge und das Fehlen der früheren Netz- und Sprachaufrufe.
- `npm run test:e2e -- --workers=3` enthält die [adaptiven Übungen](../../tests/e2e/toni-2.spec.mjs), die [Karten- und Prüfungsgrenzen](../../tests/e2e/toni-local.spec.mjs) und das [Offline-Update](../../tests/e2e/toni-glass.spec.mjs). Die Prüfungen umfassen pro Einstieg alle 15 Karten, Fehlerwiederholung, Nachfragen, Moduswechsel mit offenem Chat, blockierten Speicher, Übernahme eines alten Formats und Löschen.
- `npx playwright test -c playwright.glass.config.mjs` prüft die Glasdarstellung in drei Bildschirmgrößen. `npm run build:glass` reproduziert das Glas-Bundle. `npm run build:app` erzeugt die lokalen Webdateien für die native App.

## Zusätzlich lokal geprüft

- Je zehn Zustände pro Einstieg direkt mit `6eab1df` verglichen. Markierungen, Hinweise, Verbindungen, Auswertungen und Erklärungsfenster stimmten vor und nach der Abgabe sowie nach Änderungen und beim Lösen überein.
- Die Stände `c690f8a` und `6eab1df` jeweils lokal installiert, im Simulator einen Zug gespeichert und den Service Worker aktualisiert. Die Runde ließ sich offline fortsetzen und erneut laden. Der Simulator beantwortete eine Fachfrage. Im Hauptspiel funktionierten die lokale Erklärung und das Praxisbeispiel.
- Chrome for Testing 160, Edge 159 und Playwright-WebKit 27.2 unter Linux bei 320, 390, 820 und 1440 Pixeln Breite. Der Test führte über das Spielfeld und den Chat zum Simulator und prüfte Touch oder Tastatur. Bei den Fragen gab es keine externen Requests, keine Fetch- oder XHR-Aufrufe und keine Schreibzugriffe über das Netz.
- Alle 14 externen Belegadressen aus dem Fragenkatalog antworteten beim separaten Linktest mit HTTP 200. Die [fachliche Zuordnung](../tarif-toni-glass.md) stammt aus dem geprüften Katalog.

Die Geräteansichten sind emuliert. Physisches iPhone, iPad, Safari, Screenreader und eine iOS-Installation wurden nicht getestet. Der App-Webbuild wurde lokal über HTTP geprüft.

[Beispiel auf dem Desktop](beispiel.png) · [Übung und Einstellungen auf schmalem Bildschirm](format.png)
