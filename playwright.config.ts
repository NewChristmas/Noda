import { defineConfig } from '@playwright/test';

// Visual regression: every story, light and dark.
// Locally the baselines are your own: the first run records them, git ignores them (fonts render differently on every machine).
// On a pull request (.github/workflows/visual.yml) VISUAL_BASE points at the Storybook of the base branch: every test takes
// its own reference from it, so baselines never go stale and nothing has to be committed.
const base = process.env.VISUAL_BASE;
const storybook = process.env.STORYBOOK_DIR ?? 'storybook-static';

const serve = (dir: string, port: number, flags = '') => ({
  command: `npx vite preview --outDir ${dir} --host 127.0.0.1 --port ${port} --strictPort ${flags}`,
  url: `http://127.0.0.1:${port}/index.json`,
  reuseExistingServer: !process.env.CI,
});

export default defineConfig({
  testDir: 'visual',
  fullyParallel: true,
  ...(base
    ? {
        snapshotPathTemplate: 'node_modules/.cache/visual-base/{arg}{ext}',
        reporter: [['dot'], ['blob'], ['json', { outputFile: process.env.VISUAL_RESULTS ?? 'visual-results.json' }]],
      }
    : { reporter: [['list'], ['html', { open: 'never' }]] }),
  // Missing baselines are written, existing ones are enforced; `npm run test:visual -- -u` updates them.
  updateSnapshots: 'missing',
  // Absolute pixel budget: a ratio of the 1280×720 frame would hide small changes, like a 1px border on a switch; 60 px is above text anti-aliasing noise (~25 px).
  // The same machine takes both sides on a pull request, so a much smaller color difference counts there: a paler text or
  // a slightly darker background passes the default threshold (0.2) unnoticed.
  // A pull request compares pages that have already settled, so waiting the default 5 s for a match only slows every real
  // difference down: when a token changes, hundreds of stories differ and the job runs out of time.
  expect: {
    ...(base && { timeout: 2_000 }),
    toHaveScreenshot: { maxDiffPixels: 60, ...(base && { threshold: 0.03 }) },
  },
  // Reduced motion: JS-driven animations (Recharts draw-in) render their final frame at once.
  use: { baseURL: 'http://127.0.0.1:6007', browserName: 'chromium', contextOptions: { reducedMotion: 'reduce' } },
  // Since 8.4 Vite refuses a second preview of one project. This one shows another folder, so they don't get in each other's way.
  webServer: [serve(storybook, 6007), ...(base ? [serve(base, 6008, '--bypass-lock')] : [])],
});
