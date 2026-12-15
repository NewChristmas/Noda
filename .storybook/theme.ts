import { create } from 'storybook/theming';

// Storybook's own UI uses the Noda neutral ramp and the black accent, so the shell does not read as a second brand.
// It follows the OS light/dark setting;
// component canvases follow the Theme toolbar switch (data-theme).
const shared = {
  brandTitle: 'Noda UI',
  fontBase: '"Inter", ui-sans-serif, system-ui, sans-serif',
  fontCode: '"Google Sans Code", ui-monospace, monospace',
  colorPrimary: '#171717',
  colorSecondary: '#171717',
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
  barSelectedColor: '#171717',
});

export const dark = create({
  ...shared,
  base: 'dark',
  // Selection is a raised neutral step, white text stays readable on it (10.4:1).
  colorPrimary: '#f5f5f5',
  colorSecondary: '#404040',
  appBg: '#0a0a0a',
  appContentBg: '#0a0a0a',
  appPreviewBg: '#0a0a0a',
  appBorderColor: '#262626',
  textColor: '#f5f5f5',
  textMutedColor: '#a3a3a3',
  barBg: '#0a0a0a',
  barTextColor: '#d4d4d4',
  barSelectedColor: '#f5f5f5',
});

export const systemTheme = () => (window.matchMedia('(prefers-color-scheme: dark)').matches ? dark : light);
