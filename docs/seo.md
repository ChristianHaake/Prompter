# SEO release and measurement

## URL and indexing rules

- The app is the canonical home page at `https://prompter.haak3.de/`.
- `npm run build` generates standalone HTML for eleven content routes in
  German, English, French, Spanish, and Dutch. Each route uses a trailing slash.
  The contact route is indexable and carries reciprocal `hreflang` links.
- The four language alternatives of each indexable content route have reciprocal
  `hreflang` links in HTML and the sitemap. Titles, descriptions, document
  language, and canonicals are generated from each localized source page.
- AGB remains a marked draft. AGB, privacy, and imprint are accessible but
  `noindex` and absent from the sitemap. Operator review of legal text is still
  required before changing this policy.
- Stage is crawlable so its `X-Robots-Tag: noindex` can be read. Do not block it
  in `robots.txt`. The Stage and Workers preview host rules live in `_headers`.
- Cloudflare static assets use `404-page` for unknown paths. The service worker
  only uses `/index.html` as a navigation fallback for the app root.

## Before production publication

1. In Search Console, export the current three-month baseline for search
   queries, clicks, impressions, indexed pages, and reported Core Web Vitals.
   Store the export outside this public repository.
2. Verify `https://stage.prompter.haak3.de/` and an indexable Stage content page
   return `X-Robots-Tag: noindex`; verify `/sitemap.xml` is XML and an unknown
   path responds with 404. Review the five language versions of each new page.
3. Complete the existing release checklist, including legal-text approval and
   device checks. Deploy to production only after that gate.

## After production publication

1. Submit `https://prompter.haak3.de/sitemap.xml` in Search Console. Inspect
   representative German and alternate-language URLs with URL Inspection.
2. Check indexation of all intended pages, reciprocal language selection, and
   absence of Stage URLs and soft 404s. Do not treat sitemap submission as proof
   of indexing.
3. Compare queries, clicks, impressions, and indexed pages against the baseline
   after Google has had time to crawl the new URLs. Review mobile Core Web Vitals:
   LCP at or below 2.5 s, INP at or below 200 ms, CLS at or below 0.1.

No traffic target is asserted until Search Console baseline and post-release
data exist. Google indexing and field performance cannot be verified from a
local build or Stage alone.

## Baseline recorded 2026-12-03

The Search Console property for `https://prompter.haak3.de/` showed 0 clicks,
0 impressions, 0% CTR, and no search queries for the three-month report range
(the visible chart covered 2026-11-29 through 2026-12-01). The indexing report,
last updated 2026-11-30, showed 0 indexed pages and 1 crawled but currently not
indexed page. Mobile and desktop Core Web Vitals had insufficient field data
for the preceding 90 days. The performance and indexing CSV exports were
downloaded through Safari and kept outside this public repository.

## Mobile laboratory check

Lighthouse on the Stage home page found a layout shift of 0.358 before the
initial app render. The footer moved when JavaScript populated the empty main
element. Reserving viewport height for `#app` reduced CLS to 0.001 in a local
mobile Lighthouse run on 2026-12-04; LCP was 2.1 s in that run. After deploying
the change to Stage, a mobile Lighthouse run scored 98 for performance, with
LCP 2.0 s and CLS 0. Stage continued to return `X-Robots-Tag: noindex` for
the root and sampled content pages, and unknown paths returned HTTP 404.
Laboratory values are diagnostic and do not replace the unavailable Core Web
Vitals field data in Search Console.
