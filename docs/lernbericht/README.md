# Tonis Lernbericht

Öffne im Lernmodus nach der letzten richtigen Zuordnung „Tonis Lernbericht“ in der Abschlusskarte. Mit der Tastatur öffnest und schließt du ihn mit Enter oder der Leertaste. Tab führt zur Quelle und zu „Neu starten“. Escape schließt die Abschlusskarte.

## Was die Angaben bedeuten

- Für jede **Wortkarte** zählt ein Einsetzen ins falsche Feld als Fehlversuch. Wer „Warnstreiks“ zweimal falsch einsetzt und danach richtig, sieht „Warnstreiks · 2 Fehlversuche“. Das gilt auch bei unterschiedlichen Zielfeldern. Das leere Zielfeld wird nicht als zusätzlicher Fehler gewertet.
- „Direkt richtig“ bedeutet in dieser Runde ohne Fehlversuch zugeordnet. Daraus folgt keine Aussage über dauerhaftes Wissen. Mehrfaches Prüfen, Entfernen und Antworten in Tonis Quiz zählen nicht als Einsetzen. „Wiederholen“ bleibt die separate Hilfe für offene Übungen und bezieht sich auf Felder und Übungsfragen.
- Die häufigsten Fehlversuche entscheiden über die nächste Denkfrage. Bei Gleichstand zählt die Reihenfolge im Diagramm. Nach einer fehlerfreien Runde gibt es eine Vertiefung zum neuen Tarifvertrag. Titel, Fragen und Quellen stammen aus dem lokalen Unterrichtsmaterial. Erst der freiwillige Quellenaufruf öffnet eine externe Seite.
- In der Prüfung und nach „Lösung anzeigen“ gibt es keinen Lernbericht. Die Prüfung wertet wie bisher erst die vollständige Abgabe aus.

## Daten und Grenzen

Nur im Arbeitsspeicher der Seite liegen pro Karte die Anzahl der Fehlversuche und das letzte Ergebnis sowie die Gesamtzahl erfasster Versuche. „Lerndaten löschen“, „Neu starten“, Moduswechsel, Musterlösung oder Neuladen löschen diese Angaben. Nach dem Löschen mitten in einer Runde bleiben die üblichen Spielzähler erhalten. Bei einer Lücke erscheint beim Abschluss nur ein Hinweis im Bericht. Frühere Lernstände werden nicht gelesen. Der Bericht benötigt weder KI noch einen Server.

## Ansichten derselben Spielzüge

Zweimal „Warnstreiks“ auf das Feld für „Streik“ und einmal „Urabstimmung“ auf das Feld für „Schlichtung“ gesetzt, jeweils entfernt und danach alle 15 Karten korrekt zugeordnet. Früher erschienen die Feldnummern s6 und s11. Jetzt zeigt Toni die tatsächlich bewegten Karten. Die Zeitwerte stammen aus automatisierten Testläufen.

| Ansicht | Vorher | Nachher | Bericht |
| --- | --- | --- | --- |
| iPhone · WebKit | [Abschluss](vorher-iphone.webp) | [Abschluss](bericht-iphone.webp) | [Offen](bericht-offen-iphone.webp) |
| iPad · WebKit | [Abschluss](vorher-ipad.webp) | [Abschluss](bericht-ipad.webp) | [Offen](bericht-offen-ipad.webp) |
| Desktop · Chromium | [Abschluss](vorher-desktop.webp) | [Abschluss](bericht-desktop.webp) | [Offen](bericht-offen-desktop.webp) |

Browseremulation mit reduzierter Bewegung und ohne Medienwiedergabe. Die automatisierten Regressionstests für beide Web-Einstiege laufen mit `npm run test:e2e -- toni-bericht`.
