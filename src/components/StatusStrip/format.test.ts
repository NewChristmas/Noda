import { expect, test } from 'vitest';
import { formatResponseTime, formatUptime } from './format';

test('a failure never rounds up to 100%', () => {
  expect(formatUptime(0.99996, 'en-US')).toBe('99.99%');
  expect(formatUptime(1, 'en-US')).toBe('100%');
  expect(formatUptime(0, 'en-US')).toBe('0%');
});

test('exact shares keep their digits', () => {
  for (const [share, text] of [
    [0.57, '57%'],
    [0.9998, '99.98%'],
    [0.29, '29%'],
    [0.9999, '99.99%'],
  ] as const)
    expect(formatUptime(share, 'en-US')).toBe(text);
});

test('the response time switches to seconds', () => {
  expect(formatResponseTime(240.4, 'en-US')).toBe('240 ms');
  expect(formatResponseTime(999.6, 'en-US')).toBe('1 sec');
  expect(formatResponseTime(1420, 'en-US')).toBe('1.4 sec');
});
