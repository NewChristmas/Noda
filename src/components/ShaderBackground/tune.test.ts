import { expect, test } from 'vitest';
import { measure, startTune } from './ShaderBackground';

const run = (
  tune: ReturnType<typeof startTune>,
  ms: number,
  frames: number,
  quality: 'auto' | 'high' | 'low' = 'auto',
) => {
  for (let i = 0; i < frames; i++) measure(tune, ms, quality);
  return tune;
};

test('smooth frames keep full quality', () => {
  expect(run(startTune('high'), 16.7, 600)).toMatchObject({ scale: 1, cap: 0 });
  const tune = startTune('auto');
  const start = tune.scale;
  expect(run(tune, 16.7, 600)).toMatchObject({ scale: start, cap: 0 });
});

test('slow frames lower the resolution, then the frame rate', () => {
  const tune = { scale: 1, cap: 0, ema: 0, frames: 0 };
  run(tune, 30, 60);
  expect(tune.scale).toBe(0.75);
  run(tune, 30, 60);
  expect(tune.scale).toBe(0.56);
  run(tune, 30, 60);
  expect(tune.scale).toBe(0.5);
  expect(tune.cap).toBe(0);
  run(tune, 30, 60);
  expect(tune).toMatchObject({ scale: 0.5, cap: 30 });
});

test('high never steps down, low starts light, stalls are ignored', () => {
  expect(run(startTune('high'), 40, 600, 'high')).toMatchObject({ scale: 1, cap: 0 });
  expect(startTune('low')).toMatchObject({ scale: 0.5, cap: 30 });
  expect(run({ scale: 1, cap: 0, ema: 0, frames: 0 }, 500, 600)).toMatchObject({ scale: 1, cap: 0 });
});
