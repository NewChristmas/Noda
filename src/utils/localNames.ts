const isEnglish = (locale: string) => /^en\b/i.test(locale);

/**
 * Names of countries or currencies in the app's language, from the browser's own data: `name('RU')` → "Россия".
 * Null without a locale and in English, where the names written in the library stay.
 */
export function localNames(type: 'region' | 'currency', locale?: string) {
  if (!locale || isEnglish(locale)) return null;
  const names = new Intl.DisplayNames(locale, { type, fallback: 'none' });
  return (code: string, fallback = code) => {
    let name: string | undefined;
    try {
      name = names.of(code);
    } catch {
      // Not an ISO code, e.g. a ticker.
    }
    return name ? name[0].toLocaleUpperCase(locale) + name.slice(1) : fallback;
  };
}
