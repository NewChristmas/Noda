/** A CSS time in milliseconds. A production build shortens `200ms` to `.2s`, so a duration token can come in either unit. */
export function toMs(time: string): number {
  const value = parseFloat(time);
  return /[\d.]\s*s\s*$/i.test(time) ? value * 1000 : value;
}
