import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { URL } from 'node:url';
import { Buffer } from 'node:buffer';
import { marked, Renderer } from 'marked';
import ts from 'typescript';

const root = resolve(import.meta.dirname, '..');
const dist = resolve(root, 'dist');
const origin = 'https://prompter.haak3.de';
const locales = ['de', 'en', 'fr', 'es', 'nl'];
const translatedPages = ['hilfe', 'ueber', 'fuer-lehrkraefte', 'unterstuetzung', 'kontakt', 'agb', 'datenschutz', 'impressum', 'beispiele', 'online-teleprompter', 'referat-ueben'];
const noindexPages = new Set(['agb', 'datenschutz', 'impressum']);
const labels = {
  de: { app: 'Teleprompter öffnen', help: 'Hilfe', examples: 'Beispiel', teachers: 'Für Lehrkräfte', privacy: 'Datenschutz', imprint: 'Impressum', skip: 'Zum Inhalt springen', language: 'Sprache', navigation: 'Navigation', legal: 'Rechtliches', contact: 'Kontakt', teleprompter: 'Online-Teleprompter', practice: 'Referat üben', related: 'Weitere Anleitungen' },
  en: { app: 'Open teleprompter', help: 'Help', examples: 'Example', teachers: 'For teachers', privacy: 'Privacy', imprint: 'Imprint', skip: 'Skip to content', language: 'Language', navigation: 'Navigation', legal: 'Legal', contact: 'Contact', teleprompter: 'Online teleprompter', practice: 'Practise a talk', related: 'More guides' },
  fr: { app: 'Ouvrir le téléprompteur', help: 'Aide', examples: 'Exemple', teachers: 'Pour les enseignants', privacy: 'Confidentialité', imprint: 'Mentions légales', skip: 'Aller au contenu', language: 'Langue', navigation: 'Navigation', legal: 'Informations légales', contact: 'Contact', teleprompter: 'Téléprompteur en ligne', practice: 'Préparer un exposé', related: 'Autres guides' },
  es: { app: 'Abrir teleprónter', help: 'Ayuda', examples: 'Ejemplo', teachers: 'Para docentes', privacy: 'Privacidad', imprint: 'Aviso legal', skip: 'Ir al contenido', language: 'Idioma', navigation: 'Navegación', legal: 'Información legal', contact: 'Contacto', teleprompter: 'Teleprónter en línea', practice: 'Ensayar una exposición', related: 'Más guías' },
  nl: { app: 'Teleprompter openen', help: 'Help', examples: 'Voorbeeld', teachers: 'Voor docenten', privacy: 'Privacy', imprint: 'Colofon', skip: 'Naar de inhoud springen', language: 'Taal', navigation: 'Navigatie', legal: 'Juridische informatie', contact: 'Contact', teleprompter: 'Online teleprompter', practice: 'Spreekbeurt oefenen', related: 'Meer handleidingen' },
};
const descriptions = {
  'beispiele': {
    de: 'Photosynthese in 90 Sekunden erklären: Beispielskript und Übungsablauf für ein kurzes Referat mit dem Online-Teleprompter Prompter.',
  },
  'online-teleprompter': {
    de: 'Kostenloser Online-Teleprompter für Referate, Pitches und Videostatements. Skript lokal schreiben, Tempo einstellen und im Browser präsentieren.',
  },
  'referat-ueben': {
    de: 'Referat mit einem Teleprompter üben: Skript gliedern, laut vortragen, Dauer messen und mit einem konkreten Photosynthese-Beispiel verbessern.',
  },
  'agb': {
    de: 'Nutzungsbedingungen von Prompter: kostenloser Browser-Teleprompter ohne Konto, Skript bleibt lokal im Browser. Entwurf zur Betreiberprüfung.',
    en: 'Terms and conditions of Prompter: a free browser teleprompter without an account, your script stays local in the browser. Draft for operator review.',
    fr: 'Conditions d’utilisation de Prompter : un téléprompteur navigateur gratuit sans compte, votre script reste local. Projet à l’examen de l’exploitant.',
    es: 'Condiciones de uso de Prompter: un teleprónter gratuito en el navegador sin cuenta y con el guion guardado localmente. Borrador para revisión del operador.',
    nl: 'Gebruiksvoorwaarden van Prompter: een gratis browser-teleprompter zonder account, je script blijft lokaal. Concept ter beoordeling door de beheerder.',
  },
  'datenschutz': {
    de: 'Datenschutzerklärung von Prompter: keine Konten, keine Server-Speicherung von Skripten, keine Cookies, Texte bleiben im Browser.',
    en: 'Privacy policy of Prompter: no accounts, no server storage of scripts, no cookies, all text stays in your browser.',
    fr: 'Politique de confidentialité de Prompter : aucun compte, aucun stockage des scripts sur le serveur, aucun cookie, le texte reste dans le navigateur.',
    es: 'Política de privacidad de Prompter: sin cuentas, sin almacenamiento de guiones en el servidor y sin cookies; el texto permanece en el navegador.',
    nl: 'Privacyverklaring van Prompter: geen accounts, geen opslag van scripts op de server en geen cookies; de tekst blijft in je browser.',
  },
  'impressum': {
    de: 'Impressum von Prompter: Anbieterkennzeichnung nach § 5 DDG mit Name, Anschrift und Kontaktdaten des Betreibers.',
    en: 'Imprint of Prompter: provider identification under § 5 DDG with the name, address and contact details of the operator.',
    fr: 'Mentions légales de Prompter : identification du responsable selon § 5 DDG avec nom, adresse et coordonnées de l’exploitant.',
    es: 'Aviso legal de Prompter: identificación del responsable conforme al § 5 DDG con nombre, dirección y datos de contacto del operador.',
    nl: 'Colofon van Prompter: aanbiederidentificatie op basis van § 5 DDG met naam, adres en contactgegevens van de beheerder.',
  },
};
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const markdownRenderer = new Renderer();
markdownRenderer.html = ({ text }) => escapeHtml(text);
markdownRenderer.link = function ({ href, title, tokens }) {
    const safeHref = /^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(href) ? href : '#';
    const external = /^https?:\/\//i.test(safeHref);
    const externalAttrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${escapeHtml(safeHref)}"${externalAttrs}${title ? ` title="${escapeHtml(title)}"` : ''}>${this.parser.parseInline(tokens)}</a>`;
  };
