# Flussdiagramm über den Wortkarten

![Diagramm und Wortkarten bei 1920 × 1040](nachher-1920.webp)

Auf der Startseite „Zum Flussdiagramm“ wählen. Bei 1920 × 1040 Pixeln misst die Diagrammfläche in Chromium jetzt 1809 × 644 Pixel. Vorher war der Ausschnitt 744 × 572 Pixel groß, der Inhalt 880 Pixel hoch. Alle 15 Stationen sind nach dem Sprung sichtbar. Die Wortkarten folgen unmittelbar darunter.

## Vorher und nachher

Die Aufnahmen zeigen die gleiche Kartenreihenfolge, jeweils vor und nach der Änderung auf Basis von `6faa19e`. „Spielfläche“ umfasst das gesamte Element mit Diagramm, Karten und Rückmeldung, einschließlich des Teils unter dem Fensterrand. Der alte innere Scrollbereich bleibt im ursprünglichen Zustand. „Einstieg“ zeigt genau das sichtbare Browserfenster nach dem Sprung. In den Details stehen zwei korrekte Einträge und ein absichtlich falscher Eintrag.

| Ansicht | Spielfläche | Einstieg | Detail |
| --- | --- | --- | --- |
| 1920 × 1040 | [Vorher](vorher-1920.webp) · [Nachher](nachher-1920.webp) | [Vorher](vorher-1920-einstieg.webp) · [Nachher](nachher-1920-einstieg.webp) | [Vorher](vorher-1920-detail.webp) · [Nachher](nachher-1920-detail.webp) |
| 1440 × 900 | [Vorher](vorher-1440.webp) · [Nachher](nachher-1440.webp) | | |
| 820 × 1180 | [Vorher](vorher-820.webp) · [Nachher](nachher-820.webp) | | |
| 390 × 844 | [Vorher](vorher-390.webp) · [Nachher](nachher-390.webp) | [Vorher](vorher-390-einstieg.webp) · [Nachher](nachher-390-einstieg.webp) | [Vorher](vorher-390-detail.webp) · [Nachher](nachher-390-detail.webp) |

Playwright mit Chromium unter Linux, CSS-Fallback und reduzierter Bewegung. Die Aufnahmen bei 820 und 390 Pixeln verwenden Touch-Emulation. Die WebP-Dateien sind verlustfrei und gehören nur zur Dokumentation.

## Bedienung und technische Hinweise

- Bei mehr als 700 Pixeln verfügbarer Diagrammbreite verteilen sich die Stationen auf vier Spalten. In schmaleren Ansichten reichen zwei. Die manuelle Ansichtswahl bleibt gespeichert. Die 17 vorhandenen Verbindungen folgen den tatsächlichen Feldpositionen.
- „Zu den Wortkarten“ und „Zum Diagramm“ verbinden die Abschnitte. Auf dem Kartentext lässt sich die Seite vertikal wischen. Am Griff lässt sich die Karte ziehen. Hält man den Zeiger am oberen oder unteren Fensterrand, scrollt die Seite bis zum Rand des Diagramms. Bei reduzierter Bewegung läuft das langsamer.
- Mit der Tastatur eine Karte über Leertaste oder Enter wählen. Der Fokus wechselt zum ersten freien Feld in Schrittfolge. Tab und Umschalt+Tab wechseln das Ziel. Escape kehrt zur Karte zurück. Die Zielauswahl greift nicht auf den Lösungsschlüssel zu. Im Prüfungsmodus entfallen Legende und Lernhinweise.
- Die Oberfläche verwendet die bestehenden Glasfarben und CSS-Reflexe. Der Service Worker führt den Hauptcache auf `v45` und lädt `game.css?v=8`. Die eigenständige Unterordnerausgabe bleibt unverändert.

## Nachprüfen

Mit `npm test`, `npm run test:e2e`, `npx playwright test -c playwright.glass.config.mjs` und `npm run build:app` prüfen. Die Tests in `geraeteansichten.spec.mjs` und `karteninteraktion.spec.mjs` decken unter anderem die Sprunglinks, Ausrichtung, Tastatur, erzwungene Farben, den Drag über die Abschnittsgrenze, Richtungswechsel und Abbruch ab.
