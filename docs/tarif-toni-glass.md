# Tarif Toni 2.0 · Glass Edition

## Bedienen

Direkt unter der Spielsteuerung öffnet die Figur oder „Toni fragen“ den Chat. Auf schmalen Bildschirmen öffnet eine kompakte Schaltfläche die vollständige Figur. Der Chat belegt eine eigene Zeile vor dem Spielfeld. Escape schließt ihn und führt den Fokus zurück. Die Schaltflächen für Pause, Minimieren und Ausblenden bleiben per Tastatur erreichbar. Zum Wiederherstellen die kleine Figur oder „Tarif Toni wieder einblenden“ wählen.

„Denkfrage zum Schritt“ liest die Frage zur nächsten offenen Station aus dem Unterrichtsmaterial. „Mein Fortschritt“ bezieht sich auf die aktuell richtigen Zuordnungen. Entfernen und Ersetzen ändern die Anzahl. Eine eingeblendete Musterlösung zählt nicht als Erfolg. Classic Blue, Dark Red und Neon Violet sowie die Anzeigeoptionen bleiben in `tarif-toni-preferences` gespeichert. Bei gesperrtem Speicher gelten sie bis zum Neuladen.

## Integration und Grenzen

- `tarif-toni-robot.js` erzeugt eine eigenständig gezeichnete SVG-Figur. Mehrere Verlaufsschichten modellieren Glas, Visier, Kanten, Gegenlicht und Gelenke. Die Tiefenwirkung ist illustriert. Es gibt weder eine physikalische Lichtsimulation noch ein zusätzliches WebGL- oder Audio-System für Toni.
- `tarif-toni.js` verbindet Anfragen, Status, Fokus und Darstellungsoptionen. `tarif-toni.css` bewegt die Figur mit Transformationen und Deckkraft. Sichtbarkeit, Pause und reduzierte Bewegung stoppen die Animationen. Außerhalb des sichtbaren Bereichs entfällt der Leerlauf-Timer.
- Begrüßung und Aufmerksamkeit reagieren auf Start und Interaktion. Nach 60 Sekunden im neutralen Zustand schläft Toni. Richtige Zuordnung, Fehler und Abschluss lösen Freude, Aufmunterung oder Jubel aus. Nur eine laufende Anfrage aktiviert Denken. Hilfetexte aktivieren Erklären.
- Die originale Liquid-Glass-Integration behält die nativen Steuerelemente. Bei geöffneter Hilfe prüft sie höchstens 60 Frames. Vier Intervalle über 66,7 ms bei aktiven Linsen schalten die optionalen Linsen für diesen Seitenaufruf ab. Ein Neuladen erlaubt einen neuen Versuch. Die Spielfunktionen bleiben über CSS verfügbar.
- Beide HTML-Einstiege laden identische Toni-Dateien. Die Ausgabe im Unterordner `Flussdiagramm/` bleibt rein lokal. Die Hauptausgabe behält die bestehende API und den Quellen-Fallback. Der native Web-Build nimmt die Figur mit und entfernt die Service-Worker-Registrierung. Das separate SwiftUI-Projekt enthält keinen Web-Chat.

## Prüfungsmodus

Der Moduswechsel beginnt einen neuen Versuch. Er bricht laufende Anfragen ab, entfernt Entwürfe, Antworten, Links und lokale Denkfragen und setzt Gesten zurück. Der Chat sendet im Prüfungsmodus keine Nachricht. Rückmeldungen über Fehler, Erfolg und richtigen Fortschritt sind für Toni dann gesperrt. Der Server akzeptiert nur den expliziten Modus `learn` für die Weiterleitung. Fehlende oder unbekannte Modi erhalten keine Fachantwort.

Die reguläre Spielauswertung bleibt erhalten. Erst ein vollständig belegter Versuch lässt sich auswerten oder ausdrücklich mit der Musterlösung vergleichen. Das Spiel zeigt nach der Abgabe seine Auswertung. Toni bleibt auch dann neutral. Die Modusprüfung schützt den normalen Spielablauf. Ein statisches Spiel mit lokal verfügbaren Lösungsdaten und einer API ohne serverseitige Prüfungssitzung kann einen manipulierten Client nicht kontrollieren.

