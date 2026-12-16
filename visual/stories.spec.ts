import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// Built Storybook index: run `npm run build-storybook` first.
const index = JSON.parse(readFileSync('storybook-static/index.json', 'utf8')) as {
  entries: Record<string, { id: string; type: string; tags?: string[] }>;
};
// Stories tagged `skip-visual` depend on the network (map tiles) and have no stable snapshot.
const stories = Object.values(index.entries).filter((e) => e.type === 'story' && !e.tags?.includes('skip-visual'));
const docs = Object.values(index.entries).filter((e) => e.type === 'docs');

for (const theme of ['light', 'dark']) {
  for (const { id } of stories) {
    test(`${id} ${theme}`, async ({ page }) => {
      await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:${theme}`);
      // Toasts and other overlays render in React Aria's top layer, outside #storybook-root.
      await page.locator('#storybook-root > :visible, [data-react-aria-top-layer] > :visible').first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      await expect(page).toHaveScreenshot(`${id}-${theme}.png`, { animations: 'disabled', caret: 'hide' });
    });
  }
}

// Every docs page renders without an error (MDX examples use components they must import).
for (const { id } of docs) {
  test(`docs ${id}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`/iframe.html?id=${id}&viewMode=docs`);
    await page.locator('.sbdocs-content').first().waitFor();
    // Let lazy chunks and late errors arrive. Some pages keep the network busy (media, map tiles) and never go idle,
    // so idle is a best effort with its own short limit, not a failure: the error checks below are the test.
    await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {});
    expect(errors).toEqual([]);
    await expect(page.locator('.sb-errordisplay')).toBeHidden();
  });
}
