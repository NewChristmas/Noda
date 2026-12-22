import type { Preview } from '@storybook/react-vite';
import { Primary, Stories, Title } from '@storybook/addon-docs/blocks';
import { knownViolations } from './a11y-known';
import { NodaDocsContainer } from './container';
import '../src/styles/index.css';
import './docs.css';
import { TooltipProvider } from '../src/components/Tooltip/Tooltip';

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
  },
  // Light by default; the Theme switch in the toolbar drives the whole site.
  // `npm run test:dark` sets STORYBOOK_THEME=dark, so every story and its axe check also run in the dark theme.
  initialGlobals: { theme: import.meta.env.STORYBOOK_THEME ?? 'light', shape: 'default' },
  beforeEach: (context) => {
    const known = knownViolations[context.id.split('--')[0]];
    if (!known) return;
    const a11y = context.parameters.a11y;
    context.parameters = {
      ...context.parameters,
      a11y: { ...a11y, config: { ...a11y?.config, rules: known.map((id) => ({ id, enabled: false })) } },
    };
  },
  decorators: [
    (Story, { globals }) => {
      // Theme and shape live on <html> so portalled overlays (tooltips, popovers) follow them too.
      document.documentElement.dataset.theme = globals.theme;
      document.documentElement.dataset.shape = globals.shape;
      return (
        <TooltipProvider>
          <Story />
        </TooltipProvider>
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
