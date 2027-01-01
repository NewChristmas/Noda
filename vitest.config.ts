import { defineConfig, mergeConfig } from 'vitest/config';
import { loadEnv } from 'vite';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import viteConfig from './vite.config.ts';

// Every story is a test: it must render without errors and pass axe (a11y) checks, in a real browser.
// Chromium by default; `npm run test:webkit` and `npm run test:firefox` set STORYBOOK_BROWSER.
// `loadEnv` instead of `process.env`: the repository has no Node types.
const env = loadEnv('test', '.', 'STORYBOOK_');
const browser = (env.STORYBOOK_BROWSER ?? 'chromium') as 'chromium' | 'webkit' | 'firefox';
// `npm run test:motion`: the system setting "reduce motion" is on, and .storybook/reduced-motion.ts watches for movement.
const contextOptions = env.STORYBOOK_MOTION === 'reduce' ? { reducedMotion: 'reduce' as const } : {};

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      // Story files share one Chromium. With a file per core (10 on a MacBook) focus, keyboard and
      // exit-animation checks miss their timing now and then; 4 at a time is ~15 s slower and steady.
      // WebKit draws on the processor: with 4 pages at once some of them got no frame for seconds. Two are not slower.
      maxWorkers: browser === 'webkit' ? 2 : 4,
      projects: [
        // Pure-function tests for the docs kit (no browser).
        // `css`: without it Vitest hands out empty stylesheets, and the contrast test reads tokens.css.
        { test: { name: 'unit', css: true, include: ['.storybook/**/*.test.ts', 'src/**/*.test.ts'] } },
        {
          extends: true,
          plugins: [storybookTest()],
          test: {
            name: 'storybook',
            // Room for several waits of `asyncUtilTimeout` (.storybook/preview.tsx) in one story.
            testTimeout: 60_000,
            browser: {
              enabled: true,
              headless: true,
              provider: playwright({ contextOptions }),
              instances: [{ browser }],
            },
          },
        },
        // Gestures with a real finger on a phone screen. Only Chromium takes touches from a test.
        // `npm test` runs them in a second pass, one file at a time: next to other busy files a tap,
        // a long press or a pinch misses its timing now and then.
        {
          extends: true,
          test: {
            name: 'touch',
            // As for stories: a busy browser may draw no frame for seconds, and a test waits for several of them.
            testTimeout: 60_000,
            // `expect.poll` waits as long as `waitFor` in stories (asyncUtilTimeout), not one second.
            expect: { poll: { timeout: 15_000 } },
            include: ['src/**/*.touch.test.tsx'],
            setupFiles: ['.storybook/stories.setup.ts'],
            browser: {
              enabled: true,
              headless: true,
              provider: playwright({ contextOptions: { hasTouch: true, isMobile: true } }),
              instances: [{ browser: 'chromium', viewport: { width: 390, height: 844 } }],
            },
          },
        },
        // High contrast mode (Windows "Contrast themes"): what a control loses there, by its computed colors.
        // Playwright's Firefox and WebKit don't imitate the mode, so Chromium only.
        {
          extends: true,
          test: {
            name: 'contrast',
            include: ['src/**/*.contrast.test.tsx'],
            setupFiles: ['.storybook/stories.setup.ts'],
            browser: {
              enabled: true,
              headless: true,
              provider: playwright({ contextOptions: { forcedColors: 'active' } }),
              instances: [{ browser: 'chromium' }],
            },
          },
        },
      ],
    },
  }),
);
