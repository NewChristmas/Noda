import { useEffect, useState } from 'react';
import { Check } from 'lucevias';
import { Radio as AriaRadio, RadioGroup } from 'react-aria-components';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { Slider } from '../../components/Slider/Slider';
import { AppScreen, SwitchRow } from './parts';

export type Theme = 'system' | 'light' | 'dark';

/** Each preview keeps its own colours in any theme, so they are primitives, not semantic tokens. */
const palette = {
  light: ['--noda-neutral-100', '--noda-neutral-50', '--noda-neutral-300', '--noda-neutral-900'],
  dark: ['--noda-neutral-800', '--noda-neutral-900', '--noda-neutral-600', '--noda-neutral-50'],
};

const Preview = ({ theme, className = '' }: { theme: 'light' | 'dark'; className?: string }) => {
  const [page, card, line, button] = palette[theme].map((token) => ({ background: `var(${token})` }));
  return (
    <span className={`flex w-full flex-col gap-6 p-8 ${className}`} style={page}>
      <span className="h-6 w-1/2 rounded-full" style={line} />
      <span className="flex flex-1 flex-col justify-end gap-6 rounded-8 p-8" style={card}>
        <span className="h-4 w-full rounded-full" style={line} />
        <span className="h-4 w-2/3 rounded-full" style={line} />
        <span className="h-12 w-full rounded-full" style={button} />
      </span>
    </span>
  );
};

/**
 * The person's choice, kept where the app starts. It goes on `<html>`: dialogs and menus open at the end of `<body>`
 * and follow it too.
 */
export function useAppTheme() {
  const [theme, setTheme] = useState<Theme>('system');
  useEffect(() => {
    if (theme === 'system') return;
    const root = document.documentElement;
    const before = root.dataset.theme;
    root.dataset.theme = theme;
    return () => {
      if (before) root.dataset.theme = before;
      else delete root.dataset.theme;
    };
  }, [theme]);
  return { theme, onThemeChange: setTheme };
}

export const themes: { id: Theme; label: string }[] = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

/** The screen itself is the example: the theme and the text size change right away, with no “Save”. */
export function Appearance({
  onBack,
  theme,
  onThemeChange,
}: {
  onBack?: () => void;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
}) {
  const [size, setSize] = useState(16);
  return (
    <AppScreen tone="tinted">
      <PageHeader title="Appearance" onBack={onBack ?? (() => {})} backLabel="Back to settings" />
      <Section variant="island" title="Theme">
        <RadioGroup
          aria-label="Theme"
          value={theme}
          onChange={(v) => onThemeChange(v as Theme)}
          className="grid grid-cols-3 gap-12"
        >
          {themes.map(({ id, label }) => (
            <AriaRadio
              key={id}
              value={id}
              className="group flex cursor-default flex-col items-center gap-8 outline-none press-scale"
            >
              {({ isSelected }) => (
                <>
                  <span
                    aria-hidden
                    className={`relative flex h-120 w-full overflow-hidden rounded-16 transition-shadow duration-(--duration-fast) group-data-focus-visible:focus-ring ${
                      isSelected
                        ? 'shadow-[0_0_0_2px_var(--border-color-accent)]'
                        : 'shadow-[0_0_0_1px_var(--border-color-primary)]'
                    }`}
                  >
                    {id === 'system' ? (
                      <>
                        <Preview theme="light" />
                        <Preview theme="dark" className="absolute inset-0 [clip-path:inset(0_0_0_50%)]" />
                      </>
                    ) : (
                      <Preview theme={id} />
                    )}
                  </span>
                  <span className="flex items-center gap-4 text-p2">
                    {isSelected && <Check aria-hidden className="size-16 text-accent enter-pop" />}
                    {label}
                  </span>
                </>
              )}
            </AriaRadio>
          ))}
        </RadioGroup>
      </Section>
      <Section variant="island" title="Text size">
        <div className="flex flex-col gap-20">
          <div className="flex items-baseline justify-between gap-12 rounded-12 bg-secondary p-16">
            <span className="min-w-0 truncate" style={{ fontSize: size }}>
              Coffee Lab
            </span>
            <span className="shrink-0 font-medium" style={{ fontSize: size }}>
              −$12.40
            </span>
          </div>
          <Slider label="Size" minValue={14} maxValue={20} step={2} value={size} onChange={(v) => setSize(v as number)}>
            <Slider.Output />
          </Slider>
        </div>
      </Section>
      <Section variant="island" title="Comfort" isFlush>
        <ul className="m-0 list-none p-0">
          <SwitchRow title="Less motion" description="Screens fade instead of sliding" />
          <SwitchRow title="Hide amounts" description="Until you tap them" />
        </ul>
      </Section>
    </AppScreen>
  );
}
