import { describe, expect, it } from 'vitest';
import { coveredBy } from './bottomBar';

const bar = (top: number, height: number, left = 0, width = 390) => ({
  top,
  bottom: top + height,
  left,
  right: left + width,
  height,
});
const toast = { left: 16, right: 374 };

describe('coveredBy', () => {
  it('counts a bar at the bottom edge', () => expect(coveredBy(bar(716, 84), toast, 800, 74)).toBe(84));
  it('counts a bar that is still sliding in', () => expect(coveredBy(bar(790, 84), toast, 800, 74)).toBe(84));
  it('clears a bar a little above the edge', () => expect(coveredBy(bar(680, 84), toast, 800, 74)).toBe(120));
  it('skips a bar high on the page', () => expect(coveredBy(bar(300, 84), toast, 800, 74)).toBe(0));
  it('skips a bar beside the toast', () => expect(coveredBy(bar(716, 84, 400), toast, 800, 74)).toBe(0));
  it('skips a hidden bar', () => expect(coveredBy(bar(0, 0, 0, 0), toast, 800, 74)).toBe(0));
});
