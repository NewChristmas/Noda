import { defineConfig } from '@playwright/test';

// Visual regression: every story, light and dark, against committed baselines (one set per OS: fonts render differently).
export default defineConfig({
  testDir: 'visual',
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  // Missing baselines are written, existing ones are enforced; `npm run test:visual -- -u` updates them.
  updateSnapshots: 'missing',
  // Absolute pixel budget: a ratio of the 1280×720 frame would hide small changes, like a 1px border on a switch; 60 px is above text anti-aliasing noise (~25 px).
  expect: { toHaveScreenshot: { maxDiffPixels: 60 } },
  // Reduced motion: JS-driven animations (Recharts draw-in) render their final frame at once.
  use: { baseURL: 'http://127.0.0.1:6007', browserName: 'chromium', contextOptions: { reducedMotion: 'reduce' } },
  webServer: {
    command: 'npx vite preview --outDir storybook-static --host 127.0.0.1 --port 6007 --strictPort',
    url: 'http://127.0.0.1:6007/index.json',
    reuseExistingServer: !process.env.CI,
  },
});
