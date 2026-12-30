# Release Review

## Firefox-Live-Korrekturen — 2026-12-09

- [x] Gewählte Inhaltssprache wird vor der Navigation gespeichert; verzögerte
  Frame-Callbacks überschreiben sie nicht. BFCache-Rückkehr bleibt URL-getreu.
- [x] Regressionstest ohne Service-Worker-Cache und mit blockiertem Zielmodul:
  alter Code scheitert, Korrektur erhält Sprache und Entwurf.
- [x] GitHub-Touchziel-Prüfung rundet wie die bestehenden Target-Prüfungen auf
  zwei Dezimalstellen; das CSS-Mindestmaß bleibt 44 Pixel.
- [x] 20 gezielte Prüfungen über alle vier Browserprojekte sowie Lint,
  Typecheck, 24 Unit-Tests, Build und vollständiger Audit (0 Befunde) bestanden.
- Vollständige CI- und Produktionsnachweise werden im zugehörigen PR erfasst.

## Browser-Teststabilität — 2026-12-09

- [x] Playwright auf `1.65.2` mit Firefox 159 und WebKit 27.2 aktualisiert.
- [x] WebKit-Offline-Skip entfernt; der Test wartet auf Service-Worker-Kontrolle,
  navigiert bei abgeschaltetem Netzwerk und prüft Entwurf und Netzwerkfehler.
- [x] Firefox verwendet native Reloads; alter Driver-Recovery-Code und manuelle
  Wiederholung der Vorschau-Schrifteingabe sind entfernt.
- [x] Automatische Test-Retries deaktiviert; CI lehnt Flaky-Ergebnisse ab und
  behält Fehler-Traces sowie Browser-Prozessdiagnosen.
- [x] 20 gezielte Prüfungen in allen vier Browserprojekten bestanden.
- Vollständiger Linux-CI-Nachweis wird im zugehörigen PR dokumentiert.
- Geräte-, Screenreader- und installierte PWA-Prüfungen bleiben manuell.

## Auditkorrekturen — 2026-12-08 (lokaler Arbeitsstand)

- [x] Alle elf [Auditbefunde](audit-2026-12-08.md) umgesetzt; Details und
  verbleibende Freigaben in [Auditkorrekturen](audit-remediation-2026-12-08.md).
- [x] Zielzeiten, Abschnittsreset, Wake-Lock-Lebenszyklus und Import-Autosave
  durch gezielte Regressionstests abgesichert.
- [x] Gemeinsame Shell auf direkten Inhaltspfaden mit und ohne JavaScript,
  vollständigem Footer und Sprachwahl in fünf Sprachen geprüft.
- [x] Dark-Mode-Hover, Feldkanten, 44px-Ziele und mobile Arbeitsfläche bei
  320/390px in den Browsern geprüft; Zahlen per einzelnen Tastendrücken,
  fokussiertem Reload und sofortigem Escape geprüft.
- [x] Lint, Typecheck, Build, Dependency-Audit (0 Schwachstellen), 24 Unit-Tests
  und 206 Browserprüfungen in Chromium/Mobile Chromium/WebKit bestanden.
- [ ] Bekannter WebKit-Offline-Skip; installierte Safari-PWA manuell prüfen.
- [ ] Firefox: lokaler Nachtest ohne auswertbaren Lauf nach 90 Sekunden beendet;
  aktuelle Korrekturen noch in Linux-CI prüfen.
- [ ] Echte Geräte, Screenreader, 200%-Browserzoom und Betreiberfreigaben bleiben
  gemäß manueller Checkliste offen. Dieser Arbeitsstand ist nicht deployt.

## SEO implementation — 2026-12-03

- [x] Static HTML content pages have crawlable text, localized metadata,
  self-canonicals, reciprocal `hreflang`, and canonical Live sitemap entries.
