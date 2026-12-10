import './style.css';
import './creator/creator.css';
import './app.css';
import { store } from './store';
import { EditorView } from './EditorView';
import { PresentationView } from './PresentationView';
import { renderSafeMarkdown } from './sanitizeHtml';
import { t } from './i18n';
import { initCreatorMenus, renderFooterInner, renderHeaderInner, type ShellLabels } from './creator/shell';
import { renderContactPage, renderSupportPage } from './contentPages';
import type { Language } from './types';
import exampleProject from '../docs/examples/photosynthese-90s.prompter?raw';

const contentFiles = import.meta.glob([
  '../content/*.md',
  '!../content/beispiele*.md',
  '!../content/online-teleprompter*.md',
  '!../content/referat-ueben*.md',
  '!../content/unterstuetzung*.md',
  '!../content/kontakt*.md',
], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;
const contentPages = new Set(['hilfe', 'ueber', 'datenschutz', 'impressum', 'fuer-lehrkraefte', 'unterstuetzung', 'agb', 'beispiele', 'kontakt']);
const homeSeo: Record<Language, { title: string; description: string }> = {
  de: { title: 'Online-Teleprompter für Referate und Präsentationen | Prompter', description: 'Online-Teleprompter für Referate, Pitches und kurze Präsentationen. Skript schreiben, Tempo einstellen und direkt im Browser üben – ohne Konto oder Upload.' },
  en: { title: 'Online teleprompter for talks and presentations | Prompter', description: 'Write a script, set the pace and rehearse a presentation in your browser. No account or script upload required.' },
  fr: { title: 'Téléprompteur en ligne pour les exposés | Prompter', description: 'Rédigez un texte, réglez la vitesse et entraînez-vous directement dans le navigateur, sans compte ni transfert de texte.' },
  es: { title: 'Teleprónter en línea para exposiciones | Prompter', description: 'Escribe un guion, ajusta la velocidad y ensaya en el navegador, sin cuenta ni subir el texto.' },
  nl: { title: 'Online teleprompter voor spreekbeurten | Prompter', description: 'Schrijf je script, stel het tempo in en oefen in de browser, zonder account of upload van je tekst.' },
};

const shellHeader = document.querySelector<HTMLElement>('.app-header');
const shellFooter = document.querySelector<HTMLElement>('.app-footer');

function shellLabels(): ShellLabels {
  return {
    privacyBadge: t('app.privacyBadge'),
    footerPrivacy: t('app.footerPrivacy'),
    footerAttribution: t('app.footerAttribution'),
    footerNavLabel: t('app.footerNavLabel'),
    logoAlt: 'Prompter Logo',
    teachers: t('nav.teachers'),
    help: t('nav.help'),
    examples: t('nav.examples'),
    about: t('nav.about'),
    terms: t('nav.terms'),
    imprint: t('nav.imprint'),
    privacy: t('nav.privacy'),
    contact: t('nav.contact'),
    support: t('nav.support'),
    repository: t('nav.repository'),
  };
}

initCreatorMenus();

document.addEventListener('change', event => {
  if (event.target instanceof HTMLSelectElement && event.target.id === 'lang-select') {
    store.setLanguage(event.target.value as Language);
  }
});

function updateShellTranslations() {
  const locale = store.getState().language;
  const labels = shellLabels();
  if (shellHeader) shellHeader.innerHTML = renderHeaderInner({ locale, labels });
  if (shellFooter) shellFooter.innerHTML = renderFooterInner({ locale, labels });
  document.documentElement.lang = locale;
  const seo = homeSeo[locale];
  document.title = seo.title;
  document.querySelector<HTMLMetaElement>('meta[name="description"]')?.setAttribute('content', seo.description);
  document.querySelector<HTMLMetaElement>('meta[property="og:title"]')?.setAttribute('content', seo.title);
  document.querySelector<HTMLMetaElement>('meta[property="og:description"]')?.setAttribute('content', seo.description);
}

function updateProjectTheme() {
  document.documentElement.dataset.theme = store.getState().project.theme;
}

// Initial translation
updateShellTranslations();
updateProjectTheme();

const appDiv = document.querySelector<HTMLDivElement>('#app')!;
let contentTrigger: HTMLElement | null = null;

document.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>('a[href^="#/"]');
  if (link && !window.location.hash.startsWith('#/')) contentTrigger = link;
});

let currentViewInstance: EditorView | PresentationView | null = null;
let currentViewMode = store.getState().viewMode;

let currentLanguage = store.getState().language;

