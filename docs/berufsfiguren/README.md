# Berufsfiguren an den Wortkarten

Im Lernmodus über „Zu den Wortkarten“ zum Stapel springen. „Figuren bewegen“ schaltet die Dekoration für diese Seite aus und wieder ein. Im Prüfungsmodus, bei reduzierter Bewegung, im erzwungenen Farbmodus und ohne WebGL 2 bleibt die ursprüngliche Kartenansicht erhalten. Für die lokale Vorschau im Repository `node scripts/serve-static.mjs` starten und [den Einstieg](http://127.0.0.1:4173/) öffnen.

[Rund 12 Sekunden Bewegung ohne Ton](Kartenlauf.mp4) · [Telefonansicht](Mobil.webp) · [Erster Entwurf](https://github.com/themohamedh/flussdiagramm-spiel/blob/7b9026d43a36054ef2ff1d1ca6f36824c6ffbe5e/docs/berufsfiguren/Nachher.webp)

| Gleiche Kartenfolge auf dem Desktop | |
| --- | --- |
| [Vorher](Vorher.webp) | [Entwurf](Nachher.webp) |
| ![Wortkarten ohne Dekoration](Vorher.webp) | ![Figuren an der oberen Kartenkante](Nachher.webp) |

[Nach zwei verwendeten Karten](Weitere-Berufe.webp) rücken Handwerk und Mechatronik an die freien Plätze.

## Was beim Einstieg passiert

Beim Sprung zu den Karten kamen zuvor bis zu vier Figuren gleichzeitig ins Bild. Nach 36 langsamen Bildern verschwand auf dem Testrechner häufig die Hälfte der Gruppe. Jetzt sind höchstens zwei Figuren gleichzeitig aktiv. Im Desktop-Vergleich beginnt der Canvas mit 414 × 116 statt 1009 × 116 Pixeln. Die CSS-Regel für große Fenster mit präzisem Zeiger erlaubt dem Browser, die unbewegte Kartenfläche als eigene Ebene zu behalten. Die Glaslinsen und die 3D-Modelle sind unverändert. Bei einer langen Pause springt die Gelenkanimation maximal 33,3 statt 100 ms vor. Dadurch kann sich die Bewegung unter Last verlangsamen.

**Der Start ruckelt auf der Software-GPU weiterhin.** Die längste Pause zwischen geänderten Posen fiel in beiden Desktop-Läufen kürzer aus als bei `eefba95`. Die Rate im zweiten Lauf lag mit 15 unter den vorherigen 17,5 Posen/s. Auf dem Telefon war der Unterschied zwischen diesen beiden Fassungen klein. Die anfänglich gezeichnete Gruppe bleibt stabiler. Eine durchgehend flüssige Darstellung ab dem Klick ist nicht belegt.

### Vergleich ab dem Klick

Chromium 158.0.8127.0, Linux headless, ANGLE mit Vulkan und SwiftShader (Subzero), Liquid Glass aktiv. Desktop 1280 × 800 mit DPR 1, Telefon 390 × 844 mit DPR 3. Pro Browserprozess lief erst das Desktopprofil, dann das Telefonprofil. Jede Fassung startete auf einer eigenen Seite über `/` mit festgelegter Kartenfolge und normaler Bewegung. Die Messung beginnt beim Klick auf „Zu den Wortkarten“, sobald die Glaslinse von „Prüfen“ bereit ist. Der Seitenaufbau davor ist ausgenommen. Kein zusätzlicher Testpunkt, kein Mitschnitt und kein aktiver Service Worker während der Messung.

**Jede Zelle zeigt Lauf 1 / Lauf 2.** Im zweiten Browserprozess war die Reihenfolge der Fassungen umgekehrt. Basis `ae7e4e6`, erster Entwurf `7b9026d`, Zwischenstand `eefba95` und aktuelle Fassung. [Alle 16 Messungen mit Bildabständen](Einstieg.json)

| Profil | Fassung | 0–2 s Ausgaben/s | 0–2 s Posen/s | 0–2 s längste Posenpause (ms) | 2–6 s Ausgaben/s | 2–6 s Posen/s | 2–6 s P95 Posenabstand (ms) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop | Basis | 10,5 / 18,5 | – / – | – / – | statisch | – / – | – / – |
| Desktop | Erster Entwurf | 11 / 12 | 8,5 / 9,5 | 368,1 / 319,7 | 18 / 18,75 | 17,5 / 18,5 | 104,3 / 100,9 |
| Desktop | eefba95 | 17 / 17 | 18 / 17,5 | 753,5 / 718,7 | 60 / 60 | 59,75 / 59,5 | 17,1 / 16,9 |
| Desktop | Aktuell | 28,5 / 14,5 | 28,5 / 15 | 346,4 / 567,2 | 60 / 59 | 60 / 58,75 | 17 / 18,1 |
| Telefon | Basis | 21 / 22 | – / – | – / – | statisch | – / – | – / – |
| Telefon | Erster Entwurf | 28 / 27 | 27,5 / 27 | 78,2 / 79 | 25,25 / 26,5 | 25 / 26 | 73,2 / 68,9 |
| Telefon | eefba95 | 55,5 / 54,5 | 55 / 54,5 | 135,6 / 114,3 | 60 / 60 | 60 / 60 | 16,9 / 16,9 |
| Telefon | Aktuell | 55,5 / 54,5 | 55 / 54 | 129 / 138,1 | 60 / 60 | 60 / 60 | 16,8 / 16,9 |

* **Ausgaben** zählen Chromiums `Display::FrameDisplayed` für die gesamte Seite. Auch die Basis erzeugt beim Sprung neue Bilder. Im zweiten Zeitfenster kommt die Basis zur Ruhe. Die wenigen verbleibenden Ausgaben ergeben keine Animationsrate.
* **Posen** zählen pro WebGL-Upload höchstens einmal eine Änderung der 3D-Transformationen im Figuren-Canvas. Verglichen werden die drei lokalen Achsen und die Position je Körperteil, mit Toleranz 0,0001. Die erste Pose und eine geänderte Zahl von Volumen zählen mit. Eine neue Pose kann im Browser übersprungen werden oder eine zu kleine Änderung für einen sichtbaren Pixelunterschied enthalten. Die Messung prüft keine physische Anzeige.
* **Zeitabstände** berücksichtigen nur aufeinanderfolgende Ereignisse innerhalb desselben Fensters. P95 ist das 95. Perzentil in Millisekunden. Erste Ausgabe und erste Pose sind separat in der JSON-Datei erfasst. Die Reihenfolge, geteilte Cloud-Rechenzeit und Shader-Caches können das Ergebnis stark beeinflussen. Zwei Durchgänge erlauben keine statistische Zusicherung.

Für die Wiederholung müssen die drei historischen Commits lokal vorliegen. Nach `npm ci` und Installation von Playwright-Chromium den statischen Server starten und in einem zweiten Terminal ausführen. Ein externer Chromium-Pfad kann über `CHROMIUM_BIN` gesetzt werden.

```sh
START=1 VARIANTS=base,draft,previous,current node scripts/measure-crew.mjs
START=1 VARIANTS=current,previous,draft,base node scripts/measure-crew.mjs
```

[Frühere Messungen nach der Aufwärmzeit](https://github.com/themohamedh/flussdiagramm-spiel/blob/eefba95145ca70c5f6189a78f676ac7a14cc8e0a/docs/berufsfiguren/README.md) beziehen sich auf `eefba95`. Das Skript ohne `START=1` behält dafür das ursprüngliche Verfahren bei.

### Sichtbarer Bewegungsnachweis

Der [stumme Film](Kartenlauf.mp4) stammt aus einem separaten Chromium-Screencast der laufenden Spielseite. Der Mitschnitt beginnt rund 2,1 s nach Sichtbarkeit des Canvas und zeigt den Bewegungszyklus nach der Startphase. Er enthält 329 Bilder in 11,934 Sekunden mit variablen Zeitabständen, ohne Zwischenbildberechnung oder Tonspur. Die Aufnahme selbst kostet Leistung.

Im 414 × 116 Pixel großen Figurenbereich der JPEG-Quellbilder änderten sich bei allen 328 aufeinanderfolgenden Bildpaaren mindestens 28 Pixel um mehr als 24 Stufen in mindestens einem RGB-Kanal. Diese Gegenprobe belegt Bildänderungen im Mitschnitt mit rund 27,6 Bildern/s. Kompression beeinflusst die Pixelwerte. Die Messung lässt keine Aussage über 60 sichtbare Einzelposen pro Sekunde zu.

## Gestaltung und Grenzen

Die Farbwelt und runden Formen orientieren sich an der Gruppe unten links in [streik-arbeitsrecht.jpg](../../streik-arbeitsrecht.jpg). Die vier eigenen Modelle stehen für Pflege, Industriemechanik mit Warnweste, Handwerk mit Schutzhelm und Mechatronik mit Schirmmütze. Alle Formen, Materialien, Gelenke und Bewegungen entstehen lokal aus JavaScript und GLSL. Es gibt keine zusätzlichen Bibliotheken, heruntergeladenen Modelle, Texturen, Dienste, Nutzerdaten oder Tonquellen.

* Ein WebGL-2-Canvas mit einem instanzierten Zeichenaufruf pro Bild sitzt in einem 68 bis 116 CSS-Pixel hohen Bereich innerhalb von `#cards`. Seine Unterkante endet vor den Wortlauten und Griffen. Aus den ersten vier Karten der ersten Reihe werden je nach Platz bis zu zwei freie Anker gewählt. Benutzte und zu schmale Karten bleiben frei. Die Dekoration hat keine Bedeutung für die Lösung.
* Körper, Kopf, Arme, Beine und Schuhe sind über lokale Gelenkkoordinaten verbunden. Die Kniewinkel ergeben sich aus den Zielpositionen der Füße. Eine orthografische Kamera, modellierte Lichtreflexe und weiche Kontaktschatten halten die Formen in Kartengröße erkennbar.
* Beim Ziehen pausiert die gesamte Gruppe. Der bestehende Ziehvorgang übernimmt weiterhin ausschließlich den Text. Der Renderer verwendet bei jedem Kartenaufbau denselben Canvas und speichert nur Maße und Rollen. Tabwechsel, fehlende Sichtbarkeit und Kontextverlust stoppen den Renderzyklus.
* Die Bewegungskurven werden anhand der verstrichenen Zeit bis etwa 60 Hz abgetastet. Nach 36 Bildabständen über durchschnittlich 29 ms sinkt bei hoher Pixeldichte zunächst die Auflösung. Bei mehr als 49 ms kann eine Figur übrig bleiben. Die Anpassung gilt bis zum Neuladen und setzt die Bewegung nicht zurück.
* Der Shader bestimmt Oberfläche, Normale und Tiefe der gedrehten 3D-Körper pro Pixel. Pro Volumen werden zwei Dreiecke für den begrenzten Berechnungsbereich benötigt, zuvor 480 oder 192 für ein Kugelnetz. Das Gelenkmodell und seine Bewegungsabläufe bleiben erhalten. Die Leinwand umfasst nur den belegten horizontalen Abschnitt. Der vollständig deckende Farbverlauf des Kartenbereichs benötigt keinen Weichzeichner hinter sich. Die sichtbaren Glaslinsen bleiben aktiv.
* Root-Cache v53 enthält die überarbeiteten Module. Die separate Ausgabe in `Flussdiagramm/` behält v23.

## Prüfung im Entwurf

- `npm test` bestand mit 45 Tests. `npm run build:app` enthielt alle drei Module bytegleich ohne Service-Worker-Registrierung. Sechs zusätzliche Tests über den Web-Einstieg in `dist/` bestanden mit WebGL. Sie prüfen Ablegen und Abbruch mit Maus oder emulierter Berührung sowie den Tastaturfokus bei reduzierter Bewegung. Die Tests liefen mit stummen Mocks, verlängertem Zeitlimit und dem Pfad zum Build.
- Die Playwright-Suite ohne WebGL lief mit einer temporären stummen Fixture, deaktiviertem Web Audio und dem vorhandenen Testplayer. 159 Tests bestanden, 11 profilabhängige Fälle wurden übersprungen. Dazu gehören die Prüfungen von Toni, Simulator, Tonwahl, Video, Offline-Upgrade und Eingaben.
- `npx playwright test -c playwright.glass.config.mjs` bestand mit sechs Tests für Desktop, iPad-Profil und iPhone-Profil in Chromium. Bei normaler Bewegung vergleicht der Test die Pixel unmittelbar nach WebGL-Zeichenaufrufen. Er kontrolliert außerdem Grenzen, Kartenwechsel, Abbruch, Prüfungsmodus, Drehung und schmale Ansicht auf Mobilprofilen, reduzierte Bewegung, Offscreen-Pause und Offline-Neuladen.

### Mobilansichten mit normaler Bewegung

Die Ausschnitte stammen aus Playwright-WebKit 27.2 unter Linux mit aktivem WebGL 2 und Liquid Glass. Chromium prüfte dieselben Größen. Beide Browser prüften die Begrenzung auf den Kartenbereich, Tastaturbedienung, Prüfungsmodus und reduzierte Bewegung. Nach dem Wechsel des Formats wurde erneut zum Kartentitel gescrollt.

Bei einem ersten WebKit-Lauf unter paralleler Testlast waren im Querformat 1194 × 834 zwei Aufnahmen mit 720 ms Wartezeit identisch. Die Ursache ist offen. Im Wiederholungslauf mit vier Aufnahmen pro Größe änderte sich der Figurenbereich bei allen 21 Bildpaaren der sechs mobilen Ansichten und der Desktopansicht. [Erstes Bild im Querformat](Quer-A.png) · [Viertes Bild](Quer-B.png). Das ist eine Stichprobe ohne Messung der WebKit-Bildrate.

| Ansicht | Hochformat | Querformat | Schmales Fenster |
| --- | --- | --- | --- |
| Telefon | [320 × 568](WebKit-320.webp) · [375 × 667](WebKit-375.webp) | [667 × 375](WebKit-667.webp) | |
| Tablet | [834 × 1194](WebKit-834.webp) | [1194 × 834](WebKit-1194.webp) | [504 × 834](WebKit-504.webp) |

Diese Emulation prüft Layout und Bewegung. Physische Apple-Geräte, iOS-Safari, echtes iPad-Split-View, native iOS-Hülle, Energieverbrauch und GPU-Dauerlast bleiben offen.
