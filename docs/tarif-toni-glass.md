# Tarif Toni 2.0 · Glass Edition

## Bedienen

Direkt unter der Spielsteuerung öffnet die Figur oder „Toni fragen“ den Chat. Auf schmalen Bildschirmen öffnet eine kompakte Schaltfläche die vollständige Figur. Der Chat belegt eine eigene Zeile vor dem Spielfeld. Escape schließt ihn und führt den Fokus zurück. Die Schaltflächen für Pause, Minimieren und Ausblenden bleiben per Tastatur erreichbar. Zum Wiederherstellen die kleine Figur oder „Tarif Toni wieder einblenden“ wählen.

„Denkfrage zum Schritt“ liest die Frage zur nächsten offenen Station aus dem Unterrichtsmaterial. „Mein Fortschritt“ bezieht sich auf die aktuell richtigen Zuordnungen. Entfernen und Ersetzen ändern die Anzahl. Eine eingeblendete Musterlösung zählt nicht als Erfolg. Classic Blue, Dark Red und Neon Violet sowie die Anzeigeoptionen bleiben in `tarif-toni-preferences` gespeichert. Bei gesperrtem Speicher gelten sie bis zum Neuladen.

## Integration und Grenzen

- `tarif-toni-robot.js` erzeugt eine eigenständig gezeichnete SVG-Figur. Mehrere Verlaufsschichten modellieren Glas, Visier, Kanten, Gegenlicht und Gelenke. Die Tiefenwirkung ist illustriert. Es gibt weder eine physikalische Lichtsimulation noch ein zusätzliches WebGL- oder Audio-System für Toni.
- `tarif-toni.js` verbindet lokale Antworten, Status, Fokus und Darstellungsoptionen. `tarif-toni.css` bewegt die Figur mit Transformationen und Deckkraft. Sichtbarkeit, Pause und reduzierte Bewegung stoppen die Animationen. Außerhalb des sichtbaren Bereichs entfällt der Leerlauf-Timer.
- Begrüßung und Aufmerksamkeit reagieren auf Start und Interaktion. Nach 60 Sekunden im neutralen Zustand schläft Toni. Richtige Zuordnung, Fehler und Abschluss lösen Freude, Aufmunterung oder Jubel aus. Hilfetexte aktivieren Erklären.
- Die originale Liquid-Glass-Integration behält die nativen Steuerelemente. Bei geöffneter Hilfe prüft sie höchstens 60 Frames. Vier Intervalle über 66,7 ms bei aktiven Linsen schalten die optionalen Linsen für diesen Seitenaufruf ab. Ein Neuladen erlaubt einen neuen Versuch. Die Spielfunktionen bleiben über CSS verfügbar.
- Beide HTML-Einstiege laden die gleichen Dateien für Toni und das Unterrichtsmaterial. `npm test` vergleicht die Kopien. Der native Web-Build enthält den Katalog und die Figur. Das separate SwiftUI-Projekt enthält keinen Web-Chat.

## Fragen, Zuordnungen und Quellen

[Beispiel einer Kartenfrage am Desktop](toni-zuordnung.png) · [Fachfrage auf dem Smartphone](simulator/toni-mobil.png)

„Warum passt das (nicht)?“ prüft eine gesetzte Karte. Das Auswahlfeld zeigt die belegten Stationen. Bei einer ausgewählten, noch nicht gesetzten Karte fragt Toni nach dem Ziel. Änderungen am Spielfeld verwerfen die vorherige Erklärung. Eine Eingabe wie „Warum passt das in Feld 3?“ bezieht sich auf die aktuelle Belegung. Die Feldnummer folgt der Reihenfolge des Diagramms.

Die Prüfung verwendet die Zuordnungstabelle des jeweiligen Spiels und die Texte aus `unterrichtsmaterial.js`. Für Verwechslungen haben die vorhandenen direkten Gegenüberstellungen Vorrang. Sonst erläutert Toni bei einem Fehler sowohl die Funktion der Station als auch die der gesetzten Karte. Die Reihenfolge und die Verzweigungen sind Unterrichtsbeispiele.

Der Katalog enthält fest formulierte Antworten und prüft Begriffe und ausgewählte Frageformen. Er hat keine freie Textgenerierung. Bei fehlender oder mehrdeutiger Abdeckung bittet Toni um eine engere Auswahl. Fragen verlassen das Gerät nicht. Die Quellenlinks öffnen externe Seiten erst auf ausdrückliche Auswahl. Die Antworten dienen dem Unterricht und ersetzen keine Einzelfallberatung.

### Quellenabgleich vom 13. Dezember 2026

