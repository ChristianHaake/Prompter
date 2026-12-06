import { store } from './store';
import { translations, type TranslationKey } from './i18n/translations';

export type { TranslationKey } from './i18n/translations';
export { LANGUAGES, translations } from './i18n/translations';

const warned = new Set<string>();

export function t(key: TranslationKey): string {
  const language = store.getState().language;
  const value = translations[language]?.[key];
  if (value) return value;
  const fallback = translations.de[key];
  if (!fallback) {
    if (import.meta.env?.DEV && !warned.has(key)) {
      warned.add(key);
      console.warn('Missing translation key:', key);
    }
    return key;
  }
  if (import.meta.env?.DEV && !warned.has(key)) {
    warned.add(key);
    console.warn('Missing translation for', language + ':', key);
  }
  return fallback;
}
