import { expect, test } from 'vitest';
import { fitPeaks, peaksOf } from './peaks';

test('fitPeaks keeps the loudest peak of each bar', () => {
  expect(fitPeaks([0.1, 0.9, 0.2, 0.3], 2)).toEqual([0.9, 0.3]);
  expect(fitPeaks([0.1, 0.9], 2)).toEqual([0.1, 0.9]);
});

test('fitPeaks draws points between the peaks when there are more bars', () => {
  expect(fitPeaks([0, 1], 3)).toEqual([0, 0.5, 1]);
  expect(fitPeaks([0.4], 3)).toEqual([0.4, 0.4, 0.4]);
});

test('fitPeaks takes an empty list and wrong numbers', () => {
  expect(fitPeaks([], 2)).toEqual([0, 0]);
  expect(fitPeaks([-1, 3, Number.NaN], 3)).toEqual([0, 1, 0]);
  expect(fitPeaks([1], 0)).toEqual([]);
});

test('peaksOf measures against the loudest part', () => {
  expect(peaksOf(new Float32Array([0.1, -0.2, 0.4, 0]), 2)).toEqual([0.5, 1]);
  expect(peaksOf(new Float32Array(4), 2)).toEqual([0, 0]);
  expect(peaksOf(new Float32Array([0.5]), 2)).toEqual([0, 1]);
});
