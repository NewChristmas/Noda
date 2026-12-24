/** Rows of a digit strip: 0–9 twice and one more 0, so a roll can pass 9 → 0 in either direction. */
export const ROWS = 21;

/**
 * Where a digit strip starts and ends, in rows. A growing number always rolls up and a shrinking one always
 * rolls down, so 9 → 0 in "19 → 20" goes one row forward instead of nine rows back.
 * `from` may be a fraction when a roll is interrupted halfway.
 */
export function rollPath(from: number, digit: number, up: boolean): [from: number, to: number] {
  const start = from % 10;
  if (up) return [start, digit >= start ? digit : digit + 10];
  return digit <= start ? [start, digit] : [start + 10, digit];
}
