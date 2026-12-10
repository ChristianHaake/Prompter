import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { LANGUAGES, translations, type TranslationKey } from '../src/i18n/translations';
import { t } from '../src/i18n';
import { store } from '../src/store';

const REFERENCE_LANGUAGE = 'de';
const referenceKeys = Object.keys(translations[REFERENCE_LANGUAGE]) as TranslationKey[];

describe('Translation completeness', () => {
  test('every language provides every translation key', () => {
    for (const { code } of LANGUAGES) {
      const values = translations[code];
      const missing = referenceKeys.filter(key => !(key in values));
      expect(missing, `${code} is missing ${missing.length} keys`).toEqual([]);
      const extra = Object.keys(values).filter(key => !referenceKeys.includes(key as TranslationKey));
      expect(extra, `${code} has unknown keys`).toEqual([]);
    }
  });

  test('no translation is empty or leaks its raw key', () => {
    for (const { code } of LANGUAGES) {
      for (const [key, value] of Object.entries(translations[code])) {
        expect(value.trim(), `${code}/${key} is empty`).not.toBe('');
        expect(value, `${code}/${key} leaks the raw key`).not.toBe(key);
      }
    }
  });

  test('a missing translation falls back to the German text', () => {
    const key = 'editor.intro.title';
    const original = translations.nl[key];
    store.setLanguage('nl');
    try {
      translations.nl[key] = '';
      expect(t(key), 'the German text is used as fallback').toBe(translations.de[key]);
      expect(t(key)).not.toBe('');
    } finally {
      translations.nl[key] = original;
      store.setLanguage('de');
    }
  });

  test('language menu offers the five target locales with native names', () => {
    expect(LANGUAGES.map(language => language.code)).toEqual(['de', 'en', 'fr', 'es', 'nl']);
    expect(LANGUAGES.map(language => language.label)).toEqual([
      'Deutsch',
      'English',
      'Français',
      'Español',
      'Nederlands',
    ]);
  });

  test('language menu in index.html matches the implemented locales', () => {
    const markup = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    const options = [...markup.matchAll(/<option value="([a-z]{2})" lang="\1" aria-label="([^"]+)"[^>]*>([^<]+)<\/option>/g)].map(match => ({
      code: match[1],
      label: match[2].trim(),
    }));
    expect(options).toEqual(LANGUAGES.map(language => ({ code: language.code, label: language.label })));
  });
});
