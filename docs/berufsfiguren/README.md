# Berufsfiguren an den Wortkarten

Im Lernmodus über „Zu den Wortkarten“ zum Stapel springen. „Figuren bewegen“ schaltet die Dekoration für diese Seite aus und wieder ein. Im Prüfungsmodus, bei reduzierter Bewegung, im erzwungenen Farbmodus und ohne WebGL 2 bleibt die ursprüngliche Kartenansicht erhalten. Für die lokale Vorschau im Repository `node scripts/serve-static.mjs` starten und [den Einstieg](http://127.0.0.1:4173/) öffnen.

[12 Sekunden Bewegung ohne Ton](Kartenlauf.mp4) · [Telefonansicht](Mobil.webp)

| Gleiche Kartenfolge auf dem Desktop | |
| --- | --- |
| [Vorher](Vorher.webp) | [Entwurf](Nachher.webp) |
| ![Wortkarten ohne Dekoration](Vorher.webp) | ![Vier Berufe auf der oberen Kartenkante](Nachher.webp) |

Der Film kombiniert eine Aufnahme des Kartenbereichs mit 288 einzeln gerenderten Bildern des tatsächlichen WebGL-Moduls bei fest vorgegebenen Zeitpunkten. Die 24 Bilder pro Sekunde im Video geben die Abspielgeschwindigkeit an. Fotos und Film liegen nur in der Dokumentation und werden vom Spiel nicht geladen.

## Gestaltung und Grenzen

Die Farbwelt und runden Formen orientieren sich an der Gruppe unten links in [streik-arbeitsrecht.jpg](../../streik-arbeitsrecht.jpg). Die vier eigenen Modelle stehen für Pflege, Industriemechanik mit Warnweste, Handwerk mit Schutzhelm und Mechatronik mit Schirmmütze. Alle Formen, Materialien, Gelenke und Bewegungen entstehen lokal aus JavaScript und GLSL. Es gibt keine zusätzlichen Bibliotheken, heruntergeladenen Modelle, Texturen, Dienste, Nutzerdaten oder Tonquellen.

* Ein WebGL-2-Canvas mit einem instanzierten Zeichenaufruf pro Bild sitzt in einem 68 bis 116 CSS-Pixel hohen Bereich innerhalb von `#cards`. Seine Unterkante endet vor den Wortlauten und Griffen. Die erste Reihe bietet je nach Platz bis zu vier Anker. Benutzte und zu schmale Karten bleiben frei. Die Dekoration hat keine Bedeutung für die Lösung.
* Körper, Kopf, Arme, Beine und Schuhe sind über lokale Gelenkkoordinaten verbunden. Die Kniewinkel ergeben sich aus den Zielpositionen der Füße. Eine orthografische Kamera, modellierte Lichtreflexe und weiche Kontaktschatten halten die Formen in Kartengröße erkennbar.
* Beim Ziehen pausiert die gesamte Gruppe. Der bestehende Ziehvorgang übernimmt weiterhin ausschließlich den Text. Der Renderer verwendet bei jedem Kartenaufbau denselben Canvas und speichert nur Maße und Rollen. Tabwechsel, fehlende Sichtbarkeit und Kontextverlust stoppen den Renderzyklus.
* Die Animation zielt auf etwa 30 Bilder/s, bei geringer gemeldeter Hardwarekapazität auf höchstens etwa 20 und eine Figur. Übersteigt der mittlere Bildabstand über 14 Messungen 55 ms, reduziert das Modul zunächst die Geometrie, danach bei Bedarf die Figurenzahl. Die Reduktion gilt bis zum Neuladen.
* Nur der Root-Service-Worker (v51) und der native Asset-Build erhalten die drei Module. Die separate Ausgabe in `Flussdiagramm/` behält ihren eigenen Cache und v23.

## Prüfung im Entwurf

- `npm test` bestand mit 45 Tests. `npm run build:app` enthielt alle drei Module bytegleich ohne Service-Worker-Registrierung. Der Web-Einstieg in `dist/` wurde mit Tastaturbedienung getestet.
- Die Playwright-Suite ohne WebGL lief mit einer temporären stummen Fixture, deaktiviertem Web Audio und dem vorhandenen Testplayer. 159 Tests bestanden, 11 profilabhängige Fälle wurden übersprungen. Dazu gehören die Prüfungen von Toni, Simulator, Tonwahl, Video, Offline-Upgrade und Eingaben.
- `npx playwright test -c playwright.glass.config.mjs` prüft Desktop, iPad-Profil und iPhone-Profil in Chromium. Bei normaler Bewegung vergleicht der Test die Pixel unmittelbar nach WebGL-Zeichenaufrufen. Er kontrolliert außerdem Grenzen, Kartenwechsel, Abbruch, Prüfungsmodus, Drehung und schmale Ansicht auf Mobilprofilen, reduzierte Bewegung, Offscreen-Pause und Offline-Neuladen.
- Zusätzliche lokale Prüfung mit aktivem Glas und stummen Mocks über den Spieleinstieg. Maus und emulierte Touch-Eingabe konnten ablegen und abbrechen. Nach je 30 Neustarts blieb genau derselbe Canvas erhalten. Ein simuliertes `visibilitychange` stoppte die Zeichenaufrufe und ließ sie danach wieder anlaufen.
- Stichprobe über ca. sieben Sekunden mit Chromium 158, ANGLE/SwiftShader und aktivem Glas. Bei 390 × 844 (DPR 3, intern auf 2 begrenzt) wurden durchschnittlich 27,9 Zeichenaufrufe/s, bei 1280 × 800 (DPR 1) 15,8 gemessen. Am Ende liefen in beiden Fällen zwei Figuren mit vereinfachter Geometrie. Die Messwerte stammen aus der Cloud und hängen von deren Auslastung ab. Auf dem Software-Desktop bleibt die Bewegung teilweise ruckelig.
- Physische Apple-Geräte, echtes iPad-Split-View, Safari/WebKit, native iOS-Hülle, Energieverbrauch und GPU-Dauerlast sind offen. Die Tests haben weder Medien abgespielt noch externe Videodaten geladen.
