const { document, location } = globalThis;
const languageSelect = document.querySelector('#lang-select');
const language = document.documentElement.lang;
let selectedLanguage = language;
if (languageSelect) languageSelect.disabled = false;

function syncLanguage() {
  if (languageSelect) languageSelect.value = selectedLanguage;
  try {
    globalThis.localStorage.setItem('prompter_language', selectedLanguage);
  } catch {
    // Language navigation remains usable without storage.
  }
}

syncLanguage();
globalThis.addEventListener('pageshow', event => {
  if (event.persisted) selectedLanguage = language;
  syncLanguage();
  // History may restore form values after pageshow. The URL stays authoritative.
  globalThis.requestAnimationFrame(syncLanguage);
});
try {
  const project = JSON.parse(globalThis.localStorage.getItem('prompter_project_v1') ?? 'null');
  if (['light', 'dark', 'highContrast'].includes(project?.theme)) {
    document.documentElement.dataset.theme = project.theme;
  }
} catch {
  // Content navigation also works when browser storage is unavailable.
}

languageSelect?.addEventListener('change', () => {
  const locale = languageSelect.value;
  if (!['de', 'en', 'fr', 'es', 'nl'].includes(locale)) return;
  // Persist before navigating; the next page's module may not load before return.
  selectedLanguage = locale;
  syncLanguage();
  const page = location.pathname.split('/').filter(Boolean).at(-1);
  location.assign(`${locale === 'de' ? '' : `/${locale}`}/${page}/`);
});

function setMenuOpen(root, open, restoreFocus) {
  const trigger = root.querySelector('[data-creator-menu-trigger]');
  const panel = root.querySelector('[data-creator-menu-panel]');
  if (!trigger || !panel) return;
  panel.hidden = !open;
  trigger.setAttribute('aria-expanded', String(open));
  if (restoreFocus) trigger.focus({ preventScroll: true });
}

function isMenuOpen(root) {
  return root.querySelector('[data-creator-menu-trigger]')?.getAttribute('aria-expanded') === 'true';
}

document.addEventListener('click', event => {
  if (!(event.target instanceof globalThis.Element)) return;
  const trigger = event.target.closest('[data-creator-menu-trigger]');
  if (trigger) {
    const root = trigger.closest('[data-creator-menu]');
    if (!root) return;
    setMenuOpen(root, !isMenuOpen(root), false);
    return;
  }
  const panel = event.target.closest('[data-creator-menu-panel]');
  const root = panel?.closest('[data-creator-menu]');
  if (panel && root && event.target.closest('a')) setMenuOpen(root, false, false);
});

document.addEventListener('pointerdown', event => {
  if (!(event.target instanceof globalThis.Node)) return;
  document.querySelectorAll('[data-creator-menu]').forEach(root => {
    if (isMenuOpen(root) && !root.contains(event.target)) setMenuOpen(root, false, false);
  });
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  document.querySelectorAll('[data-creator-menu]').forEach(root => {
    if (isMenuOpen(root)) {
      event.preventDefault();
      setMenuOpen(root, false, true);
    }
  });
});

document.addEventListener('focusout', event => {
  const next = event.relatedTarget;
  if (!(next instanceof globalThis.Node)) return;
  document.querySelectorAll('[data-creator-menu]').forEach(root => {
    if (isMenuOpen(root) && root.contains(event.target) && !root.contains(next)) {
      setMenuOpen(root, false, false);
    }
  });
});
