# Tarif Toni 2.0

Die Änderungen betreffen die Web-App im Repository-Stamm, deren PWA und den aus ihr erzeugten App-Build. Der eigenständige ältere Projektstand unter `Flussdiagramm/` und die Swift-App bleiben unverändert.

## Ausgangslage auf main (2a3e712)

Das Spiel bot bereits 15 Lerntexte mit Beispielen, Quellen und Fehlererklärungen, einen getrennten Prüfungsversuch, die animierte SVG-Figur und eine abgesicherte OpenRouter-Route. Der sichtbare Toni kombinierte DOM-Beobachter, Zufallsbewegungen und Spielereignisse. Die Glasoberfläche fixierte ihn unten rechts und blendete seine Sprechblase aus. Für jede Lernfrage versuchte der Client die KI zu erreichen. Ohne Treffer konnte ein zufälliger Tipp erscheinen. Eine Antwort ersetzte jeweils die vorige.

Zwei Zugänge zu Fachinformationen blieben während eines Prüfungsversuchs offen. Das ausklappbare Unterrichtsmaterial war erreichbar und die Musterlösung wurde schon bei vollständiger Belegung freigeschaltet.

## Datenfluss

| Baustein | Aufgabe |
| --- | --- |
| `index.html` | Sendet bei Auswahl, Zuordnung, Entfernen, Lerninfo, Abschluss, Musterlösung und Neustart ein Ereignis `tarif-toni:context`. Im Lernmodus enthält es Typ, Station, Kartenkennung, Fokus, Fortschritt, Versuche und Fehler. Die vollständige Belegung bleibt im Spiel. |
| `unterrichtsmaterial.js` | 15 Begriffsfamilien mit einfachen Erklärungen und Einstiegsfragen ergänzen Beispiele, Begründungen, Einschränkungen und Quellen. |
| `toni/learning.js` | Verknüpft Begriffe und Folgefragen mit dem aktuellen Spielereignis, dem letzten Thema und dem lokalen Lernstand. Wählt sechs Antwortformen und erstellt Übungen mit zwei Begriffen. |
| `toni/memory.js` | Speichert Zähler, Selbsteinschätzung und Einstellungen. Nur bekannte Stationsschlüssel und Felder werden übernommen. |
| `toni/conversation.js` | Zeigt höchstens 25 Beiträge einschließlich der aktuellen Antwort an. Hält generierte Antworten pro fester Themenfrage nur im Arbeitsspeicher. |
| `toni/ai.js` und `api/tarif-toni-chat.js` | Prüfen Modus, Anfrage und Verfügbarkeit, begrenzen Wartezeit und liefern bei Fehlern lokale Hilfen. |
| `toni/character.js` | Steuert Blick, Mimik, Zustände, Priorität und Ruhezeiten. |
| `toni/speech.js` | Trennt Spracherkennung und Vorlesen. Späte Ereignisse werden nur für den aktiven Vorgang angenommen. |
| `tarif-toni.js` und `tarif-toni.css` | Verbinden SVG, Dialog, Tastatur, Optionen und die Module. Die bestehende Glasgestaltung bleibt Grundlage. |
| `service-worker.js` und `scripts/build-app.mjs` | Laden die lokalen Module im PWA-Cache v37 und kopieren sie in den nativen Web-Build. |

## Lernverhalten

Die Schwierigkeit wird pro Thema aus Fehlversuchen, richtigen Antworten, angeforderten Hilfen und „Verstanden“ abgeleitet. Das Spiel hat keine eigene Schwierigkeitsauswahl. Jede falsche Antwort erhöht den Wiederholungsbedarf, jede richtige reduziert ihn um eins. „Verstanden“ ist eine Selbsteinschätzung. „Wiederholen“ wählt die Station mit dem höchsten offenen Bedarf. Die Einstellung zur Erklärungstiefe gilt als Standard. Konkrete Wünsche in der Frage haben Vorrang.

Bei „Warum ist das falsch?“ vergleicht Toni die zuletzt gelegte Karte mit einer Denkfrage zur Zielstation. Bei wiederholten Fehlern wechseln Einstiegsfrage, vertiefende Frage und Beispiel. Die ausführliche Fehleranzeige des Spiels im Lernmodus bleibt erhalten. Der lokale Dialog verwendet Regeln und den letzten Bezug. Bei ungekannten Themen kann eine Rückfrage nötig sein. Die KI formuliert auf Wunsch eine zweite Erklärung zu neun Themen. Sie erhält weder den Freitext noch den Gesprächsverlauf.

