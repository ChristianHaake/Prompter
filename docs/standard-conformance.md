# haak3 Standard Conformance

Standard:
https://git.2p4.org/Christian/Agent-Memory/src/branch/main/25_Development/standards/haak3-webapps

Standard version: `1.1.0-draft`

The link above points to the current private standard; the version recorded here
identifies this app's reviewed adoption.

Last reviewed: `2026-12-08` (shared app/content shell, contrast, touch targets,
mobile editing and runtime). Stage commit `4017a37` passed the full Linux CI,
including Firefox, and a fresh live Stage browser run. Manual release checks
remain open.

Production rollback target, rechecked before this release:
`ddf2a8a9-f784-4da1-b9ab-010f88410a82` at 100%. The release preserves
`prompter_project_v1`, `prompter_pitch_history_v1`, and `.prompter` schema `1.0`;
existing persisted projects and imported files are covered by regression tests.

## App-Specific Decisions

- The development dependency audit includes the full dependency tree. Workbox
  `7.4.1` still requires vulnerable Glob `^11.0.1`, so a scoped npm override pins
  its build-time file discovery to patched Glob `14.0.6`. This deliberately
  crosses the upstream major-version range; remove the override when Workbox
  requires a patched Glob version (`>=14.0.6`). Build output, precache entries,
  and the full browser suite must remain compatible when updating this override.
- Audit corrections on 2026-12-08 unify the app and static content shell using
  `index.html` as their shared markup source. Both render paths use the same
  style rules, full-name language menu, required footer links, accessible
  repository name, and coffee/profile targets. The no-JavaScript content path
  retains full-name language links as progressive enhancement fallback.
- Creator shell alignment (2026-12-10): Header, footer, language menu (flags
  with `lang` and `aria-label`), info menu (`Für Lehrkräfte`, `Hilfe`,
  `Beispiele`, `Über das Projekt`), and editor action bar (`Projekt` menu,
  `Vorschau`, `Präsentieren`, primary orange `Exportieren` button, no undo/redo
  buttons; existing reset undo banner preserved) match the Creator reference in
  the shared standard. Because Prompter uses Vanilla TypeScript without React,
  `src/creator/shell.ts` reproduces the Creator markup, `data-creator-*`
  attributes, and menu behavior (toggle, outside click, Escape with focus
  return, focusout) as pure string renderers and a delegated listener, reusing
  `src/creator/creator.css` unchanged. `scripts/build-seo-pages.mjs` transpiles
  `src/creator/shell.ts` at build time so static SEO pages share the exact same
  header and footer, and `public/content-shell.js` provides the info-menu
  behavior on static pages. This is a documented deviation from the React/TSX
  sync manifest.
- Central editor controls use 44px targets. Mobile editing retains at least
  280px text height and compact action rows. Dark-mode hover, input boundaries
  and content links use semantic contrast tokens, verified by browser tests.

- Prompter remains a Vanilla TypeScript app. The workflow is small enough that a
  framework would add more surface than value.
- User content is stored only in `localStorage` and user-exported `.prompter`
  files. IndexedDB is not needed because the app does not manage images or large
  project archives.
- Project imports use JSON schema version `1.0`; new optional display fields
  default safely so older valid project files still open.
- Pitch-history CSV export is a local browser download. No history data is sent
  to an app backend.
- The editor, preview, and presentation use the existing Vanilla TypeScript
  views. The mobile layout puts text entry before settings, while the desktop
  layout retains the two-column workspace.
- The existing logo and stored project theme identifiers remain unchanged.
  Shell colors use the standard's neutral and orange semantic roles.
- CSV column names and status values remain stable machine-readable identifiers
  in every language; only the app's export control and surrounding text are
  localized. Changing CSV columns would break existing consumers.
- All five interface languages are complete. The translation data lives in
  `src/i18n/translations.ts` without runtime dependencies, a unit test enforces
  completeness, and a missing key falls back to the German text instead of
  showing the raw key.
- Advanced editor settings are grouped in native `<details>`/`<summary>`
  elements. Only title and target duration stay expanded; the disclosure state
  is not persisted, so the project schema stays unchanged. The closed state is
  set explicitly on author level because browsers without `::details-content`
  support would otherwise let the author `display` rule override the
  user-agent hiding rule and keep the groups expanded.
