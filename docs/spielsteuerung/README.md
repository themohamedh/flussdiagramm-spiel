# Spielsteuerung und Auswertung

Die Aufnahmen vergleichen den [Einstieg auf GitHub Pages](https://themohamedh.github.io/flussdiagramm-spiel/) nach PR #77 (`fd6de18`) mit der lokal geöffneten Startseite dieses Entwurfs. Die Spieloberfläche bleibt hell. Die Glasflächen übernehmen die Farben und Lichtkanten der Aufgabenkarte. Texte, Bild, Verweise, Aufgaben, Prüfungsregeln und Berechnungen bleiben gleich.

## Kompakt auf dem Desktop

Bei 1348 × 900 Pixeln und der Auswahl „Kompakt (iPhone)“ ist das Spiel nur 560 Pixel breit. Die bisherige Anordnung richtet sich nach der Breite des Browserfensters und lässt Tonis Text nur 20 Pixel. Die neue Containerabfrage legt die Bedienelemente in eine zweite Zeile und gibt dem Text 339 Pixel. Ein geöffneter Chat belegt darunter die ganze Breite. Der kleine Startknopf auf dem Telefon und die minimierte Ansicht behalten ihre eigene Darstellung.

| Vorher | Nachher |
| --- | --- |
| ![Toni mit überlappendem Text](vorher-compact-toni.webp) | ![Toni mit Text neben der Figur und Tasten darunter](nachher-compact-toni.webp) |
| ![Ansichtsauswahl bei 320 Pixeln](vorher-mini-optionen.webp) | ![Ausgeschriebene Auswahl in eigener Zeile](nachher-mini-optionen.webp) |

## Weitere Vergleiche

Die Ausschnitte zeigen die tatsächlichen Elemente in Chromium unter Linux. Die mit WebGL gekennzeichneten Bilder zeigen die aktiven Glaslinsen mit SwiftShader. Die anderen Aufnahmen verwenden die CSS-Darstellung mit reduzierter Bewegung und ohne WebGL. Desktop wurde bei 1440 × 1050, iPhone bei 390 × 844 und iPad bei 820 × 1180 CSS-Pixeln aufgenommen. „Kompakt“ und „Tablet“ bezeichnen die manuelle Auswahl bei 1348 × 900. Der Lernabschluss enthält einen korrigierten Fehlversuch. Die gemessene Spielzeit variiert.

| Ansicht | Vorher | Nachher |
| --- | --- | --- |
| Kompakt · Toni im 560 Pixel breiten Spiel | [Öffnen](vorher-compact-toni.webp) | [Öffnen](nachher-compact-toni.webp) |
| Kompakt · geöffneter Chat | [Öffnen](vorher-compact-chat.webp) | [Öffnen](nachher-compact-chat.webp) |
| Kompakt · Anzeige und Ton | [Öffnen](vorher-compact-optionen.webp) | [Öffnen](nachher-compact-optionen.webp) |
| Tablet · manuell gewählt bei 1348 × 900 | [Öffnen](vorher-tablet-bar.webp) | [Öffnen](nachher-tablet-bar.webp) |
| Schmal · manuell Kompakt bei 320 × 568 | [Öffnen](vorher-mini-optionen.webp) | [Öffnen](nachher-mini-optionen.webp) |
| Desktop · Einstieg mit WebGL | [Öffnen](vorher-gl-desktop-hero.webp) | [Öffnen](nachher-gl-desktop-hero.webp) |
| Desktop · Steuerung mit WebGL | [Öffnen](vorher-gl-desktop-bar.webp) | [Öffnen](nachher-gl-desktop-bar.webp) |
| Desktop · Bild, Überschrift und Links | [Öffnen](vorher-desktop-hero.webp) | [Öffnen](nachher-desktop-hero.webp) |
| Desktop · Start im Lernmodus | [Öffnen](vorher-desktop-bar.webp) | [Öffnen](nachher-desktop-bar.webp) |
| Desktop · Prüfung mit 8 von 15 Karten | [Öffnen](vorher-desktop-fortschritt.webp) | [Öffnen](nachher-desktop-fortschritt.webp) |
| Desktop · Lösung nach 15 Karten verfügbar | [Öffnen](vorher-desktop-frei.webp) | [Öffnen](nachher-desktop-frei.webp) |
| Desktop · Abschluss mit Fehleranalyse | [Öffnen](vorher-desktop-abschluss.webp) | [Öffnen](nachher-desktop-abschluss.webp) |
| Desktop · Credits und GitHub-Link | [Öffnen](vorher-desktop-footer.webp) | [Öffnen](nachher-desktop-footer.webp) |
| iPhone · Einstieg | [Öffnen](vorher-iphone-hero.webp) | [Öffnen](nachher-iphone-hero.webp) |
| iPhone · Lernmodus | [Öffnen](vorher-iphone-bar.webp) | [Öffnen](nachher-iphone-bar.webp) |
| iPhone · Prüfungsmodus | [Öffnen](vorher-iphone-exam.webp) | [Öffnen](nachher-iphone-exam.webp) |
| iPhone · Fehler mit Quelle | [Öffnen](vorher-iphone-falsch.webp) | [Öffnen](nachher-iphone-falsch.webp) |
| iPhone · richtige Zuordnung | [Öffnen](vorher-iphone-richtig.webp) | [Öffnen](nachher-iphone-richtig.webp) |
| iPhone · Ton aus und Toni an | [Öffnen](vorher-iphone-extras.webp) | [Öffnen](nachher-iphone-extras.webp) |
| iPhone · Begriffsdialog | [Öffnen](vorher-iphone-begriff.webp) | [Öffnen](nachher-iphone-begriff.webp) |
| iPhone · Abschluss bis zur Statistik gescrollt | [Öffnen](vorher-iphone-stats.webp) | [Öffnen](nachher-iphone-stats.webp) |
| iPad · Einstieg | [Öffnen](vorher-ipad-hero.webp) | [Öffnen](nachher-ipad-hero.webp) |
| iPad · Spielsteuerung | [Öffnen](vorher-ipad-bar.webp) | [Öffnen](nachher-ipad-bar.webp) |
| iPad · vier Abschnitte der Lerninfo | [Öffnen](vorher-ipad-lernen.webp) | [Öffnen](nachher-ipad-lernen.webp) |
| iPad · Abschluss | [Öffnen](vorher-ipad-abschluss.webp) | [Öffnen](nachher-ipad-abschluss.webp) |

## So lässt sich die Änderung prüfen

1. Im Lernmodus „Warnstreiks“ in Station 1 setzen und mit „Kündigung TV“ korrigieren. Beide Rückmeldungen prüfen. Das Fragezeichen öffnet die Lerninfo. Escape schließt den Dialog und gibt den Fokus zurück.
2. Die restlichen Karten zuordnen. Im Abschlussdialog Fehleranalyse, Statistik und „Trefferquote“ prüfen. Die Beschriftung sitzt jetzt vollständig innerhalb des Rings. Bei niedriger Fensterhöhe bis „Neu starten“ scrollen.
3. Im Prüfungsmodus alle 15 Stationen belegen. Bis zum Prüfen bleibt die Richtigkeit verborgen. „Lösung anzeigen“ ist vor der letzten Karte gesperrt.
4. Ton und Toni aus- und einschalten. Die Spielansichten wechseln, den Chat öffnen, schließen, minimieren und wiederherstellen. Bei 320 Pixeln Breite hat die Auswahl jetzt eine eigene Zeile.
5. Mit erhöhtem Kontrast, reduzierter Transparenz oder erzwungenen Farben die Steuerung und Dialoge per Tastatur bedienen. Die Oberflächen verwenden dann deckende Systemfarben.

Die Regressionstests stehen in `tests/e2e/spielsteuerung.spec.mjs`. Der Hauptcache `v45` lädt `game.css?v=8`. Der Offline-Test in `tests/e2e/toni-glass.spec.mjs` bezieht den bisherigen Cache `v44` ein. Die Unterordnerausgabe, das gemeinsame Toni-Modul und der Simulator bleiben unverändert.

Die Geräteansichten sind emuliert. Die Aufnahmen bilden keine Safari-Browserleisten ab. Physische iPhones, iPads und VoiceOver wurden nicht geprüft.
