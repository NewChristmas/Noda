/** Rounds down: 99.996 % is not a time without failures, so it must not read as 100 %. */
export function formatUptime(share: number, locale: string) {
  // The small addition is for shares like 0.57, which are a hair less in binary.
  const down = Math.floor(share * 10_000 + 1e-6) / 10_000;
  return new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 2 }).format(down);
}

/** “240 ms”, and from a second on “1.4 sec”. */
export function formatResponseTime(ms: number, locale: string) {
  const whole = Math.round(ms);
  return whole < 1000
    ? new Intl.NumberFormat(locale, { style: 'unit', unit: 'millisecond' }).format(whole)
    : new Intl.NumberFormat(locale, { style: 'unit', unit: 'second', maximumFractionDigits: 1 }).format(whole / 1000);
}