function renderApp() {
  const state = store.getState();
  const langChanged = state.language !== currentLanguage;
  updateProjectTheme();
  
  if (langChanged) {
    currentLanguage = state.language;
    updateShellTranslations();
    const hash = window.location.hash;
    if (hash.startsWith('#/') && hash.length > 2) {
      renderContentPage(hash.substring(2), false);
      return;
    }
  }

  if (window.location.hash.startsWith('#/')) return;
  
  if (state.viewMode !== currentViewMode || !currentViewInstance || langChanged) {
    // Unmount may flush edits and notify the store again.
    currentViewMode = state.viewMode;
    if (currentViewInstance) {
      currentViewInstance.unmount();
    }
    
    if (currentViewMode === 'presentation' || currentViewMode === 'preview') {
      // Hide shell header/footer during presentation
      if (shellHeader) shellHeader.style.display = 'none';
      if (shellFooter) shellFooter.style.display = 'none';
      appDiv.style.padding = '0'; // Remove workspace padding
      
      currentViewInstance = new PresentationView(
        appDiv,
        currentViewMode === 'preview' ? 'preview' : 'presentation',
      );
      currentViewInstance.mount();
    } else {
      // Show shell header/footer
      if (shellHeader) shellHeader.style.display = 'flex';
      if (shellFooter) shellFooter.style.display = 'flex';
      appDiv.style.removeProperty('padding');
      
      currentViewInstance = new EditorView(appDiv);
      currentViewInstance.mount();
    }
  }
}

store.subscribe(renderApp);

function renderContentPage(page: string, moveFocus = true) {
  if (currentViewInstance) {
    currentViewInstance.unmount();
    currentViewInstance = null;
  }
  
  // Show shell header/footer
  if (shellHeader) shellHeader.style.display = 'flex';
  if (shellFooter) shellFooter.style.display = 'flex';
  appDiv.style.removeProperty('padding');

  const lang = store.getState().language;
  const fileName = `../content/${page}${lang === 'de' ? '' : `_${lang}`}.md`;
  const mdContent = contentPages.has(page) ? contentFiles[fileName] : undefined;

  if (page === 'beispiele') {
    appDiv.innerHTML = `
      <div class="legal-page">
        <a href="#" class="back-link">&larr; ${t('content.back')}</a>
        <div class="markdown-body">
          <h1 tabindex="-1">${t('content.examplesTitle')}</h1>
          <p>${t('content.exampleDescription')}</p>
          <button id="load-example" class="button button--primary" type="button">${t('content.exampleOpen')}</button>
        </div>
      </div>
    `;
    appDiv.querySelector('#load-example')?.addEventListener('click', () => {
      if (!window.confirm(t('content.exampleConfirm'))) return;
      const result = store.importProject(exampleProject);
      if (result.ok) window.location.hash = '#';
    });
  } else if (page === 'unterstuetzung') {
    appDiv.innerHTML = `
      <div class="legal-page">
        <a href="#" class="back-link">&larr; ${t('content.back')}</a>
        ${renderSupportPage(lang)}
      </div>
    `;
  } else if (page === 'kontakt') {
    appDiv.innerHTML = `
      <div class="legal-page">
        <a href="#" class="back-link">&larr; ${t('content.back')}</a>
        ${renderContactPage(lang)}
      </div>
    `;
  } else if (mdContent) {
    const htmlContent = renderSafeMarkdown(mdContent);
    appDiv.innerHTML = `
      <div class="legal-page">
        <a href="#" class="back-link">&larr; ${t('content.back')}</a>
        <div class="markdown-body">
          ${htmlContent}
        </div>
      </div>
    `;
    appDiv.querySelectorAll<HTMLAnchorElement>('.markdown-body a[href^="http"]').forEach(link => {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    });
  } else {
    appDiv.innerHTML = `
      <div class="legal-page">
        <h1 tabindex="-1">${t('content.notFound')}</h1>
        <a href="#" class="back-link">&larr; ${t('content.back')}</a>
      </div>
    `;
  }
  appDiv.querySelector<HTMLHeadingElement>('h1')?.setAttribute('tabindex', '-1');
  if (moveFocus) appDiv.querySelector<HTMLHeadingElement>('h1')?.focus();
}

function router() {
  const hash = window.location.hash;
  if (hash.startsWith('#/') && hash.length > 2) {
    const page = hash.substring(2);
    renderContentPage(page);
    window.scrollTo(0, 0);
  } else {
    // Reset view instance to force re-mount if coming from a content page
    if (!currentViewInstance) {
      currentViewMode = store.getState().viewMode;
      // Triggers re-render
      renderApp();
      window.scrollTo(0, 0);
      if (contentTrigger?.isConnected) contentTrigger.focus();
      else appDiv.querySelector<HTMLHeadingElement>('h1')?.focus();
    }
  }
}

window.addEventListener('hashchange', router);

// Initial render
router();
