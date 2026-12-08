# Prompter

Prompter ist eine lokale, browserbasierte Teleprompter-App für kurze
Präsentationen, Pitches, Unterrichtsbeiträge und Workshop-Skripte.

[![CI](https://github.com/ChristianHaake/Prompter/actions/workflows/ci.yml/badge.svg)](https://github.com/ChristianHaake/Prompter/actions/workflows/ci.yml)
[![License: GPL v3](https://img.shields.io/badge/license-GPL--3.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen)](package.json)

Live: [https://prompter.haak3.de](https://prompter.haak3.de)

## Ziel

Prompter hilft dabei, Skripte zu schreiben, als Teleprompter zu prüfen und in
einer kontrollierten Präsentationsansicht abzuspielen. Die App benötigt kein
Login, kein Backend und keinen Upload der Skriptinhalte.

Der Kernworkflow:

1. Skript schreiben oder als `.txt` / `.md` importieren.
2. Zieldauer, Schriftgröße, Zeilenabstand, Farben, Fokus-Linie und Mirror-Modus
   einstellen.
3. Vorschau öffnen, Darstellung prüfen und Einstellungen live anpassen.
4. Präsentation starten und per Tastatur oder Buttons steuern.
5. Durchläufe lokal auswerten, Pitch-Verlauf als CSV exportieren und Projekt als
   `.prompter`-Datei sichern.

## Zielgruppe & Einsatzszenarien

Prompter richtet sich an Schülerinnen und Schüler, Lehrkräfte, Fortbildende und
alle, die kurze geskriptete Vorträge oder Aufnahmen vorbereiten. Typische
Einsatzszenarien: Referate und mündliche Prüfungen, Pitches und kurze
Präsentationen, Erklärvideos und Videostatements, Unterrichts- und
Workshop-Beiträge sowie Podcast- oder Nachrichtenformate mit vorbereitetem
Skript.

## Funktionen

### Release 1.0.1

- **Skript-Editor**: lokale Texteingabe mit Autosave, Titel, Wort- und
  Zeichenzählung, Lesezeit und Markdown-Ausgabe für Überschriften, Listen,
  Trennlinien sowie Fett- und Kursivformatierung.
- **Timer Studio**: 60-, 90- und 120-Sekunden-Vorlagen plus freie Zieldauer für
  Pitches, Unterrichtsbeiträge und kurze Präsentationen.
- **Live Preview**: typografisch identische Prompter-Vorschau ohne Countdown,
  Wake Lock, Fullscreen oder Pitch-History-Eintrag.
- **Teleprompter Runtime**: automatisches Scrollen, 3-Sekunden-Countdown,
  Live-Geschwindigkeit, Fortschrittsanzeige, Endsignal, Fullscreen,
  Abschnittsnavigation und optionaler Wake Lock.
- **Lesbarkeits-Setup**: Schriftgröße, Zeilenabstand, Schriftfamilie,
  Hell/Dunkel/High-Contrast-App-Theme, Prompter-Farben, Fokus-Linie mit
  Positionssteuerung und Mirror Mode für Teleprompter-Spiegel.
- **Lokale Projektdateien**: validierte `.prompter`-JSON-Dateien zum Öffnen und
  Speichern sowie direkter Skript-Import für `.txt` und `.md`.
- **Pitch History & Analytics**: lokaler Verlauf mit
  abgeschlossen/abgebrochen-Status, Zielzeit, Ist-Zeit, Wortzahl, CSV-Export,
  Durchschnittstempo, schnellstem/langsamstem Lauf, Zielzeit-Abweichung und
  Trend.
- **Recovery Flow**: Rückgängig-Funktion für destruktive Aktionen wie neues
  Projekt und Verlauf leeren.
- **Mehrsprachige App-Shell**: Deutsch, Englisch, Französisch, Spanisch und
  Niederländisch mit Hilfe, Beispielprojekt, Unterstützung, Kontakt, AGB-Entwurf,
  Datenschutz, Impressum und Informationen für Lehrkräfte. Alle fünf Sprachen
  sind vollständig übersetzt; ein automatischer Test verhindert Rückfälle.
- **Ausklappbare Einstellungsgruppen**: Darstellung, Fokus-Linie und Wiedergabe
  sind eingeklappt, Titel und Zieldauer bleiben direkt sichtbar.
- **Kontaktseite**: Fehler- und Feature-Formulare, `apps@haak3.de` und
  Creator-Profile in allen fünf Sprachen.
- **Weitere Apps**: sichtbarer, lokalisierter Footer-Link zur öffentlichen
  Übersicht der Schul-Apps.

## Beispielprojekt

Ein schulbezogenes Beispiel liegt unter `docs/examples/`:

- `photosynthese-90s.prompter`: importierbares 90-Sekunden-Projekt für ein
  Biologie-Referat zur Photosynthese.
- `photosynthese-90s-editor.png`: Editor mit importiertem Beispiel,
  Timer-Setup und Lesbarkeitseinstellungen.
- `photosynthese-90s-preview.png`: statische Prompter-Vorschau.
- `photosynthese-90s-presentation.png`: laufender Präsentationsmodus.

## Screenshots

Die Bilddateien für Blogposts und Social Media liegen in
`docs/screenshots/`:

- `prompter-blog-editor-desktop.png`: Editor, Einstellungen und Textbereich im
  Desktop-Layout.
- `prompter-blog-preview-desktop.png`: Prompter-Vorschau mit Fokus auf
  Typografie und Lesbarkeit.
- `prompter-blog-presentation-desktop.png`: laufende Präsentationsansicht mit
  Steuerleiste.
- `prompter-social-square.png`: quadratischer Social-Media-Ausschnitt.
- `prompter-social-mobile.png`: mobiles Hochformat für Stories/Reels/Posts.

## Release-Status

Die elf Befunde des Audits vom 2026-12-08 sind bearbeitet: neutrales Tempo, gemeinsame App-/Inhaltsshell, Kontraste,
Touch-Ziele, mobile Textfläche und robuste Zahleneingabe. Umfang und erneute
Prüfung stehen in [docs/audit-remediation-2026-12-08.md](docs/audit-remediation-2026-12-08.md).
Aktuelle CI- und Stage-Nachweise stehen in
[PR #44](https://github.com/ChristianHaake/Prompter/pull/44). Die Korrekturen
sind noch nicht auf Live veröffentlicht.

Das Redesign für `1.1.0` ist auf Stage verfügbar. Das automatisierte
Release-Gate ist `npm run verify`; manuelle Zielgeräte-, Screenreader-,
Rechtstext- und PWA-Prüfungen stehen in
[docs/manual-release-checks.md](docs/manual-release-checks.md). Eine
Produktionsfreigabe ist damit noch nicht verbunden.

Stand des Redesigns: Shell, Kontaktseite, Footer-Link „Weitere Apps“,
GitHub-Tooltip, ausklappbare Einstellungsgruppen und der KI-Hinweis in den
fremdsprachigen Rechtstexten sind umgesetzt. Die Oberfläche ist in allen fünf
Sprachen vollständig übersetzt und durch einen automatischen Vollständigkeitstest
abgesichert. Offen bleiben die Betreiberprüfung der Rechtstexte, die manuelle
Screenreader- und Geräteabnahme sowie die Bestätigung der Web-Analytics-Messung
im Cloudflare-Dashboard.

## Tastatursteuerung

- `Space`: Start, Pause, Fortsetzen.
- `Escape`: Vorschau oder Präsentation schließen.
- `ArrowUp` / `ArrowDown`: Geschwindigkeit erhöhen oder verringern.
- `ArrowLeft` / `ArrowRight`: vorheriger oder nächster Abschnitt.
- `PageUp` / `PageDown`: vorheriger oder nächster Abschnitt.
- `R`: Präsentation zurücksetzen.

## Datenschutz und Speicherung

Skript- und Projektdaten bleiben im Browser. Es gibt keine App-Accounts, keine
App-Datenbank und keinen Upload der eingegebenen Inhalte an den Betreiber.

Lokale Speicherorte:

- `prompter_project_v1`: aktuelles Projekt im `localStorage`.
- `prompter_pitch_history_v1`: lokale Pitch-History im `localStorage`.
- `prompter_language`: gewählte Sprache.

Eine gespeicherte Sprachwahl hat Vorrang. Ohne gespeicherte Wahl verwendet die
App eine unterstützte Browsersprache, sonst Deutsch. Skriptinhalt und
Projekteinstellungen bleiben beim Sprachwechsel erhalten.

Projektdateien sind lokale JSON-Dateien mit der Endung `.prompter` und
Schema-Version `1.0`. Importierte Projekte werden vor dem Ersetzen des aktuellen
Entwurfs validiert. Fehlerhafte, zu große oder zukünftige Projektdateien werden
abgelehnt, ohne den aktuellen Entwurf zu ändern.

Die Website wird über Cloudflare ausgeliefert. Der Produktions-Build erzeugt
statische Dateien in `dist`, die per Wrangler-Static-Assets-Konfiguration
bereitgestellt werden. Cloudflare verarbeitet technische Verbindungsdaten.
Cloudflare Web Analytics ist in der Datenschutzerklärung dokumentiert;
Skriptinhalte werden dabei nicht als App-Daten übertragen.

## Sicherheit

- Markdown wird mit `marked` gerendert und anschließend mit `DOMPurify`
  bereinigt.
- Projektimporte haben Größen-, Versions-, Schema- und Feldvalidierung.
- Exportdateinamen werden bereinigt.
- Produktions-Header liegen in `public/_headers` und werden in Playwright gegen
  eine Produktions-Preview geprüft.
- Produktions- und Entwicklungsabhängigkeiten werden mit `npm audit` geprüft.
- CSV-Export schützt Tabellenprogramme vor Formel-Injektionen.

## Entwicklung

Voraussetzungen:

- Node.js `>=20.0.0`
- npm kompatibel mit `package-lock.json`

```bash
npm ci
npm run dev
```

Nützliche Befehle:

```bash
npm run clean
npm run lint
npm run typecheck
npm run test
npm run audit
npm run build
npm run test:e2e
npm run verify
```

`npm run verify` ist das Release-Gate. Es führt Linting, Typecheck, Unit-Tests,
vollständigen Dependency-Audit, Build und Playwright-Tests gegen eine
Produktions-Preview aus.
Browser-Tests verwenden Playwright ab `1.65.2`, laufen ohne automatische
Wiederholungen und behalten bei Fehlern einen Trace. Der Offline-Test prüft
in allen vier Browserprojekten den tatsächlich abgeschalteten Netzwerkzugang,
die Service-Worker-Navigation und den erhaltenen Entwurf.
Für den Browser-Test gegen die deployte Stage-Version kann lokal
`STAGE_BASE_URL=https://stage.prompter.haak3.de npx playwright test --project=chromium --project=mobile-chromium --project=webkit`
verwendet werden. Dabei startet Playwright keinen lokalen Preview-Server.
Auf Linux läuft der Befehl ohne Projektfilter auch mit Firefox. Der manuelle
CI-Workflow bietet dafür die Option `stage_smoke`: aktiviert prüft das vollständige
Gate die deployte Stage-Seite in allen vier Browserprojekten; deaktiviert prüft
es die lokale Produktions-Preview. Zum Starten vom PR-Branch:

```bash
gh workflow run ci.yml --repo ChristianHaake/Prompter --ref codex/prompter-audit-fixes -f stage_smoke=true
```

## Projektstruktur

- `src/EditorView.ts`: Editor, Einstellungen, Import/Export, Verlauf, Analytics.
- `src/i18n.ts`: Sprachauswahl und Übersetzungszugriff.
- `src/i18n/translations.ts`: Übersetzungsdaten für Deutsch, Englisch,
  Französisch, Spanisch und Niederländisch.
- `src/PresentationView.ts`: Vorschau und Präsentationsruntime.
- `src/store.ts`: Projektzustand, Validierung, Persistenz, Undo, Pitch-History.
- `src/analytics.ts`: Analytics und CSV-Export.
- `content/`: gebündelte Markdown-Seiten, darunter Hilfe, Beispiele, Über,
  Unterstützung, Kontakt, AGB, Datenschutz und Impressum je Sprache.
- `scripts/build-seo-pages.mjs`: erzeugt beim Build eigenständige HTML-Seiten,
  `robots.txt`, `sitemap.xml` und eine 404-Seite aus den Inhalten.
- `public/_headers`: Produktions-Header für Cloudflare-Auslieferung.
- `tests/`: Vitest-Unit-Tests und Playwright-Smoke-Tests.
- `docs/`: Architektur, Review-Checklist, Beispielprojekt, Screenshots und
  manuelle Release-Checks.

Weitere Details stehen in [docs/architecture.md](docs/architecture.md).

## Suchmaschinen

Die App bleibt unter `/` erreichbar. Öffentlich nutzbare Anleitungen und
Beispiele liegen zusätzlich als vollständige HTML-Seiten unter eigenen Pfaden,
etwa `/hilfe/`, `/beispiele/` und `/en/hilfe/`. Bestehende `/#/…`-Links bleiben
für alte Verweise funktionsfähig. Unbekannte Pfade liefern auf Cloudflare HTTP
404. Die Stage-Domain erhält `X-Robots-Tag: noindex`; die Sitemap enthält nur
kanonische Live-Adressen. Einzelheiten und die Mess-Checkliste stehen in
[docs/seo.md](docs/seo.md).

## Lizenz

GNU General Public License v3.0 only. Siehe [LICENSE](LICENSE).
