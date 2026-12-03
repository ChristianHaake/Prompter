# Hilfe

## Was macht Prompter?

Prompter ist ein lokaler Browser-Teleprompter. Du schreibst oder öffnest ein
Skript, stellst Zieldauer und Lesbarkeit ein und startest den Präsentationsmodus.

## Schnellstart

1. Text in das Textfeld einfügen.
2. Zieldauer direkt oder per Timer-Vorlage, Schriftgröße, Zeilenabstand,
   Schriftart, Farben, Spiegelmodus, Fokus-Linie und Countdown einstellen.
3. "Vorschau" prüfen oder "Präsentieren" starten.
4. Im Präsentationsmodus mit Leertaste pausieren oder fortsetzen.
5. Mit Pfeil hoch und Pfeil runter die Geschwindigkeit ändern.
6. Mit Pfeil rechts/links oder Bild auf/ab zwischen Überschriften und
   Abschnittsmarken springen.
7. Mit `R` zurücksetzen und mit Escape zum Editor zurückkehren. Abgeschlossene
   und abgebrochene Durchläufe erscheinen im Pitch-Verlauf.

## In 90 Sekunden ausprobieren

Öffne das [Photosynthese-Beispiel](/beispiele/) und lade das Projekt in der App.
Lies den Einstieg laut in der Vorschau, ersetze eine schwierige Formulierung
durch eigene Worte und starte einen Durchlauf mit der 90-Sekunden-Vorlage.
Vergleiche danach im lokalen Pitch-Verlauf Zielzeit und tatsächliche Dauer.

## Vorschau und Formatierung

Die Vorschau nutzt dieselbe Darstellung wie der Präsentationsmodus und lässt sich
abspielen, verzichtet aber auf den Countdown und schreibt keinen Pitch-Verlauf.
Änderungen an Schriftgröße, Zeilenabstand, Spiegelmodus und Fokus-Linie werden
dort sofort sichtbar.

Der Editor unterstützt Markdown im Skript. Überschriften, **fette** und
*kursive* Hervorhebungen werden in Vorschau und Präsentation gerendert.
Horizontale Linien (`---`) können als Abschnittsmarken dienen.

## Tastaturbedienung

- `Tab`: Bedienelemente im Editor und in der Präsentation erreichen.
- `Space`: Präsentation starten, pausieren oder fortsetzen.
- `Pfeil hoch` / `Pfeil runter`: Geschwindigkeit ändern.
- `Pfeil links` / `Pfeil rechts` oder `Bild auf` / `Bild ab`: zwischen
  Abschnitten wechseln.
- `R`: Präsentation zurücksetzen.
- `Escape`: Vorschau oder Präsentation schließen.

## Projekte speichern und öffnen

Der aktuelle Entwurf wird automatisch im Browser gespeichert. Diese Speicherung
ist nur eine Wiederherstellungshilfe für denselben Browser.

Für ein dauerhaftes Backup speicherst du eine `.prompter`-Datei über "Projekt
speichern". Eine solche Datei kannst du später mit "Projekt öffnen" wieder
laden. Beim Öffnen wird der aktuelle Entwurf ersetzt; die App fragt vorher nach.

Du kannst auch `.txt`- und `.md`-Dateien direkt als Skripttext importieren. Diese
Dateien werden nicht als vollständige Projekte behandelt.

Ungültige Dateien, zu große Dateien und nicht unterstützte Projektversionen
werden abgelehnt. Der aktuelle Entwurf bleibt dann erhalten.

## Daten löschen

"Neu" entfernt den gespeicherten Entwurf aus diesem Browser und stellt das
Beispielprojekt wieder her. Der Pitch-Verlauf hat eine eigene Schaltfläche zum
Löschen und kann als CSV exportiert werden. Nach "Neu" und "Leeren" erscheint
eine Rückgängig-Aktion, bis du weiterarbeitest oder den Tab schließt. Zusätzlich
kannst du die Website-Daten in den Browser-Einstellungen löschen.

## Unterstützte Geräte und Grenzen

Prompter ist für moderne Desktop- und Mobilbrowser gebaut. Die App nutzt
`localStorage`, den Fullscreen-API des Browsers, Web Audio für das Endsignal,
optional Wake Lock während der Präsentation und einen Service Worker für PWA-
Funktionalität.

Projektdateien sind JSON-Dateien mit der Endung `.prompter`. Die aktuelle
Importgrenze liegt bei 500 KB. Sehr lange Texte werden auf 100.000 Zeichen
begrenzt.
## Rückmeldung

- [Fehler melden](https://haak3.atlassian.net/jira/software/form/69a50efc-0474-445e-8f01-66eb6b747cc1)
- [Funktion vorschlagen](https://haak3.atlassian.net/jira/software/form/50d4fc51-bff4-4e21-b46e-8fd987b90d24)
- Alternativ per E-Mail an [apps@haak3.de](mailto:apps@haak3.de).

Bitte teile keine privaten Skriptinhalte.
