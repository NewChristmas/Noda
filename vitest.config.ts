import { defineConfig, mergeConfig } from 'vitest/config';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import viteConfig from './vite.config.ts';

// Every story is a test: it must render without errors and pass axe (a11y) checks, in a real Chromium.
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      projects: [
        // Pure-function tests for the docs kit (no browser).
        { test: { name: 'unit', include: ['.storybook/**/*.test.ts', 'src/**/*.test.ts'] } },
        {
          extends: true,
          plugins: [storybookTest()],
          test: {
            name: 'storybook',
            browser: { enabled: true, headless: true, provider: playwright({}), instances: [{ browser: 'chromium' }] },
          },
        },
      ],
    },
  }),
);
