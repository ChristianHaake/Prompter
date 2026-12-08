import './style.css';
import './app.css';
import { store } from './store';
import { EditorView } from './EditorView';
import { PresentationView } from './PresentationView';
import { renderSafeMarkdown } from './sanitizeHtml';
import { t, type TranslationKey } from './i18n';
import type { Language } from './types';
import exampleProject from '../docs/examples/photosynthese-90s.prompter?raw';

const contentFiles = import.meta.glob([
  '../content/*.md',
  '!../content/beispiele*.md',
  '!../content/online-teleprompter*.md',
  '!../content/referat-ueben*.md',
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

const languageSelect = document.querySelector<HTMLSelectElement>('#lang-select');
languageSelect?.addEventListener('change', () => store.setLanguage(languageSelect.value as Language));

function updateShellTranslations() {
  const elements = document.querySelectorAll('[data-i18n]');
  elements.forEach(el => {
    const key = el.getAttribute('data-i18n') as TranslationKey;
    if (key) {
      el.textContent = t(key);
    }
  });
  document.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
    const key = el.getAttribute('data-i18n-aria-label') as TranslationKey;
    if (key) el.setAttribute('aria-label', t(key));
  });
  if (languageSelect) languageSelect.value = store.getState().language;
  const contentLinks = document.querySelectorAll<HTMLAnchorElement>('.app-header .header-button, .footer-nav a[href^="/"]');
  const localePrefix = store.getState().language === 'de' ? '' : `/${store.getState().language}`;
  contentLinks.forEach(link => {
    const page = link.pathname.split('/').filter(Boolean).at(-1);
    if (page && contentPages.has(page)) link.href = `${localePrefix}/${page}/`;
  });
  const repositoryLink = document.querySelector<HTMLAnchorElement>('.github-link');
  if (repositoryLink) {
    // The visible tooltip in the markup replaces the native browser tooltip,
    // so the link only keeps the accessible name.
    repositoryLink.setAttribute('aria-label', t('nav.repository'));
  }
  document.documentElement.lang = store.getState().language;
  const seo = homeSeo[store.getState().language];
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
const shellHeader = document.querySelector<HTMLElement>('.app-header');
const shellFooter = document.querySelector<HTMLElement>('.app-footer');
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
    if (page === 'unterstuetzung') {
      const coffeeLink = appDiv.querySelector('.markdown-body a[href="https://buymeacoffee.com/Haake"]');
      coffeeLink?.classList.add('support-cta');
      const coffeeIcon = shellFooter?.querySelector('.support-link svg');
      if (coffeeIcon) coffeeLink?.prepend(coffeeIcon.cloneNode(true));
    }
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