markdownRenderer.image = ({ href, text }) => {
    if (!/^\/(?!\/)/.test(href)) return escapeHtml(text);
    return `<img src="${escapeHtml(href)}" alt="${escapeHtml(text)}" loading="lazy" />`;
  };
const urlFor = (page, locale) => `${origin}/${locale === 'de' ? '' : `${locale}/`}${page}/`;
const paths = [];
// Compile the existing typed dictionary at build time; keep Node 20 support
// without maintaining a second set of shell translations.
const translationSource = readFileSync(resolve(root, 'src/i18n/translations.ts'), 'utf8');
const translationJs = ts.transpileModule(translationSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
}).outputText;
const { translations, LANGUAGES } = await import(`data:text/javascript;base64,${Buffer.from(translationJs).toString('base64')}`);
const shellSource = readFileSync(resolve(root, 'src/creator/shell.ts'), 'utf8');
const shellJs = ts.transpileModule(shellSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
}).outputText;
const { renderHeader, renderFooter } = await import(`data:text/javascript;base64,${Buffer.from(shellJs).toString('base64')}`);
const contentPagesSource = readFileSync(resolve(root, 'src/contentPages.ts'), 'utf8');
const contentPagesJs = ts.transpileModule(contentPagesSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
}).outputText;
const { renderSupportPage, renderContactPage } = await import(`data:text/javascript;base64,${Buffer.from(contentPagesJs).toString('base64')}`);
const index = readFileSync(resolve(dist, 'index.html'), 'utf8');
const cssLinks = [...index.matchAll(/<link[^>]+rel="stylesheet"[^>]*>/g)].map(match => match[0]).join('\n');
if (!cssLinks) throw new Error('Vite stylesheet missing from dist/index.html');

function shellLabelsFor(locale) {
  const dictionary = translations[locale];
  return {
    privacyBadge: dictionary['app.privacyBadge'],
    footerPrivacy: dictionary['app.footerPrivacy'],
    footerAttribution: dictionary['app.footerAttribution'],
    footerNavLabel: dictionary['app.footerNavLabel'],
    logoAlt: 'Prompter Logo',
    teachers: dictionary['nav.teachers'],
    help: dictionary['nav.help'],
    examples: dictionary['nav.examples'],
    about: dictionary['nav.about'],
    terms: dictionary['nav.terms'],
    imprint: dictionary['nav.imprint'],
    privacy: dictionary['nav.privacy'],
    contact: dictionary['nav.contact'],
    support: dictionary['nav.support'],
    repository: dictionary['nav.repository'],
  };
}


