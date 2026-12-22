import type { Preview } from '@storybook/react-vite';
import { Primary, Stories, Title } from '@storybook/addon-docs/blocks';
import { NodaDocsContainer } from './container';
import '../src/styles/index.css';
import './docs.css';
import { LocaleProvider } from '../src/components/LocaleProvider/LocaleProvider';
import { TooltipProvider } from '../src/components/Tooltip/Tooltip';
import { ru } from '../src/locales/ru';

// Rule 1: nothing in a story navigates or reloads. One capture-phase guard instead of per-example handlers.
if (typeof document !== 'undefined') {
  document.addEventListener(
    'click',
    (e) => {
      if ((e.target as Element | null)?.closest?.('a[href]:not([data-doc-link])')) e.preventDefault(); // docs links opt out
    },
    true,
  );
  document.addEventListener('submit', (e) => e.preventDefault(), true);
}

const preview: Preview = {
  // Every component gets a docs page: title, main example, then all stories with their code.
  tags: ['autodocs'],
  globalTypes: {
    theme: {
      description: 'Semantic mode',
      toolbar: {
        title: 'Theme',
        icon: 'sun',
        items: [
          { value: 'light', icon: 'sun', title: 'Light' },
          { value: 'dark', icon: 'moon', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
    shape: {
      description: 'Shape mode',
      toolbar: { title: 'Shape', items: ['default', 'sharp', 'rounded', 'pill'], dynamicTitle: true },
    },
    // Not set by default: stories run without a provider, as in an app that doesn't translate.
    locale: {
      description: 'Language of the built-in texts',
      toolbar: {
        title: 'Language',
        icon: 'globe',
        items: [
          { value: 'en', title: 'English' },
          { value: 'ru', title: 'Русский' },
        ],
        dynamicTitle: true,
      },
    },
  },
  // Light by default; the Theme switch in the toolbar drives the whole site.
  initialGlobals: { theme: 'light', shape: 'default' },
  decorators: [
    (Story, { globals }) => {
      // Theme and shape live on <html> so portalled overlays (tooltips, popovers) follow them too.
      document.documentElement.dataset.theme = globals.theme;
      document.documentElement.dataset.shape = globals.shape;
      const story = (
        <TooltipProvider>
          <Story />
        </TooltipProvider>
      );
      return globals.locale === 'ru' ? (
        <LocaleProvider locale="ru-RU" messages={ru}>
          {story}
        </LocaleProvider>
      ) : (
        story
      );
    },
  ],
  parameters: {
    layout: 'centered',
    // Reading order: start, foundations, patterns, then components by purpose.
    options: {
      storySort: {
        order: [
          'Getting started',
          'Foundations',
          ['Colors', 'Typography', 'Spacing and radius', 'Elevation', 'Shape', 'Motion'],
          'Patterns',
          '*',
        ],
      },
    },
    // axe violations fail the story tests (npm test).
    a11y: { test: 'error' },
    docs: {
      // Docs colors come from Noda tokens (docs.css); the container switches the Storybook docs theme with the Theme toggle.
      container: NodaDocsContainer,
      page: () => (
        <>
          <Title />
          <Primary />
          <Stories />
        </>
      ),
    },
  },
};
export default preview;
