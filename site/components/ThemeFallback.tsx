'use client';
import { Moon, Sun } from 'lucevias';
import { ToggleButton, type ToggleButtonProps } from 'react-aria-components';

/** Used only when the library in this checkout has no ThemeToggle yet: a plain sun / moon toggle. */
export function FallbackToggle({ size: _size, variant: _variant, ...props }: ToggleButtonProps & { size?: string; variant?: string }) {
  return (
    <ToggleButton {...props} className="flex size-36 items-center justify-center rounded-full text-icon-secondary outline-none transition-colors duration-(--duration-fast) data-hovered:bg-state-hover data-hovered:text-icon-primary data-focus-visible:focus-ring [&_svg]:size-18">
      {({ isSelected }) => (isSelected ? <Moon aria-hidden /> : <Sun aria-hidden />)}
    </ToggleButton>
  );
}
export const useInstantTheme = () => (update: () => void, _options?: unknown) => update();
