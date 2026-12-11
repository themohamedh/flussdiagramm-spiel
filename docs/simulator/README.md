# Tarifverhandlungs-Simulator 1.0

## Unterrichtseinsatz

Eine Runde umfasst vier bis neun Entscheidungen und drei Fachfragen. Drei Gruppen können denselben Betrieb aus verschiedenen Perspektiven spielen. Vor jedem Zug wählt die Gruppe ein Ziel und begründet ihren Schritt mündlich. Für die Nachbesprechung eignet sich ein Zug, bei dem das gewählte Ziel verfehlt wurde. Welche andere Kennzahl hat sich verbessert? Hätte die Alternative besser zur eigenen Rolle gepasst? Welche Folgen für Dritte fehlen im Modell?

**Beispiel für die Pflege.** Wählt die Gewerkschaft die Mitgliederbefragung und eine reine Lohnforderung, kann sie in der ersten Runde die Forderung bekräftigen. Nach Warnstreik und Werbung für ein Streikmandat erreicht die Abstimmung hier 90 % Zustimmung. Ein längerer Streik ist möglich. Die Beteiligten können auch direkt in die Schlichtung gehen. Die Notversorgung bleibt im Fall gesichert.

## Bedienung und Technik

- [Rollenauswahl](rollen.webp) · [Industrie auf dem Smartphone](mobil.webp) · [Urabstimmung](votum.webp) · [Schlichtung im Querformat](schlichtung.webp) · [Abschluss mit Fachcheck](ergebnis.webp) · [Gescheiterte Verhandlung](abbruch.webp)
- Die GitHub-Pages-Konfiguration nennt `main` und `/`. Die letzte erfolgreiche Pages-Auslieferung vor Beginn entsprach [2a3e712](https://github.com/themohamedh/flussdiagramm-spiel/commit/2a3e7125d8920c2d9ae9b335c5ea6445568b912c). Der separate Baum unter `Flussdiagramm/` ist nicht der Einstieg dieser Veröffentlichung. Seine statischen Tests bleiben Teil von `npm test`.
- Die Hauptseite verlinkt [simulator.html](../../simulator.html). [model.js](../../simulator/model.js) enthält Szenarien, Übergänge, Bewertungsregeln und die Rekonstruktion einer Runde. [app.js](../../simulator/app.js) übernimmt Eingabe, Darstellung, lokalen Speicher, Audio und die optionale KI. [style.css](../../simulator/style.css) und die SVG-Figur aus dem bestehenden Toni-Modul benötigen keine externe Bibliothek. Der neue Modus verwendet CSS für die Glasflächen und den vorhandenen Liquid-Glass-Link auf der Startseite.
- Der Service Worker lädt die Simulator-Dateien beim Installieren in Cache v37. Der native Build kopiert die Seite und das Modulverzeichnis nach `dist`. Bei Änderungen an Assets die Cache-Version erhöhen. Bei inkompatiblen Änderungen an Reihenfolge oder Bedeutung der Optionen die Spielstandversion ändern oder die Indizes migrieren.
- Ein Spielstand speichert nur Branchen-, Rollen-, Entscheidungs-, Ziel- und Antwortindizes. Beim Laden berechnet die Engine alle Werte neu. Ohne Speicherzugriff bleibt die Runde im Arbeitsspeicher. Ton ist zunächst aus. Die optionale KI bekommt bei einem Klick eine allgemeine Fachfrage, keine Historie. Die bestehende Schnittstelle prüft die kostenlosen Modelle. Der lokale Tipp steht auch bei einem Ausfall bereit.

## Grenzen des Modells und Rechtsgrundlagen

Die Betriebe, Budgets, Abstimmungswerte und Reaktionen sind erfunden. Jede Aktion bündelt individuelle Einflussnahme und eine angenommene Reaktion weiterer Beteiligter. Eine einzelne Stimme bestimmt keine echte Abstimmung. Nachverhandlungen, Gremien, Tarifbindung und die Prüfung einzelner Arbeitskampfmaßnahmen sind vereinfacht. Die sechs Kennzahlen sind keine empirischen Prognosen.

Gesprächsbereitschaft und Vertrauen ab zusammen 115 Punkten erlauben in der ersten Runde beim gemeinsamen Annäherungsschritt ein größeres Gegenangebot. Bei einem Arbeitskampf begrenzt eine Belastung ab 80 den weiteren Spielraum. Der Ja-Anteil liegt im Spiel zehn Punkte unter dem Mitgliederrückhalt. Die fiktive Gewerkschaft verlangt 75 % für den längeren Streik. Die Schlichtung empfiehlt die Mitte der letzten festen Positionen. Ein Abschluss setzt den Fortschritt auf 100. Diese Werte sind Spielregeln.

Eine Zielerreichung zählt, wenn der gewählte Wert steigt oder bei Belastung sinkt. Die Quote zeigt die Übereinstimmung von erklärter Absicht und modellierter Wirkung. Sie bewertet keine freien Begründungen. Fachfragen erhalten eine eigene Auswertung. Ein hoher Lohnabschluss bringt keinen Wissenspunkt.

| Thema | Abgleich am 11. Dezember 2026 |
| --- | --- |
| Schriftform, Tarifparteien, Nachwirkung | [TVG §§ 1, 2 und 4 Abs. 5](https://www.gesetze-im-internet.de/tvg/BJNR700550949.html). Im Fall verhandelt eine Gewerkschaft mit einem einzelnen Arbeitgeber. |
| Relative Friedenspflicht | [BAG 1 AZR 160/14, PDF-Seite 15](https://www.bundesarbeitsgericht.de/wp-content/uploads/2021/01/1-AZR-160-14.pdf#page=15). Maßgeblich sind der geregelte Gegenstand und das Ende der Laufzeit oder Kündigungsfrist. Erweiterte Vereinbarungen sind möglich. |
| Warnstreik, Abstimmung und öffentlicher Dienst | [bpb, FAQ zum Streik](https://www.bpb.de/kurz-knapp/hintergrund-aktuell/547428/faq-was-ist-ein-streik/). Im Stadtfall geht es um Tarifbeschäftigte. Das Streikverbot für Beamte ist ausdrücklich erwähnt. |
| Grenzen und Versorgung | [bpb, Arbeitskampf](https://www.bpb.de/kurz-knapp/lexika/recht-a-z/323045/arbeitskampf/) und die FAQ zur kritischen Infrastruktur. Die Parteien vereinbaren im privaten, nicht kirchlichen Klinikfall einen Notdienst. Ein konkreter Umfang wird nicht allgemeingültig vorgegeben. |
| Vermittlung | [bpb, Schlichtung](https://www.bpb.de/kurz-knapp/lexika/recht-a-z/323996/schlichtung/). Im Spiel vereinbaren beide Parteien eine freiwillige Vermittlung samt Kampfpause. |

## Testbericht

Lokale Umgebung am 11. Dezember 2026 mit Node 24.22.1, Playwright 1.65.2 und Chromium 156 unter Linux. Für den Systembrowser wurde `CHROMIUM_BIN=/usr/bin/chromium` gesetzt. Alternativ den von Playwright verwalteten Chromium installieren.

### Vollständige Pfadprüfung

Der [Playwright-Test](../../tests/e2e/simulator.spec.mjs) durchläuft im Node-Prozess rekursiv jede verfügbare Aktion aus jedem erreichbaren Zustand. Er prüft Grenzen der sechs Werte, Veränderungen, Alternativen, Streikmandat, beide Abstimmungsausgänge, Endzustände und das Wiederherstellen jedes Zwischenstands. Pro Ende werden alle acht Antwortmuster gespeichert und rekonstruiert. Die Zielauswahl beeinflusst die Bewertung, nicht die Verzweigung. Sie wird daher nicht als eigener Verhandlungsweg gezählt.

| Branche | Rolle | Einigung | Ohne Einigung |
| --- | --- | ---: | ---: |
| Pflege | Arbeitnehmer | 104 | 94 |
| Pflege | Gewerkschaftsvertreter | 56 | 46 |
| Pflege | Arbeitgeber | 84 | 66 |
| Öffentlicher Dienst | Arbeitnehmer | 90 | 87 |
| Öffentlicher Dienst | Gewerkschaftsvertreter | 50 | 43 |
| Öffentlicher Dienst | Arbeitgeber | 74 | 61 |
| Industrie | Arbeitnehmer | 96 | 90 |
| Industrie | Gewerkschaftsvertreter | 54 | 45 |
| Industrie | Arbeitgeber | 80 | 64 |
| **1.284 Verläufe** | **Gesamt** | **688** | **596** |

Die Häufigkeiten beschreiben den Entscheidungsbaum und sind keine Eintrittswahrscheinlichkeiten.

### Browser- und Integrationsprüfungen

| Prüfung | Beobachtung |
| --- | --- |
| `npm run test:all` | 29 statische und API-Tests im Hauptprojekt sowie 12 statische Tests im Unterprojekt bestanden. Playwright meldete 86 bestanden und 10 übersprungen. Die zehn bestehenden Ausnahmen betreffen die jeweils abweichende Geräteklasse. Alle 16 neuen Testausführungen bestanden. |
| Browserwege | Jeweils alle neun Kombinationen in den Projekten Desktop und Mobile. Frühe Einigung, Warnstreik mit Urabstimmung und Streik, gescheiterte Schlichtung, Arbeitgeberinitiative, Fachcheck, Rollenwechsel und Bestätigungsdialoge. |
| Persistenz | Offline aus der Hauptseite gestartet, während der Forderung und des Fachchecks neu geladen, danach gelöscht. Blockierter Speicher ließ die Runde im Arbeitsspeicher weiterlaufen. Beschädigte Indizes wurden im Modelltest abgewiesen. |
| Optionale KI | Playwright fing den HTTP-Aufruf ab. Vor dem Klick ging keine Frage heraus. Bei Netzfehler blieb der lokale Tipp erhalten. Eine simulierte Antwort erschien nach einem weiteren Klick. Keine Live-Anfrage an OpenRouter. |
| Layout | Start, laufende Runde und Ergebnis bei 320 × 568, 390 × 844, 844 × 390, 412 × 915, 768 × 1024, 1024 × 768 und 1440 × 900 ohne horizontalen Seitenüberlauf. Den anfangs abgeschnittenen Startlink korrigiert und mit einer Breitenprüfung abgesichert. |
| Offline unter Unterpfad | Zusätzlicher lokaler HTTP-Test unter `/flussdiagramm-spiel/` mit den Chromium-Geräteprofilen iPhone 13, iPad Pro 11 und Pixel 5. Direktaufruf des Simulators, Installation des Service Workers, Offline-Reload, Touch-Eingaben bis zur gescheiterten Schlichtung und Rückkehr zum Diagramm bestanden. |
| Barrierefreiheit | Ein- und Ausstieg über Tastatur, native Auswahlfelder, sichtbare Fokusmarkierung, Textwerte neben Balken und reduzierte Bewegung. Separater automatisierter axe-core-4.14.1-Scan der Auswahl, der ersten Szene mit offener Hilfe, des Fachchecks und der Auswertung ohne gemeldete Verstöße bei den geprüften Regeln für WCAG 2.0/2.1 A und AA. |
| `npm run build:app` | Erfolgreich. Die Simulatorseite, Module, Styles und Figur liegen im nativen Webpaket. Die Hauptseite im Paket enthält keine Service-Worker-Registrierung. |
| `npx playwright test -c playwright.glass.config.mjs` | Alle drei gesonderten WebGL-Tests der bestehenden Bedienelemente bestanden auf Desktop, Tablet und Telefon mit SwiftShader. |

Die Geräteprüfung verwendet Chromium-Emulation. Physische Geräte, Safari/WebKit, native Installation, hörbare Tonqualität und Bedienung mit echten Screenreadern wurden nicht geprüft. Der automatische Scan belegt keine vollständige WCAG-Konformität. Die Quellenprüfung ist eine fachliche Einordnung für Unterrichtszwecke und keine juristische Einzelfallprüfung.
