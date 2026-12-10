# Spielvorschau und Testnachweise

![Überarbeitetes Spielfeld auf dem Desktop](Nachher-Desktop-Spiel.webp)

Im Lernmodus landet „Warnstreiks“ zunächst auf Schritt 1. Das Feld zeigt „Falsch“, die Erklärung verweist auf die IG Metall. Nach dem Einsetzen von „Kündigung TV“ zeigt das Feld „Richtig“ und der Zähler steigt auf 1 von 15. [Spielablauf als Video (14 Sekunden)](Spielablauf.mp4) · [Fehlversuch](Fehlversuch.webp) · [Korrektur](Korrektur.webp) · [Tastaturfokus](Tastatur.webp)

## Vorher und nachher

Der Vergleich zeigt den öffentlichen Ausgangsstand `d920f0a` und die überarbeitete Oberfläche. Beide Aufnahmen verwenden dieselbe Fenstergröße. Die Spielfeldansicht beginnt jeweils nach dem Sprung über „Zum Flussdiagramm“.

| Ansicht in CSS-Pixeln | Einstieg | Spielfeld |
|---|---|---|
| Desktop · 1440 × 900 | [Vorher](Vorher-Desktop.webp) · [Nachher](Nachher-Desktop.webp) | [Vorher](Vorher-Desktop-Spiel.webp) · [Nachher](Nachher-Desktop-Spiel.webp) |
| iPhone hoch · 393 × 852 | [Vorher](Vorher-iPhone-Hoch.webp) · [Nachher](Nachher-iPhone-Hoch.webp) | [Vorher](Vorher-iPhone-Hoch-Spiel.webp) · [Nachher](Nachher-iPhone-Hoch-Spiel.webp) |
| iPhone quer · 852 × 393 | [Vorher](Vorher-iPhone-Quer.webp) · [Nachher](Nachher-iPhone-Quer.webp) | [Vorher](Vorher-iPhone-Quer-Spiel.webp) · [Nachher](Nachher-iPhone-Quer-Spiel.webp) |
| iPad hoch · 820 × 1180 | [Vorher](Vorher-iPad-Hoch.webp) · [Nachher](Nachher-iPad-Hoch.webp) | [Vorher](Vorher-iPad-Hoch-Spiel.webp) · [Nachher](Nachher-iPad-Hoch-Spiel.webp) |
| iPad quer · 1180 × 820 | [Vorher](Vorher-iPad-Quer.webp) · [Nachher](Nachher-iPad-Quer.webp) | [Vorher](Vorher-iPad-Quer-Spiel.webp) · [Nachher](Nachher-iPad-Quer-Spiel.webp) |

## Abnahme auf Windows

| Prüfung | Ergebnis |
|---|---|
| Statische Prüfungen und API-Tests einschließlich Unterverzeichnis | 41 bestanden |
| Chromium mit abgeschaltetem WebGL, Desktop und Mobil | 68 bestanden, 10 gemäß Projektkonfiguration übersprungen |
| Glasdarstellung mit WebGL über SwiftShader | 3 bestanden |
| Richtige und falsche Platzierung am lokalen Spieleinstieg | In allen fünf Ansichten per Maus oder Touch geprüft |
| Fokus und Kontrast | Sichtbarer 3-Pixel-Fokusring, Dialogrückkehr, reduzierte Bewegung und Systemkontrast geprüft |
| App-Paket | Webressourcen mit `node scripts/build-app.mjs` erstellt |

Playwright steuerte Chromium 149 auf Windows. iPhone und iPad sind emulierte Touch-Ansichten in Hoch- und Querformat. Der Testumfang schließt die native iOS-App und Safari auf Apple-Hardware aus.

Die Tests für den Kernablauf stehen in [karteninteraktion.spec.mjs](../../tests/e2e/karteninteraktion.spec.mjs). Sie verwenden Mausklicks, Tastendrücke und Touchereignisse des Browsers einschließlich `touchCancel`. Die vorhandenen Browserfälle decken auch Prüfungsmodus, Lernquellen, Offline-Spiel und manuelle Ansichten ab.

## Lokal nachspielen

Im Projektordner startet `node scripts/serve-static.mjs` das Spiel unter [localhost:4173](http://127.0.0.1:4173/). Die vollständige Funktionsprüfung läuft mit `npm run test:all`, die zusätzliche Glasprüfung mit `npx playwright test -c playwright.glass.config.mjs`.
