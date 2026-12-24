import { defineConfig, mergeConfig } from 'vitest/config';
import { loadEnv } from 'vite';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import viteConfig from './vite.config.ts';

// Every story is a test: it must render without errors and pass axe (a11y) checks, in a real browser.
// Chromium by default; `npm run test:webkit` and `npm run test:firefox` set STORYBOOK_BROWSER.
// `loadEnv` instead of `process.env`: the repository has no Node types.
const browser = (loadEnv('test', '.', 'STORYBOOK_').STORYBOOK_BROWSER ?? 'chromium') as
  | 'chromium'
  | 'webkit'
  | 'firefox';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      // Story files share one Chromium. With a file per core (10 on a MacBook) focus, keyboard and
      // exit-animation checks miss their timing now and then; 4 at a time is ~15 s slower and steady.
      maxWorkers: 4,
      projects: [
        // Pure-function tests for the docs kit (no browser).
        { test: { name: 'unit', include: ['.storybook/**/*.test.ts', 'src/**/*.test.ts'] } },
        {
          extends: true,
          plugins: [storybookTest()],
          test: {
            name: 'storybook',
            browser: { enabled: true, headless: true, provider: playwright({}), instances: [{ browser }] },
          },
        },
      ],
    },
  }),
);
