# Lokale Übungen mit Tarif Toni

Die [Bedienungsanleitung](../tarif-toni-glass.md) erklärt Kartenhilfe, Übungen und Prüfung. Die [Testhinweise](tests.md) beschreiben die geprüften Wege.

## Was aus dem früheren Entwurf bleibt

- Die Glass-Figur, das Chatfenster und der Quellenkatalog aus dem lokalen Toni bleiben in beiden Spielen erhalten. Die neue Datei [toni-lernen.js](../../toni-lernen.js) ergänzt die Kartenhilfe im Flussdiagramm. Der Simulator behält seine eigenen Phasentipps und Fachfragen.
- Das Modul übernimmt die kurzen Erklärungen und die Übung mit Begriffspaaren aus dem früheren Entwurf. Beispiele, Denkfragen und Belege kommen aus dem vorhandenen [Unterrichtsmaterial](../../unterrichtsmaterial.js). Das Spiel bestimmt die ausgewählte Karte und ihre Station anhand der eigenen Zuordnungstabelle.
- Die Schaltflächen „Einfacher“, „Beispiel“, „Hintergrund“ und „Übungsfrage“ beziehen sich auf das aktuelle Thema. Die Reihenfolge der zwei Antwortmöglichkeiten wechselt. Die Auswahl hat keinen Einfluss auf die Spielwertung.
- „Wiederholen“ priorisiert den häufigsten noch offenen Fehler. Die Zähler existieren nur im Arbeitsspeicher der Lernrunde. Ein Moduswechsel oder Neustart leert sie. Der Chat speichert keinen Freitextverlauf.

## Speicherung und Löschen

„Format speichern“ schreibt nur die Versionsnummer und eines der vorgegebenen Formate unter `tarif-toni-learning`. Von früheren Versionen 1 und 2 liest Toni ausschließlich ein unterstütztes Format. „Lerndaten löschen“ entfernt auch den alten Eintrag und verwirft offene Übungen. Das Aussehen der Figur und gespeicherte Simulatorrunden sind unabhängig davon. Bei blockiertem Speicher funktioniert die Übung im offenen Chat.

## Sprache und Barrierefreiheit

Browser können Diktat über entfernte Dienste verarbeiten. Auch die bisherige automatische Auswahl der Systemstimme gewährleistet keine lokale Ausgabe. Daher startet die Anwendung weder Spracherkennung noch Sprachausgabe und fordert keinen Mikrofonzugriff an. Die Fragen lassen sich tippen und per Eingabetaste senden. Die Antwort ist ein zugänglicher Statusbereich. Nach Auswahl einer Übung erhält der Text den Fokus. Externe Quellen öffnet der Nutzer selbst.

## Prüfungsmodus

Toni erhält keine Platzierungsdaten oder Ergebnisse und bietet keine Lernaktionen an, auch nach der Abgabe. Offene Aufgaben, Quellen, Lernoptionen und Nachrichten werden entfernt. Das Spiel selbst behält die bisherige Auswertung und die Freigabe der Musterlösung bei vollständiger Belegung. Das lokale Spiel ist keine manipulationssichere Prüfungsumgebung.

## Betrieb

Es gibt keine externe Frageschnittstelle und keine erforderlichen Schlüssel. Hauptcache v43 und Unterordner-Cache v22 enthalten das Lernmodul. Der native Web-Build kopiert es zusammen mit dem Quellenkatalog. Das eigenständige SwiftUI-Spiel ist davon unabhängig.
