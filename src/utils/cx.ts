/**
 * Joins class names into one string, skipping empty and falsy parts.
 *
 * ```tsx
 * <div className={cx('flex gap-8', isActive && 'bg-accent', className)} />
 * ```
 */
export function cx(...parts: Array<string | false | null | undefined | 0>): string {
  return parts.filter(Boolean).join(' ');
}
