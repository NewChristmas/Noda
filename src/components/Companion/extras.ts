import type { Point } from './face';
import type { Pose } from './pose';

const DROP = 'M0-7C3.5-2 5 .5 5 3A5 5 0 0 1-5 3C-5 .5-3.5-2 0-7Z';
const DROP_PAINT = 'fill="#e9f7ff" stroke="#3d9be0" stroke-width="1.6"';
const SYMBOLS = ['x²', 'π', '∑', '√2', '÷', '∞'];
const PIXEL = 5.2;

/** Pixels of the glasses: `[x, y, width, height]`. */
const FRAME = [
  [-11, -3, 22, 1.6],
  [-9.5, -2, 8.5, 4.5],
  [-8.5, 2.5, 6.5, 1],
  [-7.5, 3.5, 4.5, 1],
  [1, -2, 8.5, 4.5],
  [2, 2.5, 6.5, 1],
  [3, 3.5, 4.5, 1],
];
const GLARE = [-8.5, -6.5, 2, 4].flatMap((x) => [
  [x, -1, 1, 1],
  [x + 1, 0, 1, 1],
]);

const num = (v: number) => v.toFixed(1);
const pixels = (list: number[][], fill: string) =>
  list
    .map(
      ([x, y, w, h]) =>
        `<rect x="${num(x * PIXEL)}" y="${num(y * PIXEL)}" width="${num(w * PIXEL + 0.3)}" height="${num(h * PIXEL + 0.3)}" fill="${fill}"/>`,
    )
    .join('');

/** What flies around the body in the playful moods, as SVG markup. `color` is a checked hex. */
export function drawExtras(p: Pose, t: number, [eyesX, eyesY]: Point, color: string) {
  let out = '';
  if (p.glasses > 0.02) {
    const y = eyesY - 2 - (1 - p.glasses) * 170;
    out += `<g transform="translate(${num(eyesX)} ${num(y)})">${pixels(FRAME, '#101014')}${pixels(GLARE, '#fff')}</g>`;
  }
  if (p.sweat > 0) {
    const k = p.sweat;
    out += `<path d="${DROP}" transform="translate(${num(58 + k * 6)} ${num(-46 + k * k * 62)}) scale(${num(0.8 + k * 0.5)})" opacity="${num(Math.min(1, k * 6, (1 - k) * 6))}" ${DROP_PAINT}/>`;
  }
  if (p.tears > 0) {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const k = (t * 1.5 + i / 3 + (s > 0 ? 0.15 : 0)) % 1;
        const x = eyesX + s * (46 + k * 52);
        const y = eyesY + 4 - Math.sin(k * 2.6) * 26 + k * k * 52;
        out += `<path d="${DROP}" transform="translate(${num(x)} ${num(y)}) rotate(${num(-s * (70 - k * 90))}) scale(${num(1 - k * 0.35)})" opacity="${num(Math.min(1, (1 - k) * 4))}" ${DROP_PAINT}/>`;
      }
    }
  }
  if (p.symbols > 0) {
    SYMBOLS.forEach((symbol, i) => {
      const k = (t * 0.22 + i / 6) % 1;
      const a = -Math.PI * (0.04 + (0.92 * ((i * 5) % 6)) / 5);
      const d = 106 + k * 20;
      out += `<text x="${num(Math.cos(a) * d * 1.06)}" y="${num(Math.sin(a) * d + 6)}" text-anchor="middle" font-size="19" font-weight="600" fill="currentColor" opacity="${num(Math.sin(Math.PI * k) * 0.9)}">${symbol}</text>`;
    });
  }
  if (p.burst > 0) {
    for (let i = 0; i < 11; i++) {
      const a = -Math.PI * (0.08 + (0.84 * i) / 10);
      const d = 70 + Math.sqrt(p.burst) * (52 + ((i * 37) % 5) * 9);
      const r = (3 + ((i * 7) % 4)) * (1 - p.burst * 0.6);
      out += `<circle cx="${num(Math.cos(a) * d)}" cy="${num(Math.sin(a) * d + p.burst * p.burst * 24)}" r="${num(r)}" fill="${color}" opacity="${num(Math.min(1, (1 - p.burst) * 1.6))}"/>`;
    }
  }
  return out;
}