- The contact page is an internal route with the assigned Creator forms,
  `apps@haak3.de` and the Creator profiles. The public school app directory is
  linked from the footer as informational navigation, separated from support
  and legal links. The directory was opened as a real target on 2026-12-07:
  it answers HTTP 200, lists the family apps including TalkCreator, and every
  listed app target is reachable. The earlier gap noted in the shared standard
  therefore no longer applies.
- Non-German terms, privacy and imprint pages carry a visible notice that the
  text was translated with AI assistance and link directly to the German
  original. The notice is part of the Markdown source, so it also appears in
  the static pages and in print.

## Exceptions and Release Gaps

```text
Rule: Full release accessibility review should include manual screen-reader checks.
Reason: Automated and keyboard-path tests can run locally, but manual screen-reader validation has not been recorded.
Scope: Primary editor, import errors, undo status, analytics, preview controls, presentation controls
Temporary or permanent: Temporary
Review date: Before public production release
```

```text
Rule: Terms, imprint, privacy notice, and their translations require operator review.
Reason: The AGB route contains a marked draft; imprint/privacy now use apps@haak3.de, but the operator must review their content and the privacy notice carries an older date.
Scope: All five language versions of AGB, imprint, and privacy; no production release before approval.
Temporary or permanent: Temporary
Review date: Before production release
```

The earlier browser-harness exception was removed on 2026-12-09 by updating
Playwright to `1.65.2` with Firefox 159 and WebKit 27.2. WebKit now navigates
offline using the active service worker. Firefox starts locally and uses native
reloads without the Firefox 151 driver-recovery workaround. Tests have no
automatic retries; CI rejects flaky results and keeps failure traces and browser
process diagnostics. Installed Safari/PWA and target-device checks remain manual.

```text
Rule: PWA installability and offline behavior should be checked on target devices.
Reason: PWA manifest and service worker are configured, but device install prompts and offline behavior still need manual browser validation.
Scope: PWA install and offline usage
Temporary or permanent: Temporary
Review date: Before public production release
```

```text
Rule: Translated interface texts should be checked by a native speaker.
Reason: The French, Spanish and Dutch interface translations are technically complete and enforced by a unit test, but no documented human review of the interface wording is recorded. The legal pages carry a visible AI-translation notice.
Scope: Interface texts in French, Spanish and Dutch
Temporary or permanent: Temporary
Review date: Before public production release
```


## Shell alignment — 2026-12-10

Header, footer, information-menu order, contact and support layouts now follow
SocialMediaCreator's rendered support-page reference. The header measures 92px
on desktop and 65px on mobile. Reading cards are 800px wide on desktop with
16px outer gutters at 320px. Contact headings use 32px/20px; the support page
preserves the operator-selected 32px title, large invitation, warm hero,
coffee action and separate non-financial feedback section. This visible title
size intentionally follows the requested live reference over the draft's
small-title example. App logos, existing routes and product-specific text remain.

Information routes are ordered Help, Examples where available, About,
Educator guidance where applicable, Contact, Support, followed by separated
legal routes and secondary tools. The compact footer groups haak3/local
processing, Support, More apps, then the existing public-repository link.

These are local implementation and browser-verification changes, not a
production deployment or a claim of full accessibility conformance.

## Nutzerabnahme vom 10. Dezember 2026

Christian Haake hat Geräte-, Screenreader-, Zoom- und PWA-Abnahme sowie das
Öffnen der Exportdateien als funktionierend bestätigt. Die Sprach- und
Rechtsfreigaben, der Datenschutzhinweis und die Analytics-Dashboard-Bestätigung
sind ausdrücklich erteilt. Dies ist eine Nutzerabnahme; Geräte- und
Browserversionen wurden nicht genannt und der Agent hat diese manuellen
Prüfungen nicht selbst ausgeführt. Die bisherigen Freigabevorbehalte sind
insoweit historisch, Issue #25 ist abgeschlossen.

Die sichtbaren Entwurfsvermerke sind durch den datierten Freigabestatus ersetzt;
KI-Herkunft und Links zum maßgeblichen deutschen Original bleiben erhalten.
Das Datum des Datenschutzhinweises ist in allen fünf Fassungen aktualisiert.
