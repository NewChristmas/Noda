import { composeStories } from '@storybook/react-vite';
import { screen } from 'storybook/test';
import { afterEach, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import * as alertDialog from '../components/AlertDialog/AlertDialog.edge.stories';
import * as drawer from '../components/Drawer/Drawer.stories';
import * as modal from '../components/Modal/Modal.edge.stories';
import * as sheet from '../components/Sheet/Sheet.stories';

/**
 * A page at 400 % on a 1280 by 1024 screen has 320 by 256 px left (WCAG 1.4.10). The header and the buttons of a dialog
 * alone may be taller than that, so there it scrolls as a whole.
 */
const dialogs = {
  Modal: composeStories(modal).EdgeCases,
  'Alert Dialog': composeStories(alertDialog).EdgeCases,
  Sheet: composeStories(sheet).AttachedMedium,
  Drawer: composeStories(drawer).Right,
};

afterEach(() => page.viewport(390, 844));

for (const [name, story] of Object.entries(dialogs)) {
  test(`${name}: every button can be reached at 400 %`, async () => {
    await page.viewport(320, 256);
    await story.run();
    const dialog = await screen.findByRole(name === 'Alert Dialog' ? 'alertdialog' : 'dialog');
    // It stands at its place for one frame before it starts to appear.
    const panel = dialog.parentElement!;
    await expect.poll(() => panel.getAnimations().length).toBeGreaterThan(0);
    await Promise.all(panel.getAnimations().map((a) => a.finished));
    const buttons = [...dialog.querySelectorAll('button')].filter((b) => b.getBoundingClientRect().width > 2);
    expect(buttons.length).toBeGreaterThan(1);
    for (const button of buttons) {
      button.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      const { x, y, width, height, top, bottom } = button.getBoundingClientRect();
      expect(top, button.textContent!).toBeGreaterThanOrEqual(0);
      expect(bottom, button.textContent!).toBeLessThanOrEqual(256);
      expect(button.contains(document.elementFromPoint(x + width / 2, y + height / 2)), button.textContent!).toBe(true);
    }
    // The buttons stand after the content, not over it.
    const last = buttons.at(-1)!.getBoundingClientRect();
    const covered = [...dialog.querySelectorAll('p, dt, dd, span')].filter((el) => {
      const r = el.getBoundingClientRect();
      const isButton = el.closest('button') !== null || el.contains(buttons.at(-1)!);
      return !isButton && el.textContent && r.width > 2 && r.bottom > last.top + 2 && r.top < last.bottom - 2;
    });
    expect(covered.map((el) => el.textContent)).toEqual([]);
  });
}
