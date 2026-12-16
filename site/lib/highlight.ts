import { codeToHtml } from 'shiki';

/** Server-side highlighting with a light and a dark palette (switched by data-theme in globals.css). */
export function highlight(code: string, lang: string = 'tsx') {
  return codeToHtml(code, { lang, themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: 'light' });
}