## Nachprüfen

```sh
npm ci
npm run build:glass
git diff --exit-code -- glass-assets Flussdiagramm/glass-assets
npm test
npm run test:e2e -- --workers=3
npx playwright test -c playwright.glass.config.mjs
npm run build:app
```

Die eigenständige Version separat mit `cd Flussdiagramm && npm run test:e2e -- --workers=2` prüfen. Währenddessen darf kein anderer Testserver auf Port 4173 laufen. Für eine lokale Vorschau im Hauptordner `node scripts/serve-static.mjs --port=4173` starten. Die Hauptausgabe liegt unter `http://127.0.0.1:4173/`, die lokale Variante unter `/Flussdiagramm/`. Der statische Testserver liefert keine Live-KI. In der Hauptausgabe den lokalen Fallback ausprobieren oder die simulierten Netzwerkantworten der Tests verwenden.

Die Tests prüfen unter anderem verspätete Antworten und Fehler, Wechsel über das Spiel und per Funktion, Ablauf der Wartezeit, echte Fortschrittsänderungen, blockierten Speicher, Farbwahl nach Reload, Tastatur, Touch, reduzierte Bewegung sowie Offline-Nutzung mit beiden Cache-Bereichen. Das bisherige statische Prüfmuster für die Position einer frei schwebenden Sprechblase wurde durch Prüfungen der reservierten Fläche, der Cache-Assets und der tatsächlichen Geometrie ersetzt.

## Bildzeiten

Bei laufendem lokalem Server erfasst `node scripts/measure-toni.mjs` die Abstände zwischen `requestAnimationFrame`-Callbacks im geöffneten Chat. `TONI_WEBGL=1 node scripts/measure-toni.mjs` startet Chromium mit SwiftShader. Pro Zustand und Fenstergröße wird nach der Aufwärmphase vier Sekunden lang gemessen. Eine zurückgehaltene Testantwort hält den Denkzustand aktiv. Median und 95. Perzentil sind in Millisekunden angegeben. Die FPS ergeben sich aus Intervallzahl und verstrichener Zeit.

Testumgebung für diese Änderung war Chromium 160.0.8195.19 headless unter Linux auf einem virtuellen AMD-EPYC-Host mit einem CPU-Kontingent von zwei Kernen. Die kleinen Fenster emulieren Touch. Das sind Messungen der Browser-Taktung. Sie erlauben keine Aussage über die physische Bildausgabe eines iPhone, iPad oder Desktop-Grafikchips.

| Fenster | Grafikpfad | Zustand | FPS | Median | p95 |
| --- | --- | --- | ---: | ---: | ---: |
| 1440 × 900 | CSS | Neutral | 56,0 | 16,7 | 16,8 |
| 1440 × 900 | CSS | Denken | 58,5 | 16,7 | 16,8 |
| 390 × 844 | CSS | Neutral | 58,0 | 16,7 | 16,7 |
| 390 × 844 | CSS | Denken | 58,3 | 16,7 | 16,7 |
| 1440 × 900 | SwiftShader → CSS | Neutral | 51,0 | 16,7 | 33,4 |
| 1440 × 900 | SwiftShader → CSS | Denken | 51,8 | 16,7 | 33,4 |
| 390 × 844 | SwiftShader → CSS | Neutral | 58,8 | 16,7 | 16,8 |
| 390 × 844 | SwiftShader → CSS | Denken | 52,5 | 16,7 | 33,3 |

Die erste CSS-Messung am Desktop ergab 30,7 FPS im Leerlauf. Der Verzicht auf die doppelte Unschärfe hinter den großen Flächen über Toni verbesserte die Taktung. Reines Software-WebGL fiel vor der automatischen Umschaltung zeitweise auf 2 FPS. Die letzten vier Messungen erfolgten nach der Umschaltung, also mit CSS. Die Startphase kann bei Software-WebGL weiterhin stocken. Durchgängige 60 FPS sind nicht belegt.
