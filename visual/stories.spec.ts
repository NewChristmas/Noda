import { existsSync, readFileSync } from 'node:fs';
import { expect, type Page, type TestInfo, test } from '@playwright/test';

// Built Storybook index: run `npm run build-storybook` first.
const index = JSON.parse(readFileSync(`${process.env.STORYBOOK_DIR ?? 'storybook-static'}/index.json`, 'utf8')) as {
  entries: Record<string, { id: string; type: string; tags?: string[] }>;
};
// Stories tagged `skip-visual` depend on the network (map tiles) and have no stable snapshot.
// VISUAL_SHARD "2/4" takes every fourth story by its id, so both sides of a comparison get the same ones even when their
// lists differ (Playwright's own --shard splits by position).
const [shard, shards] = (process.env.VISUAL_SHARD ?? '1/1').split('/').map(Number);
const hash = (id: string) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
// Interaction stories repeat the look of the others and end on a focus ring or a closing overlay that differs from run to
// run; `npm test` checks them. A pull request comparison leaves them out.
const compared = (id: string) => !process.env.VISUAL_SNAPSHOTS || !id.endsWith('-interaction');
const stories = Object.values(index.entries).filter(
  (e) => e.type === 'story' && !e.tags?.includes('skip-visual') && compared(e.id) && hash(e.id) % shards === shard - 1,
);
const docs = Object.values(index.entries).filter((e) => e.type === 'docs');

async function shoot(page: Page, info: TestInfo, id: string, theme: string, name: string) {
  await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:${theme}`);
  // Toasts, dialogs and other overlays render outside #storybook-root.
  await page
    .locator('#storybook-root > :visible, [data-react-aria-top-layer] > :visible, [role$="dialog"]:visible')
    .first()
    .waitFor();
  // A story with a play function clicks and types first: take the picture after its last step, not in the middle.
  await page.waitForFunction(() => {
    const { __STORYBOOK_PREVIEW__: preview } = window as unknown as {
      __STORYBOOK_PREVIEW__?: { currentRender?: { phase?: string } };
    };
    return ['finished', 'errored', 'aborted'].includes(preview?.currentRender?.phase ?? '');
  });
  // Fonts, images and one-time layout effects (scroll to the last message, fit to width) have to finish: a screenshot
  // taken a moment too early on one side looks like a change.
  await page.waitForFunction(
    () => document.fonts.status === 'loaded' && [...document.images].every((image) => image.complete),
  );
  await page.waitForTimeout(200);
  // A story the base branch doesn't have: nothing to compare with, so put its screenshot in the report to look at.
  if (process.env.VISUAL_SNAPSHOTS && !existsSync(info.snapshotPath(name, { kind: 'screenshot' }))) {
    info.annotations.push({ type: 'new' });
    await info.attach(name, {
      body: await page.screenshot({ animations: 'disabled', caret: 'hide' }),
      contentType: 'image/png',
    });
  }
  await expect(page).toHaveScreenshot(name, { animations: 'disabled', caret: 'hide' });
}

for (const theme of ['light', 'dark']) {
  for (const { id } of stories) {
    test(`${id} ${theme}`, ({ page }, info) => shoot(page, info, id, theme, `${id}-${theme}.png`));
  }
}

// The main example and the edge cases of every component on a small phone.
test.describe('narrow', () => {
  test.use({ viewport: { width: 320, height: 640 } });
  for (const { id } of stories.filter((s) => /--(playground|edge-cases)$/.test(s.id))) {
    test(`${id} 320px`, ({ page }, info) => shoot(page, info, id, 'light', `${id}-320px.png`));
  }
});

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
