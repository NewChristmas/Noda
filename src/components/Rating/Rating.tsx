import { useAppLocale, useMessages } from '../LocaleProvider/useMessages';
import { useMemo, useState, type ReactNode } from 'react';
import { Heart, Star } from 'lucevias';
import { Label, Radio, RadioGroup } from 'react-aria-components';

export type RatingSize = 'sm' | 'md' | 'lg';
export type RatingIcon = 'star' | 'heart';

export interface RatingProps {
  /** Score 0–5. Read-only ratings accept 0.5 steps; an interactive rating picks whole stars. */
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  size?: RatingSize;
  /** Figma "Value label": the number next to the icons, e.g. “4,0”. */
  showValue?: boolean;
  /** Figma "Count": the number of reviews, shown as “(128)”. */
  count?: number;
  icon?: RatingIcon;
  isDisabled?: boolean;
  /** Figma "Half values": a read-only rating that only shows a score, in 0.5 steps. Without it the rating is a radio group. */
  isReadOnly?: boolean;
  /** Figma "Label". Names the radio group; for a read-only rating add `aria-label` or use it as a visible caption. */
  label?: ReactNode;
  'aria-label'?: string;
  name?: string;
  className?: string;
}

const sizes: Record<RatingSize, { px: number; gap: string; value: string; count: string }> = {
  sm: { px: 16, gap: 'gap-2', value: 'text-p3 font-medium', count: 'text-p3' },
  md: { px: 20, gap: 'gap-4', value: 'text-p2 font-medium', count: 'text-p2' },
  lg: { px: 28, gap: 'gap-4', value: 'text-p1 font-medium', count: 'text-p1' },
};

function Glyph({ icon, px }: { icon: RatingIcon; px: number }) {
  return icon === 'heart' ? (
    <Heart aria-hidden weight="fill" size={px} />
  ) : (
    <Star aria-hidden weight="fill" size={px} />
  );
}

/** One icon: the empty glyph with the filled glyph clipped on top (`fill` 0–1). */
function Icon({ icon, px, fill }: { icon: RatingIcon; px: number; fill: number }) {
  return (
    <span className="relative inline-flex shrink-0" style={{ width: px, height: px }}>
      <span className="text-(--background-color-strong)">
        <Glyph icon={icon} px={px} />
      </span>
      <span
        className={`absolute inset-y-0 left-0 overflow-hidden ${icon === 'heart' ? 'text-accent-red-500' : 'text-icon-rating'}`}
        style={{ width: `${fill * 100}%` }}
      >
        <Glyph icon={icon} px={px} />
      </span>
      {/* Hearts: red fill, dark outline drawn on top of both layers. */}
      {icon === 'heart' && <Heart aria-hidden size={px} className="absolute inset-0 text-primary" />}
    </span>
  );
}

export function Rating({
  value,
  defaultValue = 0,
  onChange,
  size = 'md',
  showValue,
  count,
  icon = 'star',
  isDisabled,
  isReadOnly,
  label,
  name,
  className,
  ...props
}: RatingProps) {
  const t = useMessages();
  const locale = useAppLocale();
  const format = useMemo(
    () => new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    [locale],
  );
  const [inner, setInner] = useState(defaultValue);
  const v = Math.min(5, Math.max(0, value ?? inner));
  const s = sizes[size];
  const fillOf = (i: number) => Math.min(1, Math.max(0, Math.round(v * 2) / 2 - i));
  const text = (showValue || count !== undefined) && (
    <span className={`flex items-baseline gap-4 ${isDisabled ? 'text-disabled' : ''}`}>
      {showValue && <span className={`${s.value} ${isDisabled ? '' : 'text-primary'}`}>{format.format(v)}</span>}
      {count !== undefined && <span className={`${s.count} ${isDisabled ? '' : 'text-secondary'}`}>({count})</span>}
    </span>
  );
  const root = `inline-flex flex-col gap-8 ${className ?? ''}`;
  const row = `flex items-center gap-8`;

  if (isReadOnly) {
    const summary =
      t('rating.value', { value: v }) + (count !== undefined ? `, ${t('rating.reviews', { count })}` : '');
    return (
      <div className={root}>
        {label && <span className="text-p2 font-medium text-primary">{label}</span>}
        <div className={`${row} ${isDisabled ? 'opacity-50' : ''}`}>
          <div role="img" aria-label={props['aria-label'] ?? summary} className={`flex ${s.gap}`}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Icon key={i} icon={icon} px={s.px} fill={fillOf(i)} />
            ))}
          </div>
          {text}
        </div>
      </div>
    );
  }

  return (
    <RadioGroup
      aria-label={label ? undefined : (props['aria-label'] ?? t('rating.label'))}
      name={name}
      orientation="horizontal"
      isDisabled={isDisabled}
      value={v ? String(Math.round(v)) : ''}
      onChange={(next) => {
        setInner(Number(next));
        onChange?.(Number(next));
      }}
      className={root}
    >
      {label && <Label className="text-p2 font-medium text-primary">{label}</Label>}
      <div className={row}>
        {/* Small stars stand further apart here than in the read-only rating: a finger or a mouse needs 24 px for each. */}
        <div className={`flex ${size === 'sm' ? 'gap-8' : `${s.gap} [--hit-reach-x:2px]`}`}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Radio
              key={n}
              value={String(n)}
              aria-label={t('rating.star', { count: n })}
              className="hit-area flex cursor-default rounded-4 outline-none transition-[scale,opacity] duration-(--duration-fast) ease-standard data-disabled:opacity-50 data-focus-visible:focus-ring data-pressed:scale-90 motion-reduce:transition-none"
            >
              <Icon icon={icon} px={s.px} fill={fillOf(n - 1)} />
            </Radio>
          ))}
        </div>
        {text}
      </div>
    </RadioGroup>
  );
}