- [Art. 9 Abs. 3 GG](https://www.gesetze-im-internet.de/gg/art_9.html) zur Koalitionsfreiheit. [§ 1 TVG](https://www.gesetze-im-internet.de/tvg/__1.html) und [§ 2 TVG](https://www.gesetze-im-internet.de/tvg/__2.html) zu Vertragsinhalt, Schriftform und Parteien.
- [§ 3 TVG](https://www.gesetze-im-internet.de/tvg/__3.html), [§ 4 TVG](https://www.gesetze-im-internet.de/tvg/__4.html) und [§ 5 TVG](https://www.gesetze-im-internet.de/tvg/__5.html) zu Bindung, Wirkung, Nachwirkung und Allgemeinverbindlichkeit. Das [BMAS](https://www.bmas.de/DE/Arbeit/Arbeitsrecht/Tarifvertraege/Tarifregister/tarifregister.html) beschreibt die Registereinträge.
- [§ 74 Abs. 2 BetrVG](https://www.gesetze-im-internet.de/betrvg/__74.html) zur Abgrenzung des Betriebsrats von den Tarifparteien. [BAG 1 AZR 160/14, S. 19–24](https://www.bundesarbeitsgericht.de/wp-content/uploads/2021/01/1-AZR-160-14.pdf#page=19) zur Reichweite der Friedenspflicht, ihrer Erweiterung im entschiedenen Fall und der Möglichkeit weiterer Gespräche.
- Die [IG Metall](https://www.igmetall.de/tarif/wie-laufen-tarifverhandlungen-ab) beschreibt ihre Tarifpraxis einschließlich des Quorums für den Erzwingungsstreik. Die [Aussperrung](https://www.igmetall.de/tarif/tariflexikon/aussperrung-heiss) wird im Tariflexikon erläutert. Die bpb ergänzt das Material zu [Warnstreiks](https://www.bpb.de/kurz-knapp/hintergrund-aktuell/547428/faq-was-ist-ein-streik/), [Aussperrung](https://www.bpb.de/kurz-knapp/lexika/lexikon-der-wirtschaft/18739/aussperrung/) und [Schlichtung](https://www.bpb.de/kurz-knapp/lexika/recht-a-z/323996/schlichtung/).
- Die sechs Werte und der Rechenweg zur simulierten Zustimmung stammen aus dem [Spielmodell](../simulator/model.js). Sie sind fiktiv.

## Übungen im Lernmodus

„Karte üben“ bezieht sich auf die gewählte Wortkarte. Bei einer belegten Station wechselt die Beschriftung zu „Feld üben“. Dann geht es um die Funktion der Station, auch wenn die gesetzte Karte noch nicht passt. Die Auswahl im Menü hat Vorrang. Ist der Bezug unklar, bittet Toni um eine Karte oder ein Thema.

Bei passenden Fachfragen und Erklärungen bieten „Einfacher“, „Beispiel“, „Hintergrund“ und „Übungsfrage“ verschiedene Zugänge zum selben Thema. Die Übung fragt nach der passenden Karte zu einem Unterrichtsbeispiel. Sie verändert weder das Diagramm noch die Bewertung.

„Wiederholen“ greift die Station mit den meisten offenen Fehlern der Runde auf. Eine richtige Zuordnung oder Übungsantwort baut jeweils einen Fehler ab. Im automatischen Format erscheint zu einer offenen Station zuerst ein Beispiel. Ansonsten beginnt die Übung mit einer Frage. Neustart und Moduswechsel verwerfen die Fehlerzählung.

Unter „Lerneinstellungen“ lässt sich für den offenen Chat ein Format wählen. Erst „Format speichern“ merkt es auf dem Gerät. „Lerndaten löschen“ löscht den Lernstand einschließlich früherer Versionen. Die Einstellungen für Farbe und Figur bleiben erhalten. [Technische Details und Grenzen](toni/README.md)

## Prüfungsmodus

Ein Moduswechsel beginnt einen neuen Versuch und löscht Frage, Entwurf, Antwort, Quellen und Kartenauswahl. Toni erhält im Prüfungsmodus keine Zuordnungen. Auch nach dem Prüfen oder Anzeigen der Musterlösung bleiben Fachfragen, Fortschrittsmeldungen, Kartenhinweise und Quellen bei Toni gesperrt.

Das Spiel wertet den Versuch unabhängig von Toni aus.

- Solange ein Feld leer ist, meldet „Prüfen“ nur die Zahl der offenen Felder. „Lösung anzeigen“ bleibt gesperrt.
- Sind alle 15 Felder belegt, markiert „Prüfen“ die richtigen und falschen Zuordnungen. Bei Fehlern lassen sich die Begründungen mit Quellen aufklappen. Beim Bearbeiten verschwinden die Markierungen wieder.
- Nach einem vollständig richtigen Versuch zeigt das Spiel die Abschlussauswertung. Die Info- und Fragezeichen-Schaltflächen öffnen dann die Erklärungen.
- Sobald alle Felder belegt sind, lässt sich die Musterlösung auch ohne vorheriges Prüfen einblenden. Sie ersetzt die Zuordnungen und gibt die Erklärungen frei. Das Spiel zählt sie nicht als selbstständigen Erfolg.

Die Prüfung läuft lokal im Browser. Sie bietet keinen Manipulationsschutz gegen Einsicht in den ausgelieferten Quellcode.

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

Die eigenständige Version separat mit `cd Flussdiagramm && npm run test:e2e -- --workers=2` prüfen. Währenddessen darf kein anderer Testserver auf Port 4173 laufen. Für eine lokale Vorschau im Hauptordner `node scripts/serve-static.mjs --port=4173` starten. Die Hauptausgabe liegt unter `http://127.0.0.1:4173/`, die lokale Variante unter `/Flussdiagramm/`.

Die Browserprüfungen protokollieren Netzwerkzugriffe während der lokalen Hilfe, prüfen die 15 Karten jeweils an passenden und unpassenden Stationen, die Moduswechsel, Tastatur, Touch und die Offline-Migration. Der Hauptcache wechselt von v38, v39, v40, v41, v42, v43 oder v44 auf v45, der eigenständige Cache von v20 oder v21 auf v22. Spielstände behalten ihr bisheriges Format.

## Frühere Messungen der Glass Edition

Die folgende Tabelle dokumentiert den früheren Stand mit einer laufenden Anfrage. Für neue Messungen erfasst `node scripts/measure-toni.mjs` bei laufendem Testserver den Leerlauf und das Erklären einer lokalen Antwort. Die historischen Werte sind keine Messung der lokalen Fragenoberfläche.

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
