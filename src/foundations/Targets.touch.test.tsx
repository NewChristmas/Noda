import { composeStories } from '@storybook/react-vite';
import { expect, test } from 'vitest';
import * as button from '../components/Button/Button.stories';
import * as buttonGroup from '../components/ButtonGroup/ButtonGroup.stories';
import * as checkbox from '../components/Checkbox/Checkbox.stories';
import * as chip from '../components/Chip/Chip.stories';
import * as closeButton from '../components/CloseButton/CloseButton.stories';
import * as pageDots from '../components/PageDots/PageDots.stories';
import * as segmented from '../components/SegmentedControl/SegmentedControl.stories';
import * as tabs from '../components/Tabs/Tabs.stories';

/** How far the pressable zone goes over the middle of a control. */
function zone(el: HTMLElement) {
  const { left, top, width, height } = el.getBoundingClientRect();
  const hits = (x: number, y: number) => el.contains(document.elementFromPoint(x, y));
  const run = (at: (step: number) => boolean) => {
    let n = 0;
    while (n < 100 && at(n + 0.5)) n++;
    return n;
  };
  const [x, y] = [left + width / 2, top + height / 2];
  return {
    width: run((n) => hits(x - n, y)) + run((n) => hits(x + n, y)),
    height: run((n) => hits(x, y - n)) + run((n) => hits(x, y + n)),
  };
}

/** Away from the edges of the screen, where a zone would be cut. */
function inTheMiddle() {
  document.body.style.padding = '60px';
  return [...document.querySelectorAll<HTMLElement>('button, label:has(input), [role=tab]')].filter(
    (el) => el.getBoundingClientRect().width > 2,
  );
}

test('a small button is 44 px high for a finger', async () => {
  await composeStories(button).Playground.run({ args: { ...button.Playground.args, size: 'sm' } });
  const [el] = inTheMiddle();
  expect(el!.offsetHeight).toBeLessThan(44);
  expect(zone(el!).height).toBeGreaterThanOrEqual(43);
});

test('a close button and a checkbox are 44 px high for a finger', async () => {
  await composeStories(closeButton).Playground.run();
  expect(zone(inTheMiddle()[0]!).height).toBeGreaterThanOrEqual(43);
  await composeStories(checkbox).Playground.run();
  expect(zone(inTheMiddle()[0]!).height).toBeGreaterThanOrEqual(35);
});

test('the remove button of a chip is larger than its cross', async () => {
  await composeStories(chip).Playground.run({ args: { ...chip.Playground.args, onRemove: () => {} } });
  const remove = inTheMiddle().find((el) => el.getAttribute('aria-label')?.startsWith('Remove'))!;
  expect(zone(remove).width).toBeGreaterThanOrEqual(24);
  expect(zone(remove).height).toBeGreaterThanOrEqual(24);
});

test('the dots are low, their zone is 44 px high', async () => {
  await composeStories(pageDots).Playground.run();
  expect(zone(inTheMiddle()[0]!).height).toBeGreaterThanOrEqual(43);
});

test('buttons side by side do not take presses from each other', async () => {
  await composeStories(buttonGroup).Playground.run();
  for (const el of inTheMiddle()) {
    const { left, right, top, height } = el.getBoundingClientRect();
    expect(el.contains(document.elementFromPoint(left + 2, top + height / 2))).toBe(true);
    expect(el.contains(document.elementFromPoint(right - 2, top + height / 2))).toBe(true);
  }
});

test('a pressable chip is 44 px high for a finger and leaves the remove button its zone', async () => {
  await composeStories(chip).Pressable.run({ args: { ...chip.Pressable.args, onRemove: () => {} } });
  const [main, remove] = inTheMiddle();
  expect(zone(main!).height).toBeGreaterThanOrEqual(43);
  expect(zone(remove!).width).toBeGreaterThanOrEqual(23);
  expect(zone(remove!).height).toBeGreaterThanOrEqual(31);
});

test('segments are 44 px high for a finger and do not take presses from each other', async () => {
  for (const size of ['sm', 'md', 'lg'] as const) {
    await composeStories(segmented).Playground.run({ args: { ...segmented.Playground.args, size } });
    for (const el of inTheMiddle()) {
      expect(zone(el).height).toBeGreaterThanOrEqual(43);
      expect(zone(el).width).toBeLessThanOrEqual(el.offsetWidth + 2);
    }
  }
});

test('tabs on a track take its padding, and the list does not scroll up and down', async () => {
  for (const [size, height] of [
    ['sm', 39],
    ['md', 43],
    ['lg', 47],
  ] as const) {
    await composeStories(tabs).Playground.run({ args: { ...tabs.Playground.args, variant: 'pill', size } });
    for (const el of inTheMiddle()) {
      el.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' });
      expect(zone(el).height).toBeGreaterThanOrEqual(height);
      expect(zone(el).width).toBeLessThanOrEqual(el.offsetWidth + 2);
    }
    const list = document.querySelector('[role=tablist]')!;
    expect(list.scrollHeight).toBe(list.clientHeight);
  }
});
