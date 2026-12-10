/**
 * Creator shell for the vanilla TypeScript app.
 *
 * Reproduces the markup, `data-creator-*` attributes and menu behavior of the
 * React reference in the shared haak3 standard
 * (`reference/creator/src/CreatorShell.tsx`, `CreatorFooter.tsx`,
 * `creator-copy.ts`) as pure string renderers plus one delegated behavior
 * binder. This file must stay free of imports: `scripts/build-seo-pages.mjs`
 * transpiles it on its own to render the same header and footer into the
 * static content pages. Styling comes from `creator.css` (copied unchanged).
 */

export const creatorCopy = {
  de: {
    newTab: 'Öffnet in einem neuen Tab.', language: 'Sprache', moreApps: 'Weitere Apps', name: 'Deutsch', flag: '🇩🇪',
    menu: 'Menü', infoNavigation: 'Informationen und Einstellungen', actions: 'Projektaktionen', project: 'Projekt',
    file: 'Datei', save: 'Speichern', load: 'Laden', reset: 'Zurücksetzen', undo: 'Rückgängig', redo: 'Wiederholen',
    export: 'Exportieren', print: 'Drucken', pdf: 'PDF',
  },
  en: {
    newTab: 'Opens in a new tab.', language: 'Language', moreApps: 'More apps', name: 'English', flag: '🇬🇧',
    menu: 'Menu', infoNavigation: 'Information and settings', actions: 'Project actions', project: 'Project',
    file: 'File', save: 'Save', load: 'Load', reset: 'Reset', undo: 'Undo', redo: 'Redo',
    export: 'Export', print: 'Print', pdf: 'PDF',
  },
  fr: {
    newTab: 'S’ouvre dans un nouvel onglet.', language: 'Langue', moreApps: 'Autres applications', name: 'Français', flag: '🇫🇷',
    menu: 'Menu', infoNavigation: 'Informations et paramètres', actions: 'Actions du projet', project: 'Projet',
    file: 'Fichier', save: 'Enregistrer', load: 'Charger', reset: 'Réinitialiser', undo: 'Annuler', redo: 'Rétablir',
    export: 'Exporter', print: 'Imprimer', pdf: 'PDF',
  },
  es: {
    newTab: 'Se abre en una pestaña nueva.', language: 'Idioma', moreApps: 'Más aplicaciones', name: 'Español', flag: '🇪🇸',
    menu: 'Menú', infoNavigation: 'Información y ajustes', actions: 'Acciones del proyecto', project: 'Proyecto',
    file: 'Archivo', save: 'Guardar', load: 'Cargar', reset: 'Restablecer', undo: 'Deshacer', redo: 'Rehacer',
    export: 'Exportar', print: 'Imprimir', pdf: 'PDF',
  },
  nl: {
    newTab: 'Opent in een nieuw tabblad.', language: 'Taal', moreApps: 'Meer apps', name: 'Nederlands', flag: '🇳🇱',
    menu: 'Menu', infoNavigation: 'Informatie en instellingen', actions: 'Projectacties', project: 'Project',
    file: 'Bestand', save: 'Opslaan', load: 'Laden', reset: 'Resetten', undo: 'Ongedaan maken', redo: 'Opnieuw',
    export: 'Exporteren', print: 'Afdrukken', pdf: 'PDF',
  },
} as const;

export type CreatorLocale = keyof typeof creatorCopy;
export const CREATOR_LOCALES = ['de', 'en', 'fr', 'es', 'nl'] as const;
export const appsDirectory = 'https://haak3.de/apps-fur-die-schule/';

export function copyFor(locale: string) {
  const language = locale.toLowerCase().split('-')[0];
  return Object.prototype.hasOwnProperty.call(creatorCopy, language)
    ? creatorCopy[language as CreatorLocale]
    : creatorCopy.de;
}

export function escapeAttr(value: string): string {
  return String(value).replace(/[&<>"']/g, char => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] as string
  ));
}

/** Translated app strings the shell needs besides `creatorCopy`. */
export interface ShellLabels {
  privacyBadge: string;
  footerPrivacy: string;
  footerAttribution: string;
  footerNavLabel: string;
  logoAlt: string;
  teachers: string;
  help: string;
  examples: string;
  about: string;
  terms: string;
  imprint: string;
  privacy: string;
  contact: string;
  support: string;
  repository: string;
}

export interface ShellOptions {
  locale: string;
  labels: ShellLabels;
  /** Static content pages disable the select until their script has run. */
  languageDisabled?: boolean;
}

export const INFO_PANEL_ID = 'creator-info-panel';
export const MORE_APPS_HINT_ID = 'creator-more-apps-hint';

