# Liquid Glass im Tarifverhandlungs-Simulator

## Vorher und nachher

Die Aufnahmen zeigen denselben Einstieg über den Link „Tarifverhandlungs-Simulator“ im Hauptspiel. Die erste Serie stammt von [GitHub Pages](https://themohamedh.github.io/flussdiagramm-spiel/) nach dem Merge von [#78](https://github.com/themohamedh/flussdiagramm-spiel/pull/78), die zweite vom lokalen Entwurf. Beide Serien wurden in Chromium mit reduzierter Bewegung aufgenommen und als WebP gespeichert. Die Maße bezeichnen die sichtbare Fläche in CSS-Pixeln. Die Bilder zeigen je nach Motiv die ganze scrollbare Seite oder den genannten Ausschnitt.

| Ansicht | Ausgangsstand | Entwurf |
| --- | --- | --- |
| 1440 × 1000 · Navigation, Branche und drei Rollen | [Vorher](vorher-desktop-start.webp) | [Nachher](nachher-desktop-start.webp) |
| 820 × 1180 · Rollenkarten auf dem Tablet | [Vorher](vorher-pad-start.webp) | [Nachher](nachher-pad-start.webp) |
| 390 × 844 · Einstieg auf dem Smartphone | [Vorher](vorher-phone-start.webp) | [Nachher](nachher-phone-start.webp) |
| 320 × 568 · Schmalste Ansicht | [Vorher](vorher-mini-start.webp) | [Nachher](nachher-mini-start.webp) |
| 390 × 844 · Branche wechseln | [Vorher](vorher-phone-industrie.webp) | [Nachher](nachher-phone-industrie.webp) |
| 320 × 568 · Phasen und gesperrte Entscheidungen | [Vorher](vorher-mini-gesperrt.webp) | [Nachher](nachher-mini-gesperrt.webp) |
| 1440 × 1000 · Zug mit Ziel und Kennzahlen | [Vorher](vorher-desktop-zug.webp) | [Nachher](nachher-desktop-zug.webp) |
| 844 × 390 · Entscheidung im Querformat | [Vorher](vorher-land-zug.webp) | [Nachher](nachher-land-zug.webp) |
| 390 × 844 · Rückmeldung und Werteänderungen | [Vorher](vorher-phone-feedback.webp) | [Nachher](nachher-phone-feedback.webp) |
| 390 × 844 · Offene Hilfe, Fokus und lokale Antwort | [Vorher](vorher-phone-toni.webp) | [Nachher](nachher-phone-toni.webp) |
| 390 × 844 · Gespeicherte Runde | [Vorher](vorher-phone-resume.webp) | [Nachher](nachher-phone-resume.webp) |
| 820 × 1180 · Fachfragen | [Vorher](vorher-pad-quiz.webp) | [Nachher](nachher-pad-quiz.webp) |
| 1440 × 1000 · Einigung und gemischte Antworten | [Vorher](vorher-desktop-ergebnis.webp) | [Nachher](nachher-desktop-ergebnis.webp) |
| 390 × 844 · Auswertung | [Vorher](vorher-phone-ergebnis.webp) | [Nachher](nachher-phone-ergebnis.webp) |
| 1440 × 1000 · Ohne Einigung | [Vorher](vorher-desktop-abbruch.webp) | [Nachher](nachher-desktop-abbruch.webp) |
| 390 × 844 · Rückblick mit Alternativen | [Vorher](vorher-phone-verlauf.webp) | [Nachher](nachher-phone-verlauf.webp) |
| 390 × 844 · Quellen und Datenschutz | [Vorher](vorher-phone-quellen.webp) | [Nachher](nachher-phone-quellen.webp) |

## Gestaltung und Bedienung

- Die Startseite verwendet die vorhandene Illustration. Nur hinter dem Titel wird der Hintergrund weichgezeichnet. Reflektierende Kanten, transparente Farbschichten und Schatten der übrigen Flächen entstehen mit CSS. Das Spiel benötigt dafür weder eine weitere Bibliothek noch WebGL.
- Die aktive Branche trägt ein Häkchen. Die drei Rollen haben jeweils ein Symbol, einen Namen und eine eigene Farbtönung. Die gesamte Karte startet die Runde. Auf schmalen Displays verteilen sich die fünf Phasennamen auf zwei Zeilen.
- Solange das Ziel fehlt, haben die Optionen gestrichelte Ränder. Die Werte zeigen Betrag und Änderung auch in Textform. Die Auswertung unterscheidet richtige Antworten und Lernhinweise in Wort und Farbe.
- Tarif Toni behält die lokale Hilfe, Quellenlinks und die dunkle Glasfläche. Auf kleinen Displays steht die Schaltfläche unter dem Eingabefeld. Escape schließt die Hilfe. Löschen und Ersetzen verwenden weiterhin die Bestätigungsdialoge des Browsers.
- Bei reduzierter Bewegung bleiben die Schaltflächen an ihrem Platz. Reduzierte Transparenz, erhöhter Kontrast oder erzwungene Farben aktivieren deckende Systemfarben. Der Fokus bleibt umrandet.

## Regression und Offlinebetrieb

[Browserprüfungen](../../../tests/e2e/simulator-glas.spec.mjs) testen den Einstieg, die Branchenauswahl, Touchziele, Tastaturfokus, das Freischalten der Entscheidungen und eine gemischte Auswertung. Die [Modelltests](../../../tests/e2e/simulator.spec.mjs) verfolgen alle 1.284 Entscheidungswege. Die [Offline-Prüfung](../../../tests/e2e/toni-glass.spec.mjs) kontrolliert Versionen und Spielstand bei deaktiviertem Netzwerk.

Die HTML-Seite und der Hauptcache v46 referenzieren übereinstimmend `simulator/style.css?v=2` und `simulator/app.js?v=2`. Die Illustration gehört bereits zur Offline-Ausstattung. Der eigene Cache `flussdiagramm-spiel-sub-v22` unter `Flussdiagramm/` und das Speicherformat `tarif-simulator:1` bleiben erhalten.

Zusätzlich wurde lokal in Chromium der Stand `b0d748b` installiert. Nach einem Zug über die Oberfläche wurden die vier geänderten Laufzeitdateien ersetzt und die Aktivierung des neuen Service Workers abgewartet. Ohne Netz luden danach beide Spielausgaben, die Illustration und der Simulator mit dem bisherigen Zug. „Fortsetzen“ führte zu „Was zählt beim Lohn?“. Die lokale Hilfe antwortete. Nach einem weiteren Zug und Neuladen ließ sich die „Erste Verhandlungsrunde“ öffnen. Die Tests liefen in Linux-Browsern mit emulierten Bildschirmgrößen und Eingabemethoden. Es gab keinen Test auf physischer Apple-Hardware.
