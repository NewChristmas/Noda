import { composeStories } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import * as button from '../components/Button/Button.stories';
import * as calendar from '../components/Calendar/Calendar.stories';
import * as dateStrip from '../components/DateStrip/DateStrip.stories';
import * as checkbox from '../components/Checkbox/Checkbox.stories';
import * as chip from '../components/Chip/Chip.stories';
import * as lanes from '../components/Lanes/Lanes.stories';
import * as listView from '../components/ListView/ListView.stories';
import * as menu from '../components/Menu/Menu.stories';
import * as pagination from '../components/Pagination/Pagination.stories';
import * as radio from '../components/Radio/Radio.stories';
import * as segmented from '../components/SegmentedControl/SegmentedControl.stories';
import * as select from '../components/Select/Select.stories';
import * as separator from '../components/Separator/Separator.stories';
import * as sidebar from '../components/Sidebar/Sidebar.stories';
import * as slider from '../components/Slider/Slider.stories';
import * as liveStatus from '../components/LiveStatus/LiveStatus.stories';
import * as statusStrip from '../components/StatusStrip/StatusStrip.stories';
import * as switches from '../components/Switch/Switch.stories';
import * as tabs from '../components/Tabs/Tabs.stories';
import * as textField from '../components/TextField/TextField.stories';
import * as toggle from '../components/ToggleButton/ToggleButton.stories';

/** The user's own colors, as this browser paints them. */
const colors: Record<string, string> = {};
beforeAll(() => {
  const probe = document.body.appendChild(document.createElement('i'));
  for (const name of ['Canvas', 'CanvasText', 'Highlight', 'HighlightText']) {
    probe.style.color = name;
    colors[name] = getComputedStyle(probe).color;
  }
  probe.remove();
});
afterEach(() => {
  document.activeElement instanceof HTMLElement && document.activeElement.blur();
});

const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const one = (selector: string) => {
  const found = document.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`Nothing matches ${selector}`);
  return found;
};
/** Transitions run in this mode too: a color is read when they are over. */
const settled = () =>
  Promise.all(
    document
      .getAnimations()
      .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
      .map((a) => a.finished.catch(() => {})),
  );

const isSeen = (color: string) => color !== colors.Canvas && !/^rgba\(.*, 0\)$|\/ 0\)$/.test(color);
/** A fill, a border or an outline that differs from the page. */
const hasEdge = (el: Element) => {
  const s = getComputedStyle(el);
  return (
    isSeen(s.backgroundColor) ||
    (s.borderTopStyle !== 'none' && Number.parseFloat(s.borderTopWidth) > 0 && isSeen(s.borderTopColor)) ||
    (s.outlineStyle !== 'none' && Number.parseFloat(s.outlineWidth) > 0 && isSeen(s.outlineColor))
  );
};
/** Marked with the highlight color: filled with it, or in a 2 px frame. The mark can be a part of the element. */
const isMarked = (el: Element) =>
  [el, ...el.querySelectorAll('*')].some((part) => {
    const s = getComputedStyle(part);
    return (
      part.checkVisibility({ opacityProperty: true }) &&
      (s.backgroundColor === colors.Highlight ||
        (s.outlineStyle === 'solid' && s.outlineWidth === '2px' && s.outlineColor === colors.Highlight))
    );
  });
/** Text on the highlight color has its own color and no page-colored box behind it. */
const isReadable = (el: Element) => {
  const s = getComputedStyle(el);
  return s.color === colors.HighlightText && s.forcedColorAdjust === 'none';
};

type Stories = Record<string, ComponentType & { run: () => Promise<void> }>;
const story = (file: object, name = 'Playground') =>
  (composeStories(file as Parameters<typeof composeStories>[0]) as unknown as Stories)[name];

test('the mode is on', () => {
  expect(matchMedia('(forced-colors: active)').matches).toBe(true);
});

describe('a control without a border has an edge', () => {
  test('buttons, except ghost', async () => {
    await story(button, 'AllVariants').run();
    const invisible = all('button').filter((b) => !hasEdge(b) && !b.className.includes('data-hovered:bg-state-hover'));
    expect(invisible.map((b) => b.className)).toEqual([]);
  });
  test('chips', async () => {
    await story(chip, 'AllColors').run();
    expect(all('[class*="shape-chip-container"]').length).toBeGreaterThan(20);
    expect(all('[class*="shape-chip-container"]').every(hasEdge)).toBe(true);
  });
  test('switch, on and off', async () => {
    await story(switches, 'AllStates').run();
    expect(all('[class*="shape-switch-track"]').every(hasEdge)).toBe(true);
    expect(all('[class*="shape-switch-track"]:not([data-disabled] *) > span').every((el) => el.offsetWidth > 0)).toBe(
      true,
    );
  });
  test('slider track', async () => {
    await story(slider).run();
    expect(all('[class*="shape-slider-track"]').every(hasEdge)).toBe(true);
  });
  test('filled field', async () => {
    await story(select, 'Filled').run();
    expect(hasEdge(one('button'))).toBe(true);
  });
  test('open popover', async () => {
    await story(select, 'Open').run();
    expect(all('[data-trigger="Select"], [data-trigger="Select"] *').some(hasEdge)).toBe(true);
  });
});

