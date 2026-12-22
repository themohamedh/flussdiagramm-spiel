# Wortkarten im Flussdiagramm

Auf der Startseite „Zum Flussdiagramm“ wählen, dann „Zu den Wortkarten“. Im Lernmodus zeigt die türkis umrandete Karte den nächsten Schritt an. Die dunkelblaue Fläche mit weißer Schrift kennzeichnet die Auswahl und folgt beim Ziehen dem Zeiger. Benutzte Karten bleiben durchgestrichen. Im Prüfungsmodus entfällt der Lernhinweis.

## Vergleich

Die Ausschnitte zeigen das Kartenfeld von `main` bei `1fed529` und vom Entwurf. Die Reihenfolge wurde nur für die Aufnahmen in Chromium konstant gehalten. Alle Größen sind CSS-Pixel, die beiden kleineren Ansichten verwenden Touch-Emulation.

| Fenster | Vorher | Nachher |
| --- | --- | --- |
| 390 × 844 | ![Handy vorher](vorher-390.png) | ![Handy nachher](nachher-390.png) |
| 820 × 1180 | ![Tablet vorher](vorher-820.png) | ![Tablet nachher](nachher-820.png) |
| 1440 × 1000 | ![Desktop vorher](vorher-1440.png) | ![Desktop nachher](nachher-1440.png) |

[Ausgewählte Karte neben dem Lernhinweis](nachher-1440-auswahl.png)

## Technik und Prüfung

- Das Kartenfeld übernimmt den Farbverlauf `--lens-field`. Transparente Flächen, gebogene Reflexe und innere Schatten in `game.css` simulieren die Lichtbrechung. Beim Scrollen entfallen individuelle Weichzeichner und WebGL-Flächen. Die vorhandenen Glaslinsen der Steuerelemente bleiben erhalten.
- Auf dem Kartentext lässt sich die Liste vertikal scrollen. Der gepunktete Griff startet den Touch-Drag. Mit der Maus lässt sich die ganze Karte ziehen. Die Vorschau ignoriert Zeigereingaben, sodass der Zielbereich erreichbar bleibt.
- Mit Tab fokussieren, mit Leertaste auswählen, mit Escape zurückkehren oder mit Enter einsetzen. Bei reduzierter Bewegung bleiben Fokus und Druck sichtbar. Bei höherem Kontrast oder verringerter Transparenz gibt es deckende Flächen. Bei erzwungenen Farben gilt die Systempalette.
- Für lokale Tests `npm test` und `npm run test:e2e -- karteninteraktion` ausführen. Die zweite Prüfung benötigt Playwright Chromium und umfasst Tippen, Ziehen, Abbruch, Tastatur, reduzierte Bewegung und Systemfarben. Den WebGL-Test der bestehenden Steuerelemente startet `npx playwright test -c playwright.glass.config.mjs`.
