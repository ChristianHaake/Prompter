const { document, location } = globalThis;
const languageSelect = document.querySelector('#lang-select');
const language = document.documentElement.lang;
if (languageSelect) languageSelect.disabled = false;

function syncLanguage() {
  if (languageSelect) languageSelect.value = language;
  try {
    globalThis.localStorage.setItem('prompter_language', language);
  } catch {
    // Language navigation remains usable without storage.
  }
}

syncLanguage();
globalThis.addEventListener('pageshow', () => {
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
  const page = location.pathname.split('/').filter(Boolean).at(-1);
  location.assign(`${locale === 'de' ? '' : `/${locale}`}/${page}/`);
});