describe('the selected one is marked, its neighbours are not', () => {
  const cases: [string, object, string, string, string][] = [
    ['tab', tabs, 'AllVariants', '[role=tab][data-selected]', '[role=tab]:not([data-selected])'],
    ['segment', segmented, 'AllVariants', 'label[data-selected]', 'label:not([data-selected])'],
    [
      'checkbox',
      checkbox,
      'AllStates',
      'label[data-selected]:not([data-disabled])',
      'label:not([data-selected], [data-indeterminate])',
    ],
    ['radio', radio, 'AllStates', 'label[data-selected]:not([data-disabled])', 'label:not([data-selected])'],
    ['switch', switches, 'AllStates', 'label[data-selected]:not([data-disabled])', 'label:not([data-selected])'],
    [
      'toggle button',
      toggle,
      'AllVariants',
      'button[data-selected]:not([data-disabled])',
      'button:not([data-selected])',
    ],
    ['day', calendar, 'Single', '[role=button][data-selected]', '[role=button]:not([data-selected])'],
    ['day of a strip', dateStrip, 'Playground', '[role=button][data-selected]', '[role=button]:not([data-selected])'],
    ['page', pagination, 'Playground', '[aria-current]', 'li button:not([aria-current])'],
    ['list row', listView, 'Playground', '[role=row][data-selected]', '[role=row]:not([data-selected])'],
    ['sidebar item', sidebar, 'Playground', 'a[aria-current]', 'a:not([aria-current], :has([class*="shape-badge"]))'],
    ['option', select, 'Open', '[role=option][data-selected]', '[role=option]:not([data-selected])'],
  ];
  test.each(cases)('%s', async (_, file, name, selected, others) => {
    await story(file, name).run();
    await settled();
    expect(all(selected).length).toBeGreaterThan(0);
    expect(all(others).length).toBeGreaterThan(0);
    expect(
      all(selected)
        .filter((el) => !isMarked(el))
        .map((el) => el.outerHTML.slice(0, 200)),
    ).toEqual([]);
    expect(
      all(others)
        .filter((el) => el !== document.activeElement && !el.hasAttribute('data-focus-visible') && isMarked(el))
        .map((el) => el.outerHTML.slice(0, 200)),
    ).toEqual([]);
  });
});

test('text on a solid fill is readable', async () => {
  await story(button).run();
  await settled();
  expect(getComputedStyle(one('button')).backgroundColor).toBe(colors.Highlight);
  expect(isReadable(one('button'))).toBe(true);
});

test('a focused menu item is filled and readable', async () => {
  await story(menu, 'Actions').run();
  await userEvent.keyboard('{ArrowDown}');
  await expect.poll(() => all('[role=menuitem][data-focused]').length).toBe(1);
  await settled();
  const item = one('[role=menuitem][data-focused]');
  expect(isMarked(item)).toBe(true);
  expect(isReadable(item)).toBe(true);
  expect(isReadable(item.querySelector('[slot=label]')!)).toBe(true);
});

describe('keyboard focus is a 2 px outline', () => {
  const cases: [string, object, string][] = [
    ['button', button, 'Playground'],
    ['text field', textField, 'Playground'],
    ['select', select, 'Playground'],
    ['checkbox', checkbox, 'Playground'],
    ['radio', radio, 'Playground'],
    ['switch', switches, 'Playground'],
    ['slider', slider, 'Playground'],
    ['tab', tabs, 'Playground'],
    ['segment', segmented, 'Playground'],
    ['toggle button', toggle, 'Playground'],
    ['page', pagination, 'Playground'],
    ['day', calendar, 'Playground'],
    ['day of a strip', dateStrip, 'Playground'],
    ['pill of the current step', liveStatus, 'Playground'],
    ['bars over time', statusStrip, 'Playground'],
    ['work on a time axis', lanes, 'Playground'],
    ['list row', listView, 'Playground'],
  ];
  /** Elements with a focus outline. */
  const rings = () =>
    all('body *').filter((el) => {
      const s = getComputedStyle(el);
      return (
        /focus-ring|field-ring/.test(el.className.toString()) &&
        s.outlineStyle === 'solid' &&
        s.outlineWidth === '2px' &&
        [colors.Highlight, colors.HighlightText].includes(s.outlineColor)
      );
    });
  test.each(cases)('%s', async (_, file, name) => {
    await story(file, name).run();
    expect(rings()).toEqual([]);
    await userEvent.keyboard('{Tab}');
    await expect.poll(() => rings().length).toBeGreaterThan(0);
  });
});

test('a separator is seen in every variant, with content too', async () => {
  const { Variants, WithText } = composeStories(separator);
  await Variants.run();
  const lines = all('hr, [role="separator"]');
  expect(lines).toHaveLength(3);
  for (const line of lines) expect(isSeen(getComputedStyle(line).backgroundColor)).toBe(true);
  await WithText.run();
  const sides = all('div[aria-hidden].h-1');
  expect(sides).toHaveLength(2);
  for (const side of sides) expect(isSeen(getComputedStyle(side).backgroundColor)).toBe(true);
});
