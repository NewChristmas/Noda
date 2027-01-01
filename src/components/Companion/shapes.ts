// A shape is its radius at 144 angles, so any shape can flow into any other.
const TAU = Math.PI * 2;
const POINTS = 144;

/** Radius in the direction (c, s), the cosine and the sine of an angle. */
type Radius = (c: number, s: number) => number;

const superellipse =
  (a: number, b: number, n: number): Radius =>
  (c, s) =>
    (Math.abs(c / a) ** n + Math.abs(s / b) ** n) ** (-1 / n);

/** Merged circles, each `[x, y, radius]`. */
const circles =
  (list: [x: number, y: number, r: number][]): Radius =>
  (c, s) =>
    Math.max(
      8,
      ...list.map(([x, y, r]) => {
        const along = x * c + y * s;
        const inside = r * r - (x * x + y * y - along * along);
        return inside < 0 ? 0 : along + Math.sqrt(inside);
      }),
    );

const polygon =
  (sides: number, r: number, turn: number): Radius =>
  (c, s) => {
    const step = TAU / sides;
    const angle = Math.atan2(s, c) - turn;
    return r / Math.cos((((angle % step) + step) % step) - step / 2);
  };

interface Shape {
  radius: Radius;
  /** Rounds of smoothing: softens sharp corners. */
  smooth?: number;
  /** Where the face sits and how large it is. */
  faceY?: number;
  faceScale?: number;
}

const wide = superellipse(82, 82, 2.6);
const sharp = superellipse(82, 82, 90);
const dome = superellipse(76, 92, 2.1);
const base = superellipse(76, 80, 7);
const stone = superellipse(96, 76, 2.5);
const ball = circles([[0, 16, 72]]);

const shapes = {
  circle: { radius: superellipse(88, 88, 2) },
  square: { radius: superellipse(82, 82, 4.5) },
  leaf: { radius: (c, s) => (c * s > 0 ? wide(c, s) : sharp(c, s)) },
  pill: { radius: superellipse(106, 64, 3), faceScale: 0.95 },
  arch: { radius: (c, s) => (s < 0 ? dome(c, s) : base(c, s)), faceY: -4 },
  pebble: { radius: (c, s) => stone(c, s) * (1 + 0.05 * Math.sin(2 * Math.atan2(s, c) + 0.9)) },
  triangle: { radius: polygon(3, 62, -Math.PI / 2), smooth: 9, faceY: 16, faceScale: 0.86 },
  hexagon: { radius: polygon(6, 78, Math.PI / 6), smooth: 4 },
  drop: { radius: (c, s) => ball(c, s) + (s < 0 ? 34 * (-s) ** 7 : 0), smooth: 3, faceY: 14, faceScale: 0.95 },
  cloud: {
    radius: circles([
      [-52, 16, 44],
      [52, 18, 42],
      [-20, -26, 50],
      [32, -16, 44],
      [0, 24, 50],
    ]),
    smooth: 2,
    faceY: 2,
  },
  clover: {
    radius: circles([
      [-38, -38, 48],
      [38, -38, 48],
      [-38, 38, 48],
      [38, 38, 48],
    ]),
    smooth: 1,
  },
  flower: {
    radius: circles(
      [0, 1, 2, 3, 4].map((i) => {
        const a = (i * TAU) / 5 - Math.PI / 2;
        return [46 * Math.cos(a), 46 * Math.sin(a), 42];
      }),
    ),
    smooth: 2,
    faceY: 2,
    faceScale: 0.95,
  },
} satisfies Record<string, Shape>;

export type CompanionShape = keyof typeof shapes;

export const facePlace = (shape: CompanionShape) => {
  const { faceY = 0, faceScale = 1 }: Shape = shapes[shape];
  return { y: faceY, scale: faceScale };
};

const cache: Partial<Record<CompanionShape, number[]>> = {};

export function radiiOf(shape: CompanionShape): number[] {
  const known = cache[shape];
  if (known) return known;
  const { radius, smooth = 0 }: Shape = shapes[shape];
  let radii = Array.from({ length: POINTS }, (_, i) =>
    radius(Math.cos((i / POINTS) * TAU), Math.sin((i / POINTS) * TAU)),
  );
  for (let round = 0; round < smooth; round++) {
    radii = radii.map((r, i) => (radii[(i + POINTS - 1) % POINTS] + 2 * r + radii[(i + 1) % POINTS]) / 4);
  }
  cache[shape] = radii;
  return radii;
}

/** How wide and how tall the body is stretched, 1 is the shape as drawn. */
export type Ratio = [x: number, y: number];

export const outline = (radii: number[], [rx, ry]: Ratio) =>
  `M${radii
    .map((r, i) => {
      const a = (i / POINTS) * TAU;
      return `${(r * Math.cos(a) * rx).toFixed(1)} ${(r * Math.sin(a) * ry).toFixed(1)}`;
    })
    .join('L')}Z`;

/** Centre of the soft highlight: up and to the left, two thirds of the way to the edge. */
export function highlight(radii: number[], [rx, ry]: Ratio): [x: number, y: number] {
  const i = Math.round(POINTS * 0.66);
  const a = (i / POINTS) * TAU;
  return [radii[i] * 0.66 * Math.cos(a) * rx, radii[i] * 0.66 * Math.sin(a) * ry];
}