Toni steht im Kopf der Wortkarten. Hinweise erscheinen im Rückmeldungsbereich ohne Fokuswechsel. Erfolg, wiederholte Fehler, Halbzeit und Abschluss haben aufsteigende Priorität. Ein höherer Rang kann die Pause von 35 Sekunden (selten 120 Sekunden) übergehen. Impulse lassen sich ausschalten. Nach 90 Sekunden ohne neues Spielereignis folgt nur bei wiederholten Fehlern ein Hilfsangebot. Sonst ruht die Figur. Das ist keine Messung von Aufmerksamkeit.

## Speicherung und Prüfung

`tarif-toni-learning` enthält Version 2, Erklärungstiefe, Impulshäufigkeit, abgeschlossene Runden und je Thema die Zähler `right`, `wrong`, `hints`, `gap` sowie `understood`. Version 1 übernimmt Fehler als anfänglichen Wiederholungsbedarf. Ungültige oder unbekannte Versionen werden bis zum expliziten Reset nicht überschrieben. Ohne Speicher arbeitet Toni in der Sitzung weiter. Es gibt keine Konten. Ein gemeinsam genutztes Browserprofil teilt sich diesen Lernstand. Die älteren Sichtbarkeits- und Pauseneinstellungen bleiben getrennt.

Beim Moduswechsel startet das Spiel einen frischen Versuch. In der Prüfung erreicht Toni nur ein neutrales Reset-Ereignis. Der Reset verwirft Verlauf, Entwurf, Antwortcache, Themenbezug, Übungen, Timer und laufende Sprach- und KI-Vorgänge. Der Lernstand bleibt gespeichert und im Prüfungsdialog unzugänglich. Vor vollständiger Abgabe über „Prüfen“ sind Unterrichtsdetails, Lösung und Bewertungen gesperrt. Nach Abgabe übernimmt das Spiel die Auswertung. Toni bleibt für den gesamten Prüfungsmodus neutral. Eine Bearbeitung sperrt die Auswertung wieder.

Die App ist ein lokales Unterrichtsspiel. Prüfungsmodus und Rate-Limit bieten keine beaufsichtigte Prüfungsumgebung. Die statisch ausgelieferten Lösungen sind über den Quelltext einsehbar. Der Server kann den tatsächlichen Spielmodus eines frei programmierten Clients nicht attestieren. Eine bereits übertragene Anfrage lässt sich durch einen lokalen Abbruch nicht zurückholen.

## Dienste und Grenzen

* Der Server akzeptiert für die KI nur vorgegebene Fachfragen und den expliziten Lernmodus. Er nutzt `openrouter/free` oder Modellkennungen mit `:free`, `zdr: true`, `data_collection: deny`, acht Anfragen pro Minute und IP je Instanz sowie 22 Sekunden Timeout. Der Browser wartet 25 Sekunden. Der Dienst kann trotz Gratis-Modell fehlen, etwa bei erschöpftem Kontingent. Eine statische Installation ohne API funktioniert lokal.
* Die Quellen sind fest hinterlegt. Die Nummerierung ist ein Unterrichtsmodell. Beispiele enthalten fiktive Zahlen. Generierte Texte können trotz Quellenkontext und Ausgabefiltern fachlich irren. Für individuelle Rechtsfragen ist Toni ungeeignet.
* Öffne „Optionen“ und aktiviere Sprache. Erst „Mikro“ startet die Erkennung. Prüfe das Transkript vor dem Absenden. Vorlesen nutzt SpeechSynthesis und verfügbare deutsche Stimmen. Je nach Browser können Sprachdienste Daten übertragen. Safari, Chromium und Firefox unterscheiden sich bei Spracherkennung und Stimmen. Der Textmodus benötigt keine Sprach-API.
* Unter 960 Pixeln öffnet sich die Unterhaltung im Vollbild, darüber neben dem Spiel. Die PWA benötigt zum ersten Laden eine Verbindung und einen funktionierenden Service Worker. Die eingebettete App verwendet die kopierten Dateien.

[Tests und Screenshots](tests.md) · [Datenschutzhinweise](../../privacy.html)
