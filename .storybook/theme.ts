import { create } from 'storybook/theming';

// Docs look after the HeroUI Pro Storybook. Storybook's own UI follows the OS light/dark setting;
// component canvases follow the Theme toolbar switch (data-theme).
const shared = {
  brandTitle: 'Noda UI',
  fontBase: '"Inter", ui-sans-serif, system-ui, sans-serif',
  fontCode: '"Google Sans Code", ui-monospace, monospace',
  colorPrimary: '#0071c3',
  colorSecondary: '#0071c3',
  appBorderRadius: 16,
  inputBorderRadius: 12,
};

export const light = create({
  ...shared,
  base: 'light',
  appBg: '#fafafa',
  appContentBg: '#f5f5f5',
  appPreviewBg: '#f5f5f5',
  appBorderColor: '#e5e5e5',
  textColor: '#171717',
  textMutedColor: '#737373',
  barBg: '#f5f5f5',
  barTextColor: '#525252',
  barSelectedColor: '#0071c3',
});

export const dark = create({
  ...shared,
  base: 'dark',
  colorSecondary: '#2f98e8',
  appBg: '#0f172a',
  appContentBg: '#0f172a',
  appPreviewBg: '#0f172a',
  appBorderColor: '#1e293b',
  textColor: '#f1f5f9',
  textMutedColor: '#94a3b8',
  barBg: '#0f172a',
  barTextColor: '#cbd5e1',
  barSelectedColor: '#2f98e8',
});

export const systemTheme = () => (window.matchMedia('(prefers-color-scheme: dark)').matches ? dark : light);