- [x] Existing hash routes and app editor remain covered by browser tests.
- [x] Unknown Cloudflare paths return HTTP 404 in local Wrangler verification.
- [x] Stage-specific `X-Robots-Tag: noindex` rule is parsed by local Wrangler.
- [x] AGB draft and legal pages remain available but are excluded from indexing.
- [x] Stage `X-Robots-Tag: noindex` is present on the deployed root and content
  pages. `/hilfe` redirects to `/hilfe/`, sitemap is XML, and unknown paths are
  HTTP 404. Worker version `462c8a50-0bbf-4fd3-8d5b-57bdada90be2` passed
  113 Chromium/mobile Chromium/WebKit browser tests with one known WebKit
  offline skip. Previous version `17ce622f-5254-4372-9c4c-a8b476c98cf0`
  is the Stage rollback target.
- [x] Search Console baseline exported as CSV outside this repository on
  2026-12-03. See `docs/seo.md` for the observed figures.
- [x] Mobile Lighthouse identified a footer shift (CLS 0.358). Reserving
  viewport height for the app reduced local laboratory CLS to 0.001, with
  LCP at 2.1 s. Search Console still has insufficient field data.
- [x] Updated Stage Worker version `6b6f9215-d290-432a-96fe-57e85cdb52f1`
  passed 113 Chromium/mobile Chromium/WebKit browser tests with one known
  WebKit offline skip on 2026-12-04. Mobile Lighthouse on the Stage home page
  scored 98 for performance, with LCP 2.0 s and CLS 0. The prior version
  `462c8a50-0bbf-4fd3-8d5b-57bdada90be2` is the current Stage rollback
  target.
- [ ] Submit the sitemap after production release and inspect indexing and
  mobile Core Web Vitals.
- [ ] Operator review of legal text and translations and the manual release
  checks below remain necessary before production publication.


## Redesign 1.1.0 — 2026-11-26

- [x] Core editor, local project format, import failure recovery, history, CSV,
  presentation, and offline Chromium shell remain covered by browser tests.
- [x] Five language dictionaries have matching typed keys. Browser tests exercise
  localized core actions, save/error states, project/CSV exports, and every
  content route in each language while preserving an edited draft.
- [x] Support links internally; external provider links open safely. The footer
  exposes help, examples, about, AGB, imprint, privacy, and haak3 attribution.
- [x] Mobile text entry precedes settings in document order. Shell links wrap
  instead of forcing horizontal scrolling; central shell controls have 44px
  targets.
- [x] `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`,
  `npm run audit`, Chromium Playwright (desktop/mobile), and WebKit Playwright
  (online tests) passed locally.
- [x] Firefox browser tests passed in Linux CI. Local macOS Firefox still fails
  in its `plugin-container` before the first page loads.
- [ ] Manual screen-reader, 200% zoom, contrast, reduced-motion, real phone and
  tablet, PWA install/offline, and export-artifact checks are recorded on Stage.
- [x] The operator approved `apps@haak3.de` as contact address for imprint and
  privacy notices.
- [ ] AGB, privacy, imprint, and translations are reviewed by the operator;
  the privacy notice date is updated.
- [x] Stage route and full browser smoke test are recorded. Worker version
  `17ce622f-5254-4372-9c4c-a8b476c98cf0` served all five language workflows;
  104 Chromium, mobile Chromium, and WebKit tests passed against the live Stage
  domain, with one known WebKit offline skip.
