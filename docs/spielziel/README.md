# Spielziel, Hinweise und Begriffe

Die folgenden Ausschnitte zeigen den Bereich „Hilfe und Quellen“ unter dem Spiel. Die Bilder links stammen vom [Einstieg auf GitHub Pages](https://themohamedh.github.io/flussdiagramm-spiel/) auf Stand `a1fd2e1`. Rechts ist der lokal geprüfte Entwurf zu sehen.

| WebKit · 390 × 844 | Entwurf |
| --- | --- |
| ![Bisherige Aufgabenkarte](vorher-wk-390-light.webp) | ![Glaskarte und vier Begriffe](nachher-wk-390-light.webp) |

| Weitere Ansichten | Vorher | Nachher |
| --- | --- | --- |
| WebKit · 390 × 844 mit offenem Hinweis | [Öffnen](vorher-wk-390-light-offen.webp) | [Öffnen](nachher-wk-390-light-offen.webp) |
| Chromium · 820 × 1180 | [Öffnen](vorher-cr-820-light.webp) | [Öffnen](nachher-cr-820-light.webp) |
| Chromium · 1440 × 900 | [Öffnen](vorher-cr-1440-light.webp) | [Öffnen](nachher-cr-1440-light.webp) |

## Bedienung und Darstellung

Der äußere Rahmen nutzt den vorhandenen Hintergrundfilter. Farbverläufe und feine Innenkanten auf der Aufgabenkarte und den Bedienelementen lassen die Illustration durchscheinen. Die vier Begriffe stehen in der kompakten Ansicht je nach Platz untereinander oder nebeneinander. Auf dem Tablet und am Desktop stehen sie rechts neben der Aufgabe. Die Schaltflächen und der aufklappbare Hinweis sind mindestens 48 CSS-Pixel hoch, die Quellenlinks mindestens 44.

Die Texte, das native Aufklappen und die Dialoge bleiben erhalten. Der Prüfungsmodus blendet die vier Begriffe wie bisher aus. Beim Wechsel in die Prüfung schließt sich der Hinweis. Der Hauptcache wechselt auf `v44` mit `game.css?v=7`. Die Ausgabe im Unterordner behält ihre eigenen Dateien.

## Prüfung und Grenzen

- Auf der Startseite nach unten scrollen. Den Hinweis öffnen, die drei Quellen prüfen und ihn wieder schließen. Die vier Begriffe einzeln öffnen, mit Escape schließen und die Fokusrückgabe prüfen. Dann den Prüfungsmodus aktivieren.
- Die neuen Tests in `tests/e2e/spielziel.spec.mjs` prüfen die Bedienung, Umbrüche, Zielgrößen, Systemfarben und Moduswechsel. Die Cache-Migration einschließlich v43 ist Teil von `tests/e2e/toni-glass.spec.mjs`.
- Bei heller und dunkler Systemeinstellung bleibt das vom Spiel vorgegebene helle Farbschema erhalten. Bei erhöhtem Kontrast, reduzierter Transparenz und erzwungenen Systemfarben entfallen die durchscheinenden Hintergründe.
- In Chromium wurden bei 320, 390, 820 und 1440 Pixeln Breite die Textfarben mit dem Hintergrund unter den Textzeilen des geöffneten Bereichs verglichen. Dazu wurde nur die Textfüllung für die Messung ausgeblendet. Das kleinste gemessene Verhältnis lag bei rund 7 zu 1. Diese Stichprobe hängt vom sichtbaren Bildausschnitt ab.
- Playwright unter Linux mit Chromium und WebKit, emulierten Touch-Eingaben und reduzierter Bewegung. Die Aufnahmen zeigen die CSS-Darstellung ohne WebGL und ohne Browserleisten. Physische iPhones, iPads und VoiceOver standen nicht zur Verfügung.
