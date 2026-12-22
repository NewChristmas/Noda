// APCA-W3 0.0.98G (SAPC 0.98G-4g, sRGB), https://github.com/Myndex/apca-w3. `fg` is the text color, `bg` the background, both [r, g, b] bytes.
// Returns Lc: positive for dark text on a light background, negative for light text on a dark one. |Lc| 75 is the body-text target.
export function apcaLc(fg: number[], bg: number[]): number {
  const y = ([r, g, b]: number[]) => {
    const v = 0.2126729 * (r / 255) ** 2.4 + 0.7151522 * (g / 255) ** 2.4 + 0.072175 * (b / 255) ** 2.4;
    // biome-ignore lint/suspicious/noApproximativeNumericConstant: 1.414 is the APCA constant, not √2.
    return v < 0.022 ? v + (0.022 - v) ** 1.414 : v; // soft clamp near black
  };
  const [yt, yb] = [y(fg), y(bg)];
  if (Math.abs(yb - yt) < 0.0005) return 0;
  if (yb > yt) {
    const s = (yb ** 0.56 - yt ** 0.57) * 1.14;
    return (s < 0.1 ? 0 : s - 0.027) * 100;
  }
  const s = (yb ** 0.65 - yt ** 0.62) * 1.14;
  return (s > -0.1 ? 0 : s + 0.027) * 100;
}