- [x] PR review and Linux CI passed. The current PR head passed 139 browser tests
  with one known WebKit offline skip in
  [run 45906186726](https://github.com/ChristianHaake/Prompter/actions/runs/45906186726).
- [x] Previous Stage Worker version
  `04d26a77-873b-4977-9016-ab008297e657` is recorded as the Stage rollback
  target.
- [x] Cloudflare deployment `4e2b92c7-bbb6-497e-82eb-e82f63b0eb75` served
  Live Worker version `ddf2a8a9-f784-4da1-b9ab-010f88410a82` at 100% when
  checked on 2026-12-04. This is the current production rollback reference.
- [ ] Recheck the active Live deployment immediately before production release
  and record its version as the final rollback target.

Stage deployment completed on 2026-11-26; device results and operator approval
remain to be recorded. GitHub Actions was enabled for the repository on
2026-11-26, restricted to GitHub-owned actions. The first Linux run exposed a
Firefox manifest-download test issue and a WebKit timing assumption; both test
cases were corrected and the next CI run passed.

Cloudflare inserts a challenge precursor inline script into the Stage HTML.
The enforced CSP blocks that script; the app's scripts remain external. The
live-domain test checks that this is the only inline script, that its execution
is blocked, and that no other enforced CSP violation occurs. Cloudflare
report-only messages are not treated as blocked app behavior. A real Cloudflare
challenge flow has not been validated; if one is enabled for visitors, it needs
a separate Stage check before production.

Rollback source baseline: `c5b16b3` on `main`, with compatible
`prompter_project_v1`, `prompter_pitch_history_v1`, and `.prompter` schema 1.0.
Revalidate the Cloudflare version recorded above at release time.

### Reproduce the automated checks

```bash
npm run lint
npm run typecheck
npm run test
npm run audit
npm run build
npx playwright test --project=chromium --project=mobile-chromium
npx playwright test --project=webkit
npx playwright test --project=firefox
```

The former WebKit offline-navigation skip is resolved with Playwright 1.65.2.
The automated check uses actual offline emulation and validates the retained
draft. This does not replace installed Safari/PWA or target-device testing.

## Previous release review

Checklist source:
https://git.2p4.org/Christian/Agent-Memory/src/branch/main/25_Development/standards/haak3-webapps/docs/review-checklist.md

## Release

- Version: `1.0.1`
- Review date: `2026-07-21`
- Reviewer: Codex

## Results

- [x] Intended users and educational purpose are explicit.
- [x] Core workflow works without login.
- [x] Autosave, project open/save, preview, and reset behavior are implemented.
- [x] Destructive reset/history-clear actions expose an undo path.
- [x] Imported projects are validated before replacing state.
- [x] Failed imports preserve current work.
- [x] Footer links to help, about, privacy, imprint, and GitHub.
- [x] Markdown content is sanitized before rendering.
- [x] Pitch history analytics and CSV export are local browser features.
- [x] Build, lint, typecheck, unit tests, and Playwright smoke tests are wired
  through `npm run verify`.
- [x] Production dependency audit is wired through `npm run verify`.
- [x] Playwright smoke tests run against production preview headers.
- [x] Playwright smoke tests cover PWA manifest, generated service worker, and
  app-shell offline fallback.
- [x] PWA manifest and local PNG icons are configured with correct pixel sizes.
- [x] Production precache avoids oversized or unreferenced public image assets.
- [x] Service worker, Workbox runtime, registration script, manifest, and
  favicon revalidate instead of relying on long-lived edge cache.
- [x] CI runs the same `npm run verify` gate used locally.
- [ ] Mobile and tablet workflow manually tested on target devices.
- [ ] Manual screen-reader check completed.
- [x] Legal and privacy content populated from the operator's existing
  Feedbackbogen-Generator imprint/privacy reference.
- [x] Production hosting provider, live URL, analytics status, and retention
  details documented.
- [ ] PWA installability and offline behavior manually checked in production-like
  browser conditions.

## Notes

Release 1.0.1 includes the full local-first Prompter workflow: editor autosave,
validated project open/save, `.txt`/`.md` script import, preview mode,
presentation mode, display customization, undo safeguards, pitch-history
analytics, CSV export, Markdown presentation styling, keyboard controls, PWA
shell, Cloudflare static-asset deployment wiring, Cloudflare Web Analytics CSP
alignment, runtime/layout fixes, and a school-oriented Photosynthesis example
project in `docs/examples/`.

Manual checks are specified in `docs/manual-release-checks.md`.

The app still needs manual device, PWA install, installed-app offline, 200% zoom,
high contrast, and screen-reader checks before a full release sign-off.