const HAMBURGER = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="4" y1="12" x2="20" y2="12"></line><line x1="4" y1="18" x2="20" y2="18"></line></svg>';
const COFFEE = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v2"></path><path d="M14 2v2"></path><path d="M6 8h12v5a6 6 0 0 1-6 6 6 6 0 0 1-6-6Z"></path><path d="M18 9h1a3 3 0 0 1 0 6h-1"></path><path d="M4 22h16"></path></svg>';
const GITHUB = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="currentColor" d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.2.8-.6v-2.1c-3.3.7-4-1.4-4-1.4-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.4-1.3-5.4-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.6.1-3.2 0 0 1-.3 3.3 1.2a11.4 11.4 0 0 1 6 0C17.9 4.8 19 5.1 19 5.1c.6 1.6.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.4 5.9.4.4.8 1.1.8 2.2v3.7c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z"></path></svg>';

export function localePrefix(locale: string): string {
  return locale === 'de' ? '' : `/${locale}`;
}

function languageMenu(locale: string, disabled: boolean): string {
  const label = copyFor(locale).language;
  const options = CREATOR_LOCALES.map(code => (
    `<option value="${code}" lang="${code}" aria-label="${escapeAttr(creatorCopy[code].name)}"${code === locale ? ' selected' : ''}>${creatorCopy[code].flag}</option>`
  )).join('');
  return `<label data-creator-language="" class="language-toggle"><span data-creator-sr-only="">${escapeAttr(label)}</span>`
    + `<select id="lang-select" class="language-toggle__select" aria-label="${escapeAttr(label)}"${disabled ? ' disabled' : ''}>${options}</select></label>`;
}

function infoMenu(locale: string, labels: ShellLabels): string {
  const copy = copyFor(locale);
  const prefix = localePrefix(locale);
  const link = (page: string, text: string) => `<a href="${prefix}/${page}/">${escapeAttr(text)}</a>`;
  return `<div data-creator-menu="" class="info-menu">`
    + `<button type="button" data-creator-menu-trigger="" aria-label="${escapeAttr(copy.menu)}" aria-expanded="false" aria-controls="${INFO_PANEL_ID}">${HAMBURGER}</button>`
    + `<div id="${INFO_PANEL_ID}" data-creator-menu-panel="" hidden><nav aria-label="${escapeAttr(copy.infoNavigation)}">`
    + [link('hilfe', labels.help), link('beispiele', labels.examples), link('ueber', labels.about), link('fuer-lehrkraefte', labels.teachers), link('kontakt', labels.contact)].join('')
    + `<a href="${prefix}/unterstuetzung/">${COFFEE}<span>${escapeAttr(labels.support)}</span></a>`
    + `<div class="info-menu__legal">`
    + [link('agb', labels.terms), link('datenschutz', labels.privacy), link('impressum', labels.imprint)].join('')
    + `</div>`
    + `</nav></div></div>`;
}

/** Inner markup of `<header class="app-header" data-creator-header>`. */
export function renderHeaderInner({ locale, labels, languageDisabled = false }: ShellOptions): string {
  return `<div data-creator-identity=""><a class="brand" href="/"><img src="/logo.png" alt="${escapeAttr(labels.logoAlt)}" class="brand__logo" /></a></div>`
    + `<div data-creator-controls="">`
    + `<span class="privacy-badge"><span class="privacy-badge__dot" aria-hidden="true"></span><span>${escapeAttr(labels.privacyBadge)}</span></span>`
    + languageMenu(locale, languageDisabled)
    + infoMenu(locale, labels)
    + `</div>`;
}

export function renderHeader(options: ShellOptions): string {
  return `<header class="app-header" data-creator-header="">${renderHeaderInner(options)}</header>`;
}

/** Inner markup of `<footer class="app-footer" data-creator-footer>`. */
export function renderFooterInner({ locale, labels }: ShellOptions): string {
  const copy = copyFor(locale);
  const prefix = localePrefix(locale);
  const fallbackLinks = [
    ['hilfe', labels.help], ['beispiele', labels.examples], ['ueber', labels.about],
    ['fuer-lehrkraefte', labels.teachers], ['kontakt', labels.contact],
    ['agb', labels.terms], ['datenschutz', labels.privacy], ['impressum', labels.imprint],
  ].map(([page, label]) => `<a href="${prefix}/${page}/">${escapeAttr(label)}</a>`).join('');
  return `<div class="app-footer__inner" data-creator-footer-inner="">`
    + `<div class="footer-identity"><a class="footer-attribution" href="https://haak3.de/" target="_blank" rel="noopener noreferrer" aria-label="${escapeAttr(labels.footerAttribution)}">haak3</a>`
    + `<p class="footer-local">${escapeAttr(labels.footerPrivacy)}</p></div>`
    + `<nav aria-label="${escapeAttr(labels.footerNavLabel)}" class="footer-nav">`
    + `<a class="support-link" href="${prefix}/unterstuetzung/">${COFFEE}<span>${escapeAttr(labels.support)}</span></a>`
    + `<a class="creator-more-apps more-apps-link" aria-describedby="${MORE_APPS_HINT_ID}" href="${appsDirectory}" target="_blank" rel="noopener noreferrer">${escapeAttr(copy.moreApps)}</a>`
    + `<span id="${MORE_APPS_HINT_ID}" data-creator-sr-only="">${escapeAttr(copy.newTab)}</span>`
    + `</nav>`
    + `<a class="github-link" href="https://github.com/ChristianHaake/Prompter" target="_blank" rel="noopener noreferrer" aria-label="${escapeAttr(labels.repository)}">${GITHUB}<span class="github-link__tooltip" aria-hidden="true">${escapeAttr(labels.repository)}</span></a>`
    + `</div><noscript><nav class="footer-noscript" aria-label="${escapeAttr(labels.footerNavLabel)}">${fallbackLinks}</nav></noscript>`;
}