function renderPage(page, locale) {
  const suffix = locale === 'de' ? '' : `_${locale}`;
  const source = readFileSync(resolve(root, `content/${page}${suffix}.md`), 'utf8');
  const tokens = marked.lexer(source);
  const heading = tokens.find(token => token.type === 'heading' && token.depth === 1)?.text;
  const firstParagraph = tokens.find(token => token.type === 'paragraph')?.text;
  if (!heading || !firstParagraph) throw new Error(`Missing heading or paragraph: ${page}/${locale}`);
  const title = `${heading.replace(/\*|_|`/g, '')} | Prompter`;
  const description = descriptions[page]?.[locale] ?? firstParagraph.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, '').replace(/\s+/g, ' ').slice(0, 170);
  const canonical = urlFor(page, locale);
  const path = new URL(canonical).pathname;
  const hreflang = translatedPages.includes(page) && !noindexPages.has(page)
    ? locales.map(language => `<link rel="alternate" hreflang="${language}" href="${urlFor(page, language)}" />`).join('\n')
    : '';
  const label = labels[locale];
  const prefix = locale === 'de' ? '/' : `/${locale}/`;
  const articleHtml = page === 'unterstuetzung'
    ? renderSupportPage(locale)
    : page === 'kontakt'
      ? renderContactPage(locale)
      : `<article class="markdown-body">${marked.parse(source, { renderer: markdownRenderer })}</article>`;
  const html = `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="theme-color" content="#f4f2ef" />
<meta name="description" content="${escapeHtml(description)}" />
${noindexPages.has(page) ? '<meta name="robots" content="noindex,follow" />' : ''}
<link rel="canonical" href="${canonical}" />
${hreflang}
<meta property="og:type" content="website" />
<meta property="og:title" content="${escapeHtml(title)}" />
<meta property="og:description" content="${escapeHtml(description)}" />
<meta property="og:url" content="${canonical}" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
${cssLinks}
<link rel="stylesheet" href="/seo.css" />
<script type="module" src="/content-shell.js"></script>
<title>${escapeHtml(title)}</title>
</head>
<body>
<a class="skip-link" href="#content">${label.skip}</a>
<div class="app-shell">
${renderHeader({ locale, labels: shellLabelsFor(locale), languageDisabled: true })}
<main id="content" class="seo-page">
<a class="back-link" href="/">&larr; ${escapeHtml(label.app)}</a>
<noscript><nav class="seo-languages" aria-label="${escapeHtml(label.language)}">${locales.map(language => `<a href="${new URL(urlFor(page, language)).pathname}" lang="${language}"${language === locale ? ' aria-current="page"' : ''}>${LANGUAGES.find(item => item.code === language).label}</a>`).join('')}</nav></noscript>
${articleHtml}
<nav class="seo-related" aria-label="${label.related}"><a href="${prefix}online-teleprompter/">${label.teleprompter}</a><a href="${prefix}referat-ueben/">${label.practice}</a><a href="${prefix}beispiele/">${label.examples}</a></nav>
</main>
${renderFooter({ locale, labels: shellLabelsFor(locale) })}
</div>
<!-- Cloudflare Web Analytics --><script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "a0315bf4d3c443be8958d9a34c948b79"}'></script><!-- End Cloudflare Web Analytics -->
</body>
</html>`;
  const file = resolve(dist, path.slice(1), 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  if (!noindexPages.has(page)) paths.push({ canonical, page, locale });
}

for (const page of translatedPages) for (const locale of locales) renderPage(page, locale);

const sitemapUrls = [`${origin}/`, ...paths.map(entry => entry.canonical)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemapUrls.map(url => {
  const entry = paths.find(item => item.canonical === url);
  const alternate = entry && translatedPages.includes(entry.page)
    ? locales.map(locale => `<xhtml:link rel="alternate" hreflang="${locale}" href="${urlFor(entry.page, locale)}" />`).join('')
    : '';
  return `<url><loc>${url}</loc>${alternate}</url>`;
}).join('\n')}\n</urlset>\n`;
writeFileSync(resolve(dist, 'sitemap.xml'), sitemap);
writeFileSync(resolve(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
writeFileSync(resolve(dist, '404.html'), `<!doctype html><html lang="de"><head><meta charset="UTF-8" /><meta name="robots" content="noindex" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>Seite nicht gefunden | Prompter</title>${cssLinks}<link rel="stylesheet" href="/seo.css" /></head><body><main class="seo-page"><h1>Seite nicht gefunden</h1><p>Diese Adresse gibt es nicht.</p><a href="/">Teleprompter öffnen</a></main></body></html>`);
