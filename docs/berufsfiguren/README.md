# Berufsfiguren an den Wortkarten

Im Lernmodus über „Zu den Wortkarten“ zum Stapel springen. „Figuren bewegen“ schaltet die Dekoration für diese Seite aus und wieder ein. Im Prüfungsmodus, bei reduzierter Bewegung, im erzwungenen Farbmodus und ohne WebGL 2 bleibt die ursprüngliche Kartenansicht erhalten. Für die lokale Vorschau im Repository `node scripts/serve-static.mjs` starten und [den Einstieg](http://127.0.0.1:4173/) öffnen.

[Rund 12 Sekunden Bewegung ohne Ton](Kartenlauf.mp4) · [Telefonansicht](Mobil.webp) · [Erster Entwurf](https://github.com/themohamedh/flussdiagramm-spiel/blob/7b9026d43a36054ef2ff1d1ca6f36824c6ffbe5e/docs/berufsfiguren/Nachher.webp)

| Gleiche Kartenfolge auf dem Desktop | |
| --- | --- |
| [Vorher](Vorher.webp) | [Entwurf](Nachher.webp) |
| ![Wortkarten ohne Dekoration](Vorher.webp) | ![Figuren an der oberen Kartenkante](Nachher.webp) |

Der [stumme Film](Kartenlauf.mp4) zeigt einen Ausschnitt der laufenden Spielseite. Chromium lieferte die Bilder einschließlich ihrer Zeitstempel über die Screencast-Schnittstelle. Die Aufnahme hat eine variable Bildrate. Es gibt keine nachträglich berechneten Zwischenbilder. Die Aufzeichnung selbst kostet Leistung. Die Messung unten lief separat ohne Aufnahme. Bilder und Film liegen ausschließlich in der Dokumentation.

## Vergleich der Bildausgabe

Drei Fassungen liefen nacheinander im selben Browserprozess. Das Skript [measure-crew.mjs](../../scripts/measure-crew.mjs) lädt den normalen Spieleinstieg mit festgelegter Kartenfolge, öffnet „Zu den Wortkarten“ und wartet vier Sekunden. Es verwendet die Originaldateien der Basis `ae7e4e6`, des ersten Entwurfs `7b9026d` und der aktuellen Arbeitskopie. Der Service Worker ist für diesen Vergleich gesperrt. Offline-Tests laufen separat. [Messwerte beider Durchgänge](Messwerte.json)

Chromium 158.0.8127.0 lief headless unter Linux mit ANGLE, Vulkan und SwiftShader (Subzero, Softwaregrafik). Die Profile waren 1280 × 800 bei DPR 1 und 390 × 844 bei DPR 3. Liquid Glass war in allen sechs Fällen aktiv. Jede Fassung wurde pro Profil in zwei unmittelbar aufeinanderfolgenden Zeitfenstern zu je zwölf Sekunden gemessen.

### Im normalen Betrieb

Hier gibt es keinen Messpunkt. Die Basis bleibt nach dem Scrollen statisch. Null oder ein einzelnes Bild sind im Leerlauf zu erwarten. Für die Basis lässt sich daher keine sinnvolle Animationsrate errechnen.

| Profil | Fassung | Bilder | Bilder/s | Median (ms) | P95 (ms) | Maximum (ms) | Abstände > 50 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop | Basis | 0 | – | – | – | – | – |
| Desktop | Erster Entwurf | 227 | 18,92 | 50,47 | 95,03 | 151,2 | 121 |
| Desktop | Überarbeitung | 720 | 60 | 16,66 | 17,28 | 27,16 | 0 |
| Telefon | Basis | 1 | – | – | – | – | – |
| Telefon | Erster Entwurf | 360 | 30 | 33,31 | 36,31 | 60,74 | 1 |
| Telefon | Überarbeitung | 716 | 59,67 | 16,66 | 17,18 | 75,8 | 1 |

### Mit identischem Bewegungsreiz

Im ersten Zeitfenster bewegt der Test bei jedem Browser-Takt einen drei Pixel großen Punkt. Damit muss auch die Basis neue Bilder ausgeben. Dieser Wert erfasst die gesamte Seite. Der Punkt kann zusätzliche Ausgaben zwischen den Bewegungsphasen der Figuren verursachen.

| Profil | Fassung | Bilder | Bilder/s | Median (ms) | P95 (ms) | Maximum (ms) | Abstände > 50 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop | Basis | 398 | 33,17 | 16,37 | 119,75 | 185,73 | 70 |
| Desktop | Erster Entwurf | 243 | 20,25 | 45,63 | 114,61 | 184,17 | 96 |
| Desktop | Überarbeitung | 719 | 59,92 | 16,67 | 17,25 | 49,8 | 0 |
| Telefon | Basis | 714 | 59,5 | 16,69 | 24,24 | 71,03 | 1 |
| Telefon | Erster Entwurf | 619 | 51,58 | 16,73 | 42,33 | 83,42 | 21 |
| Telefon | Überarbeitung | 717 | 59,75 | 16,66 | 17,38 | 50,01 | 1 |

Gezählt werden Chromiums `Display::FrameDisplayed`-Ereignisse innerhalb der Messfenster. Median und 95. Perzentil beschreiben die Abstände aufeinanderfolgender Ausgaben. Der Browser kann ein Bild mit unveränderter Figurenpose ausgeben. Die Zeitstempel belegen weder individuelle neue Posen noch die Darstellung auf einem physischen Display. Die früheren Zählungen der WebGL-Aufrufe sind mit diesen Zahlen nicht direkt vergleichbar.

Bei der überarbeiteten Desktop-Messung hatte sich die Gruppe auf zwei Figuren verkleinert. Die Messung erlaubt keine Zusage für vier gleichzeitige Figuren. Ein Durchlauf pro Profil, variable Cloud-Last und die Reihenfolge der Läufe begrenzen die Übertragbarkeit. Für eine Wiederholung müssen beide älteren Commits im lokalen Git-Verlauf verfügbar sein. Nach `npm ci` den statischen Server starten und in einem zweiten Terminal `node scripts/measure-crew.mjs` mit installiertem Playwright-Chromium ausführen. Für einen abweichenden Browserpfad unterstützt das Skript `CHROMIUM_BIN`.

### Nachprüfung

Nach der Vergleichsmessung und der Aufnahme habe ich den Abstand für den Hover-Effekt am Desktop um zwei Pixel erhöht, die Sichtbarkeit beim Wechsel des Ansichtsbereichs korrigiert und den Canvas von der Kartenauswahl ausgenommen. Eine [erneute Messung der Überarbeitung](Nachpruefung.json) im gleichen Aufbau mit neuem Browserprozess ergab im normalen Betrieb jeweils 720 Ausgaben in zwölf Sekunden. Das 95. Perzentil lag bei 17,13 ms auf dem Desktop und 17,05 ms im Telefonprofil. Die längsten Abstände betrugen 36,42 und 35,76 ms. In beiden Profilen waren zwei Figuren aktiv.

## Gestaltung und Grenzen

Die Farbwelt und runden Formen orientieren sich an der Gruppe unten links in [streik-arbeitsrecht.jpg](../../streik-arbeitsrecht.jpg). Die vier eigenen Modelle stehen für Pflege, Industriemechanik mit Warnweste, Handwerk mit Schutzhelm und Mechatronik mit Schirmmütze. Alle Formen, Materialien, Gelenke und Bewegungen entstehen lokal aus JavaScript und GLSL. Es gibt keine zusätzlichen Bibliotheken, heruntergeladenen Modelle, Texturen, Dienste, Nutzerdaten oder Tonquellen.

* Ein WebGL-2-Canvas mit einem instanzierten Zeichenaufruf pro Bild sitzt in einem 68 bis 116 CSS-Pixel hohen Bereich innerhalb von `#cards`. Seine Unterkante endet vor den Wortlauten und Griffen. Die erste Reihe bietet je nach Platz bis zu vier Anker. Benutzte und zu schmale Karten bleiben frei. Die Dekoration hat keine Bedeutung für die Lösung.
* Körper, Kopf, Arme, Beine und Schuhe sind über lokale Gelenkkoordinaten verbunden. Die Kniewinkel ergeben sich aus den Zielpositionen der Füße. Eine orthografische Kamera, modellierte Lichtreflexe und weiche Kontaktschatten halten die Formen in Kartengröße erkennbar.
* Beim Ziehen pausiert die gesamte Gruppe. Der bestehende Ziehvorgang übernimmt weiterhin ausschließlich den Text. Der Renderer verwendet bei jedem Kartenaufbau denselben Canvas und speichert nur Maße und Rollen. Tabwechsel, fehlende Sichtbarkeit und Kontextverlust stoppen den Renderzyklus.
* Die Bewegungskurven werden anhand der verstrichenen Zeit bis etwa 60 Hz abgetastet. Nach 36 Bildabständen über durchschnittlich 29 ms sinkt bei hoher Pixeldichte zuerst die Auflösung, dann gegebenenfalls die Gruppengröße. Bei mehr als 49 ms kann eine Figur übrig bleiben. Die Anpassung gilt bis zum Neuladen und setzt die Bewegung nicht zurück.
* Der Shader bestimmt Oberfläche, Normale und Tiefe der gedrehten 3D-Körper pro Pixel. Pro Volumen werden zwei Dreiecke für den begrenzten Berechnungsbereich benötigt, zuvor 480 oder 192 für ein Kugelnetz. Das Gelenkmodell und seine Bewegungsabläufe bleiben erhalten. Die Leinwand umfasst nur den belegten horizontalen Abschnitt. Der vollständig deckende Farbverlauf des Kartenbereichs benötigt keinen Weichzeichner hinter sich. Die sichtbaren Glaslinsen bleiben aktiv.
* Root-Cache v52 enthält die überarbeiteten Module. Die separate Ausgabe in `Flussdiagramm/` behält v23.

## Prüfung im Entwurf

- `npm test` bestand mit 45 Tests. `npm run build:app` enthielt alle drei Module bytegleich ohne Service-Worker-Registrierung. Der Web-Einstieg in `dist/` wurde mit Tastaturbedienung getestet.
- Die Playwright-Suite ohne WebGL lief mit einer temporären stummen Fixture, deaktiviertem Web Audio und dem vorhandenen Testplayer. 159 Tests bestanden, 11 profilabhängige Fälle wurden übersprungen. Dazu gehören die Prüfungen von Toni, Simulator, Tonwahl, Video, Offline-Upgrade und Eingaben.
- `npx playwright test -c playwright.glass.config.mjs` bestand mit sechs Tests für Desktop, iPad-Profil und iPhone-Profil in Chromium. Bei normaler Bewegung vergleicht der Test die Pixel unmittelbar nach WebGL-Zeichenaufrufen. Er kontrolliert außerdem Grenzen, Kartenwechsel, Abbruch, Prüfungsmodus, Drehung und schmale Ansicht auf Mobilprofilen, reduzierte Bewegung, Offscreen-Pause und Offline-Neuladen.
- Zusätzliche lokale Prüfung mit aktivem Glas und stummen Mocks über den Spieleinstieg. Maus und emulierte Touch-Eingabe konnten ablegen und abbrechen. Nach je 30 Neustarts blieb genau derselbe Canvas erhalten. Ein simuliertes `visibilitychange` stoppte die Zeichenaufrufe und ließ sie danach wieder anlaufen.
- Gegenprobe der Glasoptik bei 1280 × 800 mit ausgeblendeten Figuren und identischem Kartensatz. Mit und ohne den verdeckten Weichzeichner ergab sich für den 1224 × 446 Pixel großen Ausschnitt ein SSIM von 0,999746. Die 35 Pixel mit mehr als fünf Stufen Unterschied in mindestens einem RGB-Kanal lagen an den gerundeten rechten Ecken.
- Der aufgezeichnete Bildausschnitt des Chrome-Screencasts enthält 313 aufeinanderfolgende unterschiedliche Bilder im Figurenstreifen über rund zwölf Sekunden. Das entspricht während der Aufzeichnung ungefähr 26 Bildern/s. Die Aufnahme kann sichtbar weniger flüssig sein als die Darstellung ohne Mitschnitt.
- In der Telefonmessung der Überarbeitung trat trotz des hohen Mittelwerts ein Abstand von 75,8 ms auf. Durchgängig konstante Bildabstände sind nicht nachgewiesen.

### Mobilansichten mit normaler Bewegung

Die Ausschnitte stammen aus Playwright-WebKit 27.2 unter Linux mit aktivem WebGL 2 und Liquid Glass. Je Größe wurden zwei zeitlich versetzte Ansichten verglichen und die Begrenzung auf den Kartenbereich geprüft. Nach einer Größenänderung wurde zum Kartentitel gescrollt. Bei einem frühen Wechsel ins schmale Fenster war der Titel zunächst oberhalb des sichtbaren Ausschnitts. Der Test wartet deshalb die Anordnung der Seite ab und prüft dann den Bereich am Sprungziel.

| Ansicht | Hochformat | Querformat | Schmales Fenster |
| --- | --- | --- | --- |
| Telefon | [320 × 568](WebKit-320.webp) · [375 × 667](WebKit-375.webp) | [667 × 375](WebKit-667.webp) | |
| Tablet | [834 × 1194](WebKit-834.webp) | [1194 × 834](WebKit-1194.webp) | [504 × 834](WebKit-504.webp) |

Diese Emulation prüft Layout und Bewegung. Physische Apple-Geräte, iOS-Safari, echtes iPad-Split-View, native iOS-Hülle, Energieverbrauch und GPU-Dauerlast bleiben offen.
