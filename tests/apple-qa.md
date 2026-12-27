# iPhone und iPad prüfen

## Lokale Browserstrecken

Mit Node 22 und dem eingecheckten Lockfile im Projektverzeichnis ausführen.

```sh
npm ci
npx playwright install --with-deps chromium webkit
npm test
npm run test:e2e -- --workers=3
npx playwright test -c playwright.glass.config.mjs
LIBGL_ALWAYS_SOFTWARE=1 npm run test:webkit
```

Die eigene WebKit-Konfiguration startet den lokalen Server auf Port 4189. Sie verwendet einen Worker und keine automatischen Wiederholungen. Playwright 1.65.2 lieferte im Linux-Test WebKit 27.2 (Build 2388, WPE headless). Die Version steht auch im Testprotokoll. Das optionale WEBKIT_BIN dient einem bereits installierten passenden Browser. In CI installiert Playwright die zum Lockfile gehörende Version.

- **Chromium** prüft die DOM- und CSS-Alternative ohne WebGL im Desktop- und Mobilprofil. Die beiden kompakten Tastaturfälle setzen eine externe Tastatur voraus. Für Griffbewegung und Abbruch sendet Chromium über CDP Touchstart, Bewegung, Ende und Abbruch. Die eigene Grafikstrecke verwendet SwiftShader.
- **Linux-WebKit** prüft iPhone 13 und iPad Pro 11, gedrehte Viewports sowie 375, 504 und 694 CSS-Pixel breite Tabletfenster. Die Eingabeprüfung verlangt vertrauenswürdige Touch-Ereignisse beim Tippen. Playwright bietet in WebKit nur Touch-Taps. Ziehen, Auto-Scroll, Ablegen und Escape laufen dort mit einem Mauszeiger. Die Pixelauswertung liest den Glas-Canvas und veränderte WebGL-Pixel am Schild. Fehlendes WebGL ist ein Fehler. Beide Service-Worker-Bereiche werden offline neu geladen. Eine ungecachte Anfrage muss dabei fehlschlagen.
- **Offen** bleiben Safari auf echter Apple-Hardware, Betriebssystemgesten, Tastatur und VoiceOver am Gerät, Speicherverdrängung, tatsächliche Tonausgabe und die native App. Die WebKit-Tests ersetzen keine Geräteabnahme.

## Kurze Geräteabnahme vor einer Freigabe

Je Durchgang Gerät, OS-Build, Browser bzw. App-Build, Commit, Akkustand, Stromsparmodus, Fenstergröße und Ergebnis protokollieren. Einen autorisierten HTTPS-Teststand mit eigenem Testspeicher verwenden. Keine privaten Spielstände löschen. Auf iPhone und iPad jeweils Hoch- und Querformat prüfen.

| Schritt | Ablauf und Soll |
| --- | --- |
| Kalt und warm | Mit frischem Testspeicher öffnen. Sofort „Zu den Wortkarten“ antippen, erste Bewegung und Zeit bis zur ersten reagierenden Karte festhalten. Über „Zum Diagramm“ zurück, zweimal wiederholen und warm neu starten. Schilder bleiben in der Kartenfläche, Text und Griffe frei. |
| Finger und Abbruch | Eine Karte sofort antippen und ablegen. Eine zweite am Griff zum oberen Rand ziehen, außerhalb ablegen und erneut ziehen. Durch App-Wechsel abbrechen. Danach zum ersten Ziel ziehen und ablegen. Kein hängen gebliebenes Vorschaubild, keine Doppelbelegung, normales Scrollen neben dem Griff. |
| Fensterwechsel | Mit gewählter Karte drehen. Am iPad echtes Split View mit zweiter App schmal, halb und breit durchlaufen. Modusleiste, Glas und Ziele bleiben erreichbar, kein seitliches Überlaufen. |
| Bedienhilfen und Modi | Externe Tastatur mit Leertaste, Eingabe, Tab und Escape prüfen. Lerninfo öffnen und schließen, Fokus kontrollieren. VoiceOver liest nur Spielinhalte. Bewegung reduzieren und Figurenschalter testen. In der Prüfung keine Figuren, Vorabwertung oder Lösungshinweise. |
| Offline und Ton | Hauptspiel und Unterfassung online öffnen. Zum Home-Bildschirm hinzufügen, erneut öffnen, im Flugmodus kalt starten und eine Karte ablegen. Nach Update wiederholen. Auf dem Gerät mit freigegebenem lokalem Ton An/Aus, Lautstärke, Stummschaltung und Wiederaufnahme manuell prüfen. |
| Last und Speicher | Fünf Minuten zwischen Karten und Diagramm wechseln, mehrfach drehen, hinterlegen und fortsetzen. Hänger, verlorene Eingaben, Neuladen und Wärme dokumentieren. Wenn verfügbar, mit Safari Web Inspector Zeitverlauf und Speicher vor und nach zehn Wiederholungen vergleichen. |
| Signierte native App | Separat mit signiertem Testbuild auf beiden Geräten installieren. Safe Areas, Start ohne Netz, Ton, Unterbrechungen und Speicherwarnungen prüfen. Buildnummer und Instruments-Befund getrennt erfassen. |
