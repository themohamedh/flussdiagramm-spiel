# Testbericht für Tarif Toni 2.0

Getestet am 11. Dezember 2026 unter Linux mit Node 24.22.1, Chromium 156.0.8078.79 und Playwright. Ausgangsstand war `origin/main` bei `2a3e712`.

| Prüfung | Ergebnis |
| --- | --- |
| Ausgangsstand, `CHROMIUM_BIN=/usr/bin/chromium npm run test:all` | 29 statische und API-Tests im Stamm, 12 im älteren Unterprojekt, 70 Browserfälle bestanden, 10 übersprungen |
| Gezielter Lauf zu Status, Dialogfokus und Anfragelebenszyklus | 25 bestanden, 3 übersprungen |
| Erste zwölf neuen Browserfälle, separat | 12 bestanden |
| Gesamtlauf nach Einbau, `CHROMIUM_BIN=/usr/bin/chromium npm run test:all` | 31 statische und API-Tests im Stamm, 12 im Unterprojekt, 84 Browserfälle bestanden, 10 übersprungen |
| `CHROMIUM_BIN=/usr/bin/chromium npx playwright test -c playwright.glass.config.mjs --output=/tmp/glass-results` | 3 bestanden mit Software-WebGL für Desktop, Tablet und Telefon |
| `npm run build:app` | Erfolgreich. Alle sechs Module in dist/toni vorhanden, Service Worker im nativen HTML entfernt |
| `npm test` und `git diff --check` | 43 Tests bestanden, keine Leerraumfehler |

Der erste Start ohne `CHROMIUM_BIN` scheiterte am fehlenden Playwright Headless Shell. Die Vergleichsmessung lief aus einem Git-Archiv des unveränderten main mit abweichendem Testport. Die übersprungenen Tests sind bereits projektspezifisch eingeschränkt, etwa reine Desktop- oder Mobilfälle.

## Befunde und Korrekturen

* Vorher gab „Lösung anzeigen“ nach vollständiger Belegung die Musterlösung schon vor der Abgabe frei. Der Button und die Funktion prüfen jetzt auch die Auswertung. Ein Eingriff nach der Auswertung entfernt alte Bewertungen und die Freigabe.
* Ein Zwischendurchlauf mit 80 bestandenen und zwei fehlgeschlagenen Browserfällen zeigte eine überholte Erwartung. Der Tastaturtest öffnete in beiden Ansichten die Unterrichtshinweise mitten in der Prüfung. Er prüft jetzt die Sperre, das Öffnen im Lernmodus und das erneute Schließen im Prüfungsmodus.
* Die KI-Tests fordern die externe Variante ausdrücklich an. Die lokale Definition löst keine Anfrage aus. Für Rennen bei offenem Vollbildchat wird der Wechsel über das Klickereignis des Modusschalters ausgelöst. So lassen sich Auflösung und Ablehnung einer überholten Anfrage auch hinter der Vollbildansicht testen.
* Im ersten mobilen Entwurf belegte der Senden-Button fast die gesamte Zeile. Der neue Test prüft die nutzbare Eingabebreite. Die Figur hat im geschlossenen Zustand einen eigenen Platz außerhalb der Karten. Die Browserfälle prüfen auch Dialogfokus, Escape, reduzierte Bewegung, Hoch- und Querformat, Systemkontrast und einen auf 25 Einträge begrenzten Verlauf.
* Weitere Fälle decken Kartenbezug, Folgefragen, alternative Hilfen, Übungsantworten, Gedächtnismigration und Reset, Abklingzeit, Ausfall der Sprach-APIs, simulierte deutsche Stimmen und verspätete Transkripte ab. Offline wurde nach erfolgreicher Service-Worker-Installation das Netzwerk deaktiviert und die Seite neu geladen.
* API-Tests ersetzen den Anbieter durch Testantworten. Sie prüfen Gratis-Konfiguration, ZDR, Fehler, Quellen, unerlaubte Eingaben, Ausgabegrenzen, Drosselung und Modus. Der Zeitüberschreitungstest im Browser nutzt eine simulierte Uhr.

## Zusätzliche Stichproben

Bei 320, 390, 768, 1024, 1280 und 1440 Pixeln Breite wurde im geöffneten Chat kein horizontaler Seitenüberlauf gemessen. Die Tabletaufteilung wurde während des Gesamtlaufs angepasst und separat erneut vermessen. Bei 1024 bis 1440 Pixeln blieben mindestens 36 Pixel zwischen Kartenbereich und Chat. Bei geringerer Testbreite öffnete der Chat im Vollbild. In je 100 synchronen Aufrufen von `ToniLearning.answer("Beispiel")` lag das gemessene 95. Perzentil je nach Breite bei rund 0,1 bis 0,4 ms. Dies misst lokale Antwortauswahl und Speicherzugriff ohne Bildaufbau, Netzwerk und Sprachdienste. Es ist kein Gerätebenchmark.

Alle 13 verschiedenen verlinkten Quellenadressen aus dem geprüften Material antworteten mit HTTP 200. Stichproben zu Schriftform und Nachwirkung (§§ 1, 4 TVG), Tarifautonomie (BMAS), Friedenspflicht (BAG und bpb), Warnstreik (IG Metall und bpb), Aussperrung und Schlichtung (bpb) wurden mit den Texten abgeglichen. Der Abgleich ersetzt keine juristische Prüfung jeder Antwort.

## Bildschirmfotos

Chromium mit reduzierter Bewegung und deaktiviertem WebGL. Die Karten werden beim Start gemischt. Der alte Chat zeigt seine Begrüßung, der neue eine lokale Antwort auf „Was ist ein Warnstreik?“. Für die Prüfungsansicht wurde bei geöffnetem Chat in den Prüfungsmodus gewechselt.

| Ansicht | Vorher | Nachher |
| --- | --- | --- |
| Desktop 1280 × 720 | [Start](vor1280start.png) · [Chat](vor1280chat.png) · [Prüfung](vor1280exam.png) | [Start](nach1280start.png) · [Chat](nach1280chat.png) · [Prüfung](nach1280exam.png) |
| Mobil 375 × 667 | [Start](vor375start.png) · [Chat](vor375chat.png) · [Prüfung](vor375exam.png) | [Start](nach375start.png) · [Chat](nach375chat.png) · [Prüfung](nach375exam.png) |

## Offene Verifikation

Keine Live-Anfrage an OpenRouter, keine Zahlung, keine echte Mikrofonfreigabe. Nicht auf physischen Geräten, in Safari, Firefox, nativen iOS- oder Android-Containern oder mit VoiceOver, TalkBack oder NVDA geprüft. Die mobile Emulation ersetzt weder die Bildschirmtastatur eines Geräts noch reale Sprachdienste. Keine Messung des Energieverbrauchs oder der Latenz des externen Dienstes.
