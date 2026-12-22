import { defineConfig } from '@playwright/test';

// Visual regression: every story, light and dark.
// Locally the baselines are the committed ones (one set per OS: fonts render differently).
// On a pull request (.github/workflows/visual.yml) VISUAL_SNAPSHOTS points at screenshots of the base branch taken by the
// same machine a minute earlier, so they never go stale and nothing has to be committed.
const snapshots = process.env.VISUAL_SNAPSHOTS;
const storybook = process.env.STORYBOOK_DIR ?? 'storybook-static';

export default defineConfig({
  testDir: 'visual',
  fullyParallel: true,
  ...(snapshots
    ? {
        snapshotPathTemplate: `${snapshots}/{arg}{ext}`,
        reporter: [['dot'], ['blob'], ['json', { outputFile: process.env.VISUAL_RESULTS ?? 'visual-results.json' }]],
      }
    : { reporter: [['list'], ['html', { open: 'never' }]] }),
  // Missing baselines are written, existing ones are enforced; `npm run test:visual -- -u` updates them.
  updateSnapshots: 'missing',
  // Absolute pixel budget: a ratio of the 1280×720 frame would hide small changes, like a 1px border on a switch; 60 px is above text anti-aliasing noise (~25 px).
  // The same machine takes both sides on a pull request, so a much smaller color difference counts there: a paler text or
  // a slightly darker background passes the default threshold (0.2) unnoticed.
  expect: { toHaveScreenshot: { maxDiffPixels: 60, ...(snapshots && { threshold: 0.03 }) } },
  // Reduced motion: JS-driven animations (Recharts draw-in) render their final frame at once.
  use: { baseURL: 'http://127.0.0.1:6007', browserName: 'chromium', contextOptions: { reducedMotion: 'reduce' } },
  webServer: {
    command: `npx vite preview --outDir ${storybook} --host 127.0.0.1 --port 6007 --strictPort`,
    url: 'http://127.0.0.1:6007/index.json',
    reuseExistingServer: !process.env.CI,
  },
});
