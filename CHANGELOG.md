# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Internal contact page in five languages (`/kontakt/`) with the Creator error
  and feature forms, `apps@haak3.de` and Creator profile links, linked from the
  footer and published as crawlable pages with reciprocal `hreflang`.
- Localized footer link "Weitere Apps" to the public school app directory,
  separated from support and legal links, with a 44 × 44 px touch target.
- Collapsible settings groups for appearance, focus line and playback in the
  editor; title and target duration stay directly visible.
- Visible focus and hover tooltip for the repository link.
- AI-translation notice with a direct link to the German original on all
  non-German terms, privacy and imprint pages.

### Fixed
- The English terms, privacy and imprint pages carry the same AI-translation
  notice with a link to the German original as the French, Spanish and Dutch
  pages, and the notice sits directly under the heading.
- The legal pages ship a proper meta description per language instead of the
  first paragraph of the source text.
- The repository link shows the visible tooltip only; the native browser
  tooltip no longer overlaps it.
- A missing translation now falls back to the German text; the fallback is
  covered by a unit test.
- The AI-translation notice and the reciprocal `hreflang` links of the contact
  page are covered by browser tests.
- The focus line slider in the preview keeps its accessible value in sync while
  it is moved, so screen readers announce the current position.

### Changed
- The interface translations live in `src/i18n/translations.ts`; the runtime
  module keeps only language selection and lookup.
- A missing translation now falls back to the German text instead of showing
  the raw key. A unit test enforces complete translations for all five locales.

### Fixed
- The repository tooltip no longer creates horizontal overflow at tablet width.
- Collapsed settings groups now hide their content explicitly. Browsers without
  `::details-content` support (Chrome before 131, Firefox before 143, Safari
  before 18.4) hid the closed content with a user-agent `display: none` rule
  that the author `display: grid` overrode, so all groups stayed expanded.
  The same latent defect affected the keyboard shortcuts panel.
- The translation leak check now also inspects the collapsed settings groups.
- The repository link on the static content pages opens in a new tab with
  `rel="noopener noreferrer"`.

## [1.1.0] - 2026-07-22
