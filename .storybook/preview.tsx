import type { Preview } from '@storybook/react-vite';
import { Primary, Stories, Title } from '@storybook/addon-docs/blocks';
import { configure } from 'storybook/test';
import { exceptions } from './a11y-exceptions';
import { NodaDocsContainer } from './container';
import { watchMotion } from './reduced-motion';
import { checkTargets } from './targets';
import '../src/styles/index.css';
import './docs.css';
import { LocaleProvider } from '../src/components/LocaleProvider/LocaleProvider';
import { TooltipProvider } from '../src/components/Tooltip/Tooltip';
import { ru } from '../src/locales/ru';

// `waitFor` and `findBy…` give up after a second by default. On a busy CI runner a page sometimes draws nothing for several
// seconds (5.4 s was seen in Safari), while its timers go on: no scroll event comes and no animation ends until the next frame,
// so a dialog stays open and `data-scrolled` is late. Don't pass a shorter `timeout` in a story: a wait ends as soon as it can.
configure({ asyncUtilTimeout: 15000 });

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

// `npm run test:motion` runs the stories with reduced motion on: here movement is the only thing checked, axe has its own runs.
const isMotionRun = import.meta.env.STORYBOOK_MOTION === 'reduce';
// The size of a zone doesn't depend on the engine, so one is enough. Not in Storybook itself: there the check would scroll the page.
const isTargetRun =
  !isMotionRun &&
  import.meta.env.MODE === 'test' &&
  typeof navigator !== 'undefined' &&
  /Chrome/.test(navigator.userAgent);
let motionWatch: ReturnType<typeof watchMotion> | undefined;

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
  // `npm run test:dark` sets STORYBOOK_THEME=dark, so every story and its axe check also run in the dark theme.
  initialGlobals: { theme: import.meta.env.STORYBOOK_THEME ?? 'light', shape: 'default' },
  beforeEach: (context) => {
    if (isMotionRun) motionWatch = watchMotion();
    const off = exceptions[context.id.split('--')[0]] ?? [];
    const a11y = context.parameters.a11y;
    context.parameters = {
      ...context.parameters,
      a11y: {
        ...a11y,
        config: {
          ...a11y?.config,
          rules: [
            // The name of an option or a menu item is its label; its description and shortcut are read through
            // aria-describedby. axe wants every visible word in the name, so it skips these two roles.
            { id: 'label-content-name-mismatch', selector: ':not([role=option], [role^=menuitem])' },
            ...off.map((id) => ({ id, enabled: false })),
            ...(a11y?.config?.rules ?? []),
          ],
        },
      },
    };
  },
  afterEach: async () => {
    const moved = await motionWatch?.stop();
    motionWatch = undefined;
    if (moved?.length) throw new Error(`Moves with reduced motion on:\n${moved.join('\n')}`);
    if (isTargetRun) await checkTargets();
  },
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
          'Choosing a component',
          'Foundations',
          ['Colors', 'Typography', 'Spacing and radius', 'Layout', 'Elevation', 'Shape', 'Motion', 'Gestures'],
          'Patterns',
          // By name, “10” would come right after “1”.
          ['Principles', '*', '10 Error pages'],
          '*',
        ],
      },
    },
    // axe violations fail the story tests (npm test).
    a11y: { test: isMotionRun ? 'off' : 'error' },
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
