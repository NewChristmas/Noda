import { createElement, lazy } from 'react';
import { describe, expect, it } from 'vitest';
import { isPart } from './isPart';

const Part = () => null;
const Other = () => null;

describe('isPart', () => {
  it('matches an element of the part only', () => {
    expect(isPart(createElement(Part), Part)).toBe(true);
    expect(isPart(createElement(Other), Part)).toBe(false);
    expect(isPart('text', Part)).toBe(false);
  });

  it('matches a part that arrives as a lazy reference, as from a Server Component', async () => {
    const Lazy = lazy(async () => ({ default: Part }));
    const element = createElement(Lazy);
    // Still loading: suspends, like rendering the component would.
    expect(() => isPart(element, Part)).toThrow();
    await Promise.resolve().then(() => {});
    await new Promise((done) => setTimeout(done));
    expect(isPart(element, Part)).toBe(true);
    expect(isPart(element, Other)).toBe(false);
  });
});
