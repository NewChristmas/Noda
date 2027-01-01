import { expect, test } from 'vitest';
import { paletteOf, toHex } from './colors';
import { drawExtras } from './extras';
import { browGoal, drawFace } from './face';
import { moods, poseAt, stillPose, type CompanionMood } from './moods';
import { lean, tempers } from './temper';

const names = Object.keys(moods) as CompanionMood[];

test('every mood can be drawn at any moment, with any strength and temper', () => {
  for (const mood of names) {
    for (const temper of Object.values(tempers)) {
      for (const intensity of [0.4, 1, 1.3]) {
        for (let t = 0; t < 8; t += 0.37) {
          const pose = lean(poseAt(mood, t, intensity), temper);
          const drawing = drawFace(pose, { shape: 'square', face: 'full', browScale: 1 });
          const text = JSON.stringify(drawing) + drawExtras(pose, t, drawing.right.at, '#7cc8ff');
          expect(text, `${mood} at ${t}`).not.toMatch(/NaN|Infinity|null/);
        }
      }
    }
  }
});

test('the still pictures of the moods differ', () => {
  const drawings = names.map((mood) => JSON.stringify(stillPose(mood, 1)));
  expect(new Set(drawings).size).toBe(names.length);
});

test('a face is never changed by drawing it', () => {
  const before = JSON.stringify(stillPose('happy', 1));
  poseAt('happy', 1, 1.3).browY = 99;
  expect(JSON.stringify(stillPose('happy', 1))).toBe(before);
});

test('worry lifts the inner ends of the brows, anger drops them', () => {
  const [innerOfWorry, , tailOfWorry] = browGoal(stillPose('worried', 1), 1);
  const [innerOfAnger, , tailOfAnger] = browGoal(stillPose('angry', 1), 1);
  expect(innerOfWorry[1]).toBeLessThan(tailOfWorry[1]);
  expect(innerOfAnger[1]).toBeGreaterThan(tailOfAnger[1]);
});

test('colours: short and long hex, a fallback, white ink on a dark body', () => {
  expect(toHex('#abc')).toBe('#aabbcc');
  expect(toHex('#7CC8FF')).toBe('#7CC8FF');
  expect(toHex('red" onload="')).toBe('#7cc8ff');
  expect(paletteOf('#1d1d21').ink).toBe('#ffffff');
  expect(paletteOf('#7cc8ff').ink).not.toBe('#ffffff');
});
