# Spiel auf iPhone und iPad

Über „Zum Flussdiagramm“ und „Zu den Wortkarten“ gelangt man zu den beiden Spielbereichen. Auf dem Text lässt sich weiterhin wischen oder eine Karte antippen. Zum Ziehen dient der gepunktete Griff. Der Griff ist auf Touch-Geräten jetzt 44 CSS-Pixel breit.

## Beobachtungen und Vergleich

| Situation | Vorher auf `50ab960` | Nachher |
| --- | --- | --- |
| Letzte Karte nach oben ziehen, 568 × 320 | [Der Finger hält 48 Pixel Abstand zum oberen Rand. Die Seite bleibt beim Kartendeck stehen.](vorher-drag-568.webp) | [Bei gleicher Fingerposition erreicht das Diagramm die erste Station.](nachher-drag-568.webp) |
| Nach der Kartenauswahl von 1133 × 744 auf 507 × 1024 wechseln | [Der Fokus ist auf Schritt 1, im Bild sieht man erst die nachfolgenden Schritte.](vorher-focus-507.webp) | [Das fokussierte Feld bleibt sichtbar.](nachher-focus-507.webp) |
| 844 × 390 mit links simuliertem Sicherheitsabstand von 54 Pixeln | [Die Spielfläche beginnt bereits bei 8 Pixeln.](vorher-safe-844.webp) | [Die Spielfläche hält den Abstand auf beiden Seiten ein.](nachher-safe-844.webp) |

Die Screenshots stammen aus Chromium mit Touch-Emulation und reduzierter Bewegung. Die Karten werden beim Start gemischt. Für den Ziehvergleich wurde die Reihenfolge reproduzierbar gesetzt. Die Simulation meldet einen seitlichen Abstand an CSS, zeichnet aber keine physische Aussparung ins Bild.

Bei 568 × 320 war der bisherige Scrollbereich genau 48 Pixel hoch. Direkt auf seiner Grenze war die Geschwindigkeit null. Bei Touch beträgt die Höhe jetzt ein Viertel der Fensterhöhe, höchstens 88 Pixel. Die maximale Geschwindigkeit bleibt gleich. Im Test mit reduzierter Bewegung war das erste Feld nach rund 2,6 Sekunden erreichbar. Für die Vorschau wird die Höhe des Kartentextes beim Aufnehmen gemessen. Der längste Text ragte bei 132 Pixeln Fingerhöhe zuvor 8 Pixel über den oberen Rand.

Bei einer Breitenänderung kommt das aktive Feld wieder in Sicht, falls es beim Auswählen oder bei Tastaturbedienung aus dem Bild geraten ist. Die Seite folgt nicht jeder Höhenänderung der Browserleiste. Im Prüfungsmodus gelten dieselben Regeln ohne Lösungshinweise.

## Prüfung

- Ausgangspunkt waren die Startseiten auf [Vercel](https://flussdiagramm-spiel.vercel.app/) und [GitHub Pages](https://themohamedh.github.io/flussdiagramm-spiel/). Die Änderungen wurden über denselben Einstieg lokal geprüft.
- Chromium und WebKit unter Linux mit Touch-Emulation, jeweils 32 Fensterkombinationen. Geprüft wurden unter anderem 320, 375, 390, 402, 430 und 440 Pixel breite Telefone, Tablets mit 744, 768, 820, 834 und 1024 Pixeln, die Querformate, geteilte Fenster und verkürzte Ansichten. Nach der Größenänderung wurden die Positionen der 17 Verbindungen und der Stationen verglichen. Das Diagramm blieb über dem Deck und die Seite ohne horizontalen Überlauf.
- Tippen, Drehung, Tastatur, Wechsel in den Prüfungsmodus, Toni, Cache v43 und Offline-Spiel einschließlich Simulator wurden in beiden Engines geprüft. Die Touch-Ziehbewegungen und den simulierten Displayausschnitt prüft Chromium. Die Tests in `tests/e2e/geraeteansichten.spec.mjs` und `tests/e2e/karteninteraktion.spec.mjs` lassen sich mit `npm run test:e2e` wiederholen.
- Physische iPhones und iPads standen nicht zur Verfügung. Das Verhalten von Safari mit echter Browserleiste, Systemgesten und installierter iOS-Web-App bleibt auf Geräten zu bestätigen.
