// One colour comes from the app; the shadow, the light and the ink of the face are mixed from it in OKLab.
const FALLBACK = '#7cc8ff';

/** `#rgb` and `#rrggbb` as `#rrggbb`; anything else becomes the default colour. */
export function toHex(color: string) {
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(color);
  if (short) return `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`;
  return /^#[0-9a-f]{6}$/i.test(color) ? color : FALLBACK;
}

const linear = (hex: string) =>
  [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });

const luminance = (hex: string) => {
  const [r, g, b] = linear(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const toLab = (hex: string) => {
  const [r, g, b] = linear(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};

/** The colour made lighter or darker by `light`, its chroma multiplied, its hue turned. */
function tone(hex: string, light: number, chroma: number, turn = 0) {
  const [l0, a0, b0] = toLab(hex);
  const c = Math.hypot(a0, b0) * chroma;
  const h = Math.atan2(b0, a0) + turn;
  const l = Math.min(1, Math.max(0, l0 + light));
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const x = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const y = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const z = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
    -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
    -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,
  ];
  return `#${rgb
    .map((v) => {
      const u = Math.min(1, Math.max(0, v));
      const c8 = u <= 0.0031308 ? 12.92 * u : 1.055 * u ** (1 / 2.4) - 0.055;
      return Math.round(Math.min(1, Math.max(0, c8)) * 255)
        .toString(16)
        .padStart(2, '0');
    })
    .join('')}`;
}

export interface Palette {
  /** Eyes, brows, mouth: near black of the same hue, or white on a dark body. */
  ink: string;
  blush: string;
  /** Inner shadow along the edge and how dense its two layers are. */
  deep: string;
  deepAlpha: [wide: number, thin: number];
  lit: string;
  litAlpha: number;
  /** Opacity of the white highlight in its middle. */
  shine: number;
  /** The thin light under the eyes that presses them into the body. */
  rim: string;
  /** Top and bottom of the gradient of a small companion. */
  top: string;
  bottom: string;
}

const palettes = new Map<string, Palette>();

export function paletteOf(hex: string): Palette {
  const known = palettes.get(hex);
  if (known) return known;
  const lum = luminance(hex);
  const dark = lum < 0.05;
  const pale = lum > 0.75;
  const isLight = lum > 0.2;
  const palette: Palette = {
    ink: isLight ? tone(hex, 0.19 - toLab(hex)[0], 0.35) : '#ffffff',
    blush: isLight ? '#ff4d6d' : '#ff8aa0',
    deep: dark ? '#000000' : tone(hex, -0.2, pale ? 3.2 : 1.12, -0.12),
    deepAlpha: dark ? [0.8, 0.5] : [pale ? 0.75 : 0.9, 0.4],
    lit: dark ? tone(hex, 0.34, 1.4) : tone(hex, 0.16, 0.75),
    litAlpha: dark ? 0.55 : 0.85,
    shine: dark ? 0.13 : 0.38,
    rim: isLight ? tone(hex, 0.14, 0.8) : '#000000',
    top: tone(hex, dark ? 0.14 : 0.07, 0.95),
    bottom: tone(hex, pale ? -0.1 : -0.09, pale ? 2 : 1.08),
  };
  palettes.set(hex, palette);
  return palette;
}