export function renderFooter(options: ShellOptions): string {
  return `<footer class="app-footer" data-creator-footer="">${renderFooterInner(options)}</footer>`;
}

/** CreatorActionBar. `children` is trusted markup built by the caller. */
export function renderActionBar(label: string, children: string, className = ''): string {
  return `<section data-creator-action-bar=""${className ? ` class="${className}"` : ''} aria-label="${escapeAttr(label)}">`
    + `<div data-creator-action-bar-inner="">${children}</div></section>`;
}

export interface ActionMenuOptions {
  id: string;
  label: string;
  icon?: string;
  primary?: boolean;
  direction?: 'up' | 'down';
  className?: string;
}

/** CreatorActionMenu: trigger button plus a (initially hidden) action panel. */
export function renderActionMenu(options: ActionMenuOptions, children: string): string {
  const { id, label, icon = '', primary = false, direction = 'down', className = '' } = options;
  return `<div data-creator-action-menu="${direction}"${className ? ` class="${className}"` : ''}>`
    + `<button type="button" aria-expanded="false" aria-controls="${id}" aria-label="${escapeAttr(label)}" title="${escapeAttr(label)}" data-creator-action-trigger="${primary ? 'primary' : 'secondary'}">${icon}<span>${escapeAttr(label)}</span></button>`
    + `<div id="${id}" data-creator-action-panel="" hidden>${children}</div></div>`;
}

const ROOTS = '[data-creator-menu], [data-creator-action-menu]';
const TRIGGERS = '[data-creator-menu-trigger], [data-creator-action-trigger]';
const PANELS = '[data-creator-menu-panel], [data-creator-action-panel]';

function parts(root: Element) {
  return {
    trigger: root.querySelector<HTMLElement>(TRIGGERS),
    panel: root.querySelector<HTMLElement>(PANELS),
  };
}

function setOpen(root: Element, open: boolean, restoreFocus = false) {
  const { trigger, panel } = parts(root);
  if (!trigger || !panel) return;
  panel.hidden = !open;
  trigger.setAttribute('aria-expanded', String(open));
  if (restoreFocus) trigger.focus({ preventScroll: true });
}

function isOpen(root: Element): boolean {
  return parts(root).trigger?.getAttribute('aria-expanded') === 'true';
}

export function closeCreatorMenus(except?: Element | null, restoreFocus = false) {
  document.querySelectorAll(ROOTS).forEach(root => {
    if (root !== except && isOpen(root)) setOpen(root, false, restoreFocus);
  });
}

let bound = false;

/**
 * Delegated behavior for every info menu and action menu on the page, mirroring
 * the React reference: trigger toggles, outside pointer / focus loss / Escape
 * close, Escape returns focus to the trigger, and choosing a link (info menu)
 * or a button/link (action menu) closes the panel.
 */
export function initCreatorMenus() {
  if (bound) return;
  bound = true;
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const trigger = event.target.closest(TRIGGERS);
    if (trigger) {
      const root = trigger.closest(ROOTS);
      if (!root) return;
      const open = !isOpen(root);
      closeCreatorMenus(root);
      setOpen(root, open);
      return;
    }
    const panel = event.target.closest(PANELS);
    const root = panel?.closest(ROOTS);
    if (!panel || !root) return;
    const selector = root.matches('[data-creator-menu]') ? 'a' : 'button, a';
    if (event.target.closest(selector)) setOpen(root, false, true);
  });
  document.addEventListener('pointerdown', event => {
    if (!(event.target instanceof Node)) return;
    document.querySelectorAll(ROOTS).forEach(root => {
      if (isOpen(root) && !root.contains(event.target as Node)) setOpen(root, false);
    });
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const open = [...document.querySelectorAll(ROOTS)].filter(isOpen);
    if (!open.length) return;
    event.preventDefault();
    open.forEach(root => setOpen(root, false, true));
  });
  document.addEventListener('focusout', event => {
    const next = (event as FocusEvent).relatedTarget;
    if (!(next instanceof Node)) return;
    document.querySelectorAll(ROOTS).forEach(root => {
      if (isOpen(root) && root.contains(event.target as Node) && !root.contains(next)) setOpen(root, false);
    });
  });
}
