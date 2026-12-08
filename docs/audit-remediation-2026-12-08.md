# Auditkorrekturen — 2026-12-08

Grundlage: [ursprünglicher Audit](audit-2026-12-08.md), elf Befunde.
Dieser Bericht dokumentiert Umsetzung und lokale Verifikation. Aktuelle
Vier-Engine-CI, Stage-Version, Rollback-Ziel und Stage-Nachtest werden in
[PR #44](https://github.com/ChristianHaake/Prompter/pull/44) protokolliert.
Eine Veröffentlichung auf Live und eine Produktionsfreigabe sind nicht enthalten.

## Umsetzung

| Befund | Korrektur | Nachweis |
| --- | --- | --- |
| 1 Laufzeit | Neutraltempo 1×; unveränderte alte Beispiele 2×/5× werden korrigiert, eigene und importierte Geschwindigkeiten bleiben erhalten. Beispielprojekt ebenfalls 1×. | Clock-gesteuerte Browserprüfungen für 60/90/120 Sekunden, Halbzeit und History; zusätzlicher Test ohne Scrollstrecke; Store-Migrationstests |
| 2 Abschnitte | Index folgt Scrollstand; Reset und Neustart setzen ihn zurück. Sprünge bei gleichen begrenzten Zielpositionen bleiben bedienbar. | Navigation zum letzten Abschnitt, Reset, automatisches Scrollen und erneuter Rücksprung |
| 3 Wake Lock | Nur für laufende Präsentationen; Pause gibt aktive und verspätet eintreffende Locks frei. | Gemockte Browser-API, Vorschau/Präsentation/Pause und ausstehender Request |
| 4 Shell | Statische Seiten beziehen Header und Footer aus `index.html`, lokalisiert über die bestehende Übersetzungsdatei. Gleiche CSS-Regeln, vollständige Footer-Links, Menü mit vollen Sprachnamen. | Direkte Pfade mit/ohne JavaScript in fünf Sprachen; Theme, Entwurf, Sprachwechsel, gesperrter Speicher und Browser-Zurück |
| 5 Dark Hover | Themegerechte Surface-Tokens; Text bleibt lesbar. | Browserberechneter Textkontrast mindestens 4,5:1 auf allen fünf Editoraktionen in drei Themes |
| 6 Kontrast | Formularkanten verwenden `--control-border`, Links `--link`; High Contrast erhält schwarze Kanten. | Browserberechnete Eingabekanten mindestens 3:1; dunkle Inhaltslinks mindestens 4,5:1 |
| 7 Ziele | Zentrale Buttons und Felder mindestens 44px, einschließlich Range-Control, Undo und Presets. | Gemessene Bounding Boxes im Browser; explizite Höhen für native WebKit-Auswahlfelder und Range-Control |
| 8 Support/Kontakt | Coffee-CTA mit dekorativem SVG, gut lesbarem Orange-Paar und 44px-Ziel; Profile/Formulare mit lokalen Icons und großen Zielen auf beiden Renderpfaden. | Statische und Hash-Seiten in allen fünf Sprachen bei 320px, sichere externe Linkattribute |
| 9 Mobil | Kleineres Intro/Header, Textfeld mindestens 280px, Aktionen in zwei kompakten Reihen. | 320/390px in allen fünf Sprachen ohne Overflow. Bei 390×844: Textfeld rund 338px statt 104px; Aktionen 118px statt 286px. Screenshot visuell geprüft. |
| 10 Zahlen | Rohwerte bleiben während des Tippens erhalten. Übernahme bei Change, Verlassen der Ansicht und Pagehide. Kein verzögerter Fokuswechsel mehr in der Vorschau. | Einzelne Tastendrücke, Dezimalwerte, leere Werte, Reload bei Fokus und Escape ohne Tab |
| 11 Namen | Appbezogener GitHub-Name und lokalisierter Fortschrittsname. | Shell- und Runtime-Tests, Übersetzungsvollständigkeit |

Zusätzlich im Nachtest behoben: Ein noch ausstehender Text-Autosave konnte nach
einem erfolgreichen Projektimport den importierten Text überschreiben. Ein
erfolgreicher Import verwirft nun den alten Textpuffer. Ansichtswechsel markieren
ihren Zielmodus vor dem Unmount, damit das Speichern letzter Eingaben keinen
zweiten, verschachtelten Ansichtswechsel auslöst.

## Review-Checkliste

- [x] Kernworkflow, Laufzeit, lokaler Zustand und Projektimporte geprüft.
- [x] Gemeinsame Shell auf direkten Inhaltspfaden und alten Hash-Pfaden.
- [x] Semantische Farbwerte, Hover-Kontraste, Touch-Ziele und mobile Arbeitsfläche.
- [x] Zahleneingabe per Tastatur, Fehler-/Undo-Pfade und Zustandswechsel.
- [x] Übersetzungen vollständig; App-/Dateischema und Storage-Keys unverändert.
- [x] README, Architektur und Standard-Konformitätsdokument aktualisiert.
- [ ] Reale Telefone/Tablets mit Bildschirmtastatur und installierter PWA.
- [ ] Manuelle Screenreader- und echte 200%-Browserzoom-Abnahme.
- [ ] Betreiberfreigabe der Rechtstexte und muttersprachliche Prüfung.

## Verifikation

Abschließende Prüfung am 2026-12-08 gegen die lokale Produktions-Preview:

| Prüfung | Ergebnis |
| --- | --- |
| `npm run lint` | Bestanden |
| `npm run typecheck` | Bestanden, auch als Teil des Builds |
| `npm run test` | 24/24 bestanden |
| `npm run audit` | 0 bekannte Schwachstellen der Produktionsabhängigkeiten |
| `npm run build` | Bestanden, einschließlich statischer Seiten und PWA |
| Gesamte Suite in Chromium, Mobile Chromium und WebKit | 207 Prüfungen: 206 bestanden, 1 bekannter WebKit-Offline-Skip; 2,3 Minuten |
| Read-only Review / gezielte Nachtests | Randfälle bei Reload, Escape und Browser-Zurück korrigiert und abgesichert |
| `git diff --check` | Bestanden |

Browserbefehl (Preview zuvor mit `npm run preview -- --host 127.0.0.1` starten):

```sh
STAGE_BASE_URL=http://127.0.0.1:5180 node node_modules/@playwright/test/cli.js test --project=chromium --project=mobile-chromium --project=webkit --workers=3 --reporter=line
```

Für Browserstart, lokalen Server und Registry-Zugriff war die genehmigte
Ausführung außerhalb der Sandbox erforderlich. Neue Abhängigkeiten wurden nicht
eingeführt. Das vollständige Vier-Engine-Release-Gate ist wegen des folgenden
Firefox-Limits noch nicht positiv abgeschlossen.

Firefox startete auch mit installierter passender Browserrevision auf diesem
macOS-Rechner keinen auswertbaren Testlauf. Der begrenzte Nachtest lief nach
90 Sekunden in das Suite-Zeitlimit; zwei Prüfungen wurden nicht ausgeführt.
Das ist kein positiver oder negativer Funktionsnachweis für Firefox. Vor der
Freigabe bleibt ein vollständiger Lauf in Linux-CI erforderlich.

Die bekannte WebKit-Offlinenavigation wird weiterhin übersprungen; reale
Safari-PWA-Installation und Offline-Neustart bleiben manuelle Release-Prüfungen.


## Ergänzungen für Linux-CI und Stage

Der Workflow hat einen optionalen booleschen `stage_smoke`-Schalter. Er setzt
ausschließlich die feste Stage-URL; normale PR-Läufe prüfen weiter die lokale
Produktions-Preview. Leere und nur aus Leerzeichen bestehende URL-Werte werden
in der Playwright-Konfiguration wie ein nicht gesetzter Wert behandelt.

Der erste Linux-Lauf führte auch Firefox aus: 274 Prüfungen bestanden, ein
bekannter Offline-Skip, ein Fehler im Größenvergleich des neuen Tests. Firefox
lieferte für eine tatsächliche 44px-Fläche `43.999996185302734`. Die Messwerte
werden nun vor dem Vergleich auf zwei Dezimalstellen gerundet. Die geforderte
Bedienfläche bleibt 44px; der vollständige CI-Lauf wird mit der korrigierten
Messung erneut ausgeführt. Das aktuelle Gesamtergebnis steht im verlinkten PR.

Die Linux-Stage-Installation hing auf Ubuntu 26 an einem regionalen
Ubuntu-Paketspiegel, bevor Anwendungstests beginnen konnten. Der CI-Runner ist
deshalb auf Ubuntu 24.04 festgelegt; die Browser-Installation hat ein Limit von
zehn Minuten. Systemabhängigkeiten und alle vier Browserprojekte bleiben Teil
des vollständigen Gates. Diese Infrastrukturänderung verändert keine
deployten App-Dateien. Die Ergebnisse der erneuten PR- und Stage-Läufe stehen
ebenfalls im PR.


Der erste ausgeführte Linux-Stage-Lauf zeigte zusätzlich Unterschiede des
Testclients: separate Node-HTTP-Abfragen wurden vom Hoster mit HTTP 403
beantwortet, während Browsernavigationen funktionierten. Ressourcenprüfungen
verwenden deshalb nun die Browser-Navigation beziehungsweise Browser-Fetch und
verlangen weiter HTTP 200 und alle bisherigen Inhalte. Die CSP-Prüfung erkennt
auch die beobachtete Firefox-Meldung für blockierte Inline-Skripte; unbekannte
Skripte und zusätzliche CSP-Verletzungen bleiben Fehler.

Firefox-Traces zeigten bei Reload vollständig geladene App-Ressourcen und
korrekt wiederhergestellte Editoren, während Playwright weiter auf `load`
wartete. Reload-Prüfungen warten nun auf den Navigations-Commit und prüfen dann
die tatsächliche Editor-Bereitschaft sowie dieselben gespeicherten Werte und
Sprachen. Es werden keine Sicherheitsregeln gelockert und keine zusätzlichen
Tests übersprungen.

Weitere Firefox-Traces passten zum bekannten Playwright-Problem
[#42183](https://github.com/microsoft/playwright/issues/42183): Ein fertiges
Dokument kann nach Reload für Locator-Abfragen blockiert bleiben. Der gemeinsame
Reload-Testhelfer prüft deshalb bei Firefox zunächst den echten Dokumentwechsel,
`readyState=complete`, den Editor und sämtliche Feldwerte per direkter
Browserabfrage. Erst danach löst eine Navigation zur selben URL den blockierten
Treiberzustand. Die normalen Feld-, Sprach- und Sicherheitsprüfungen folgen
unverändert; unerwartete Navigationsfehler werden weiterhin weitergegeben.
