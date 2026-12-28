import {
  Children,
  isValidElement,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'motion/react';
import { ArrowsClockwise, Eye, EyeSlash, Snowflake } from 'lucevias';
import { Button as AriaButton } from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { PageDots } from '../PageDots/PageDots';
import { cx } from '../../utils/cx';

export type PaymentCardAppearance = 'dark' | 'light' | 'accent';

export interface PaymentCardProps {
  /** Name of the card or account: "Everyday", "Travel". */
  label?: ReactNode;
  /** Logo of the payment network or the bank, drawn at the bottom end. */
  brand?: ReactNode;
  /** The full card number, digits only or grouped. Without it only `last4` is shown. */
  number?: string;
  /** Last four digits, when the full number is not on the client. */
  last4?: string;
  holder?: ReactNode;
  /** "08/29". */
  expiry?: string;
  /** Shown on the back. */
  cvv?: string;
  /** Surface colours. `background` overrides it with any CSS background. */
  appearance?: PaymentCardAppearance;
  background?: string;
  /** Show the full number (controlled). Needs `number`. */
  isNumberVisible?: boolean;
  defaultNumberVisible?: boolean;
  onNumberVisibleChange?: (visible: boolean) => void;
  /** Show the back (controlled). */
  isFlipped?: boolean;
  defaultFlipped?: boolean;
  onFlippedChange?: (flipped: boolean) => void;
  /** Frost over the card with a "Frozen" mark. */
  isFrozen?: boolean;
  /** The eye and flip buttons on the card. Default true. */
  showControls?: boolean;
  /**
   * Width in px, or `full` to fill the container up to 400 px. The height follows the bank-card ratio.
   * The card reads well from 240 px. Default 340.
   */
  width?: number | 'full';
  className?: string;
}

const surfaces: Record<PaymentCardAppearance, { bg: string; text: string; muted: string }> = {
  dark: {
    bg: 'radial-gradient(120% 140% at 100% 0%, color-mix(in srgb, var(--noda-neutral-50) 14%, transparent), transparent 55%), linear-gradient(135deg, var(--noda-neutral-800), var(--noda-neutral-900))',
    text: 'text-(--noda-neutral-50)',
    muted: 'text-(--noda-neutral-50)/65',
  },
  light: {
    bg: 'radial-gradient(120% 140% at 100% 0%, color-mix(in srgb, var(--noda-neutral-50) 80%, transparent), transparent 55%), linear-gradient(135deg, var(--noda-neutral-100), var(--noda-neutral-300))',
    text: 'text-(--noda-neutral-900)',
    muted: 'text-(--noda-neutral-900)/60',
  },
  accent: {
    bg: 'radial-gradient(120% 140% at 100% 0%, color-mix(in srgb, white 28%, transparent), transparent 55%), linear-gradient(135deg, var(--background-color-status-success), color-mix(in srgb, var(--background-color-status-success) 55%, black))',
    text: 'text-(--noda-neutral-50)',
    muted: 'text-(--noda-neutral-50)/70',
  },
};

// `full` stops at 400 px: a wider card looks like a poster, not a card.
const widthClass = (width: number | 'full') => (width === 'full' ? 'w-full max-w-400' : '');
const widthStyle = (width: number | 'full') => (width === 'full' ? undefined : width);

const digitsOf = (n?: string) => (n ?? '').replace(/\D/g, '');
const group = (d: string) => d.replace(/(.{4})(?=.)/g, '$1 ');

/** Card number characters: hidden digits are dots, and revealed ones drop in one after another. */
function CardNumber({ number, last4, visible }: { number?: string; last4?: string; visible: boolean }) {
  const reduce = useReducedMotion();
  const digits = digitsOf(number);
  const tail = digits ? digits.slice(-4) : (last4 ?? '');
  const length = digits.length || 16;
  const shown = visible && digits ? group(digits) : group('•'.repeat(Math.max(length - tail.length, 0)) + tail);
  return (
    <span
      aria-hidden
      className="inline-flex font-code text-[17px] leading-none @max-[262px]:text-[15px] tracking-[0.06em] whitespace-pre tabular-nums"
    >
      {[...shown].map((ch, i) => (
        <span key={i} className="relative inline-flex overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={ch}
              initial={reduce ? { opacity: 0 } : { y: '-80%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { y: '80%', opacity: 0 }}
              transition={{ type: 'spring', duration: 0.35, bounce: 0.2, delay: reduce ? 0 : i * 0.012 }}
              className="inline-block"
            >
              {ch}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

function CardButton({ label, onPress, children }: { label: string; onPress: () => void; children: ReactNode }) {
  return (
    <AriaButton
      aria-label={label}
      onPress={onPress}
      className="hit-area flex size-32 cursor-default items-center justify-center rounded-full bg-current/12 outline-none press-scale transition-[scale,background-color] duration-(--duration-fast) data-focus-visible:focus-ring data-hovered:bg-current/20 [&_svg]:size-16"
    >
      {children}
    </AriaButton>
  );
}

/**
 * A bank card: the number is masked until revealed, a flip shows the back with the CVV, and a frozen card frosts over.
 * Card data comes from your backend; show the full number and CVV only after the person has confirmed who they are.
 */
export function PaymentCard({
  label,
  brand,
  number,
  last4,
  holder,
  expiry,
  cvv,
  appearance = 'dark',
  background,
  isNumberVisible,
  defaultNumberVisible = false,
  onNumberVisibleChange,
  isFlipped,
  defaultFlipped = false,
  onFlippedChange,
  isFrozen = false,
  showControls = true,
  width = 340,
  className = '',
}: PaymentCardProps) {
  const t = useMessages();
  const reduce = useReducedMotion();
  const [innerVisible, setInnerVisible] = useState(defaultNumberVisible);
  const [innerFlipped, setInnerFlipped] = useState(defaultFlipped);
  const visible = (isNumberVisible ?? innerVisible) && !!digitsOf(number);
  const flipped = isFlipped ?? innerFlipped;
  const s = surfaces[appearance];
  const tail = digitsOf(number).slice(-4) || last4;

  const setVisible = (v: boolean) => {
    if (isNumberVisible === undefined) setInnerVisible(v);
    onNumberVisibleChange?.(v);
  };
  const setFlipped = (v: boolean) => {
    if (isFlipped === undefined) setInnerFlipped(v);
    onFlippedChange?.(v);
  };

  const face: CSSProperties = {
    background: background ?? s.bg,
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
  };
  const faceClass = `absolute inset-0 flex flex-col overflow-hidden rounded-(--shape-card-container) py-20 shadow-3 forced-colors:bg-[Canvas]! ${s.text}`;

  return (
    <div
      role="group"
      aria-roledescription={t('paymentCard.role')}
      aria-label={[
        typeof label === 'string' ? label : t('paymentCard.card'),
        tail && t('paymentCard.ending', { last4: tail }),
        isFrozen && t('paymentCard.frozen'),
      ]
        .filter(Boolean)
        .join(', ')}
      className={cx('@container relative shrink-0', widthClass(width), className)}
      style={{ width: widthStyle(width), aspectRatio: '1.586', perspective: 1200 }}
    >
      <motion.div
        className="relative size-full"
        style={{ transformStyle: 'preserve-3d' }}
        initial={false}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={reduce ? { duration: 0 } : { type: 'spring', duration: 0.7, bounce: 0.18 }}
      >
        {/* Front */}
        <div
          className={`${faceClass} px-20`}
          style={face}
          aria-hidden={flipped || undefined}
          inert={flipped || undefined}
        >
          <div className="flex items-start justify-between gap-12">
            <span className="truncate text-p2 font-medium">{label}</span>
            {showControls && (
              <div className="flex gap-6">
                {digitsOf(number) && (
                  <CardButton
                    label={t(visible ? 'paymentCard.hideNumber' : 'paymentCard.showNumber')}
                    onPress={() => setVisible(!visible)}
                  >
                    {visible ? <EyeSlash aria-hidden /> : <Eye aria-hidden />}
                  </CardButton>
                )}
                {cvv && (
                  <CardButton label={t('paymentCard.back')} onPress={() => setFlipped(true)}>
                    <ArrowsClockwise aria-hidden />
                  </CardButton>
                )}
              </div>
            )}
          </div>
          <div className="mt-auto flex flex-col gap-12">
            <span>
              <CardNumber number={number} last4={last4} visible={visible} />
              <span className="sr-only">
                {visible ? group(digitsOf(number)) : t('paymentCard.numberEnding', { last4: tail ?? '' })}
              </span>
            </span>
            <div className="flex items-end justify-between gap-12">
              <div className="flex min-w-0 gap-20">
                {holder && (
                  <span className="flex min-w-0 flex-col gap-2">
                    <span className={`text-c2 ${s.muted}`}>{t('paymentCard.holder')}</span>
                    <span className="truncate text-p3 font-medium uppercase">{holder}</span>
                  </span>
                )}
                {expiry && (
                  <span className="flex shrink-0 flex-col gap-2 whitespace-nowrap">
                    <span className={`text-c2 ${s.muted}`}>{t('paymentCard.expires')}</span>
                    <span className="text-p3 font-medium tabular-nums">{expiry}</span>
                  </span>
                )}
              </div>
              {brand && <span className="flex h-28 shrink-0 items-center [&_svg]:h-full">{brand}</span>}
            </div>
          </div>
        </div>

        {/* Back */}
        <div
          className={faceClass}
          style={{ ...face, transform: 'rotateY(180deg)' }}
          aria-hidden={!flipped || undefined}
          inert={!flipped || undefined}
        >
          <div aria-hidden className="mt-4 h-40 w-full @max-[280px]:h-28" style={{ background: 'rgb(0 0 0 / 0.75)' }} />
          <div className="mt-16 flex items-center gap-12 px-20 @max-[280px]:mt-8">
            <div
              aria-hidden
              className="h-36 flex-1 rounded-6"
              style={{
                background:
                  'repeating-linear-gradient(-45deg, color-mix(in srgb, currentColor 22%, transparent) 0 6px, color-mix(in srgb, currentColor 10%, transparent) 6px 12px)',
              }}
            />
            <span className="flex flex-col items-end gap-2">
              <span className={`text-c2 ${s.muted}`}>{t('paymentCard.cvv')}</span>
              <span className="font-code text-p1 font-medium tracking-[0.12em] tabular-nums">{cvv}</span>
            </span>
          </div>
          <div className="mt-auto flex items-center justify-between px-20">
            <span className={`text-c2 ${s.muted}`}>{t('paymentCard.private')}</span>
            {showControls && (
              <CardButton label={t('paymentCard.front')} onPress={() => setFlipped(false)}>
                <ArrowsClockwise aria-hidden />
              </CardButton>
            )}
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {isFrozen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-(--shape-card-container) bg-(--noda-neutral-50)/18 text-(--noda-neutral-50) backdrop-blur-[3px]"
          >
            <motion.span
              initial={reduce ? false : { scale: 0.6, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', duration: 0.5, bounce: 0.4 }}
              className="flex items-center gap-6 rounded-full bg-(--noda-neutral-900)/55 px-12 py-6 text-p3 font-medium"
            >
              <Snowflake aria-hidden className="size-16" /> {t('paymentCard.frozenBadge')}
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export interface PaymentCardStackProps {
  /** `PaymentCard`s. */
  children: ReactNode;
  activeIndex?: number;
  defaultActiveIndex?: number;
  onActiveIndexChange?: (index: number) => void;
  /** Name of the stack. Default "Cards". */
  'aria-label'?: string;
  className?: string;
}

/**
 * Several cards in a fanned stack. Swipe the front card sideways, tap a card behind, or use the dots and arrow keys:
 * the front card slides to the back and the next one comes forward.
 */
export function PaymentCardStack({
  children,
  activeIndex,
  defaultActiveIndex = 0,
  onActiveIndexChange,
  'aria-label': labelProp,
  className = '',
}: PaymentCardStackProps) {
  const t = useMessages();
  const label = labelProp ?? t('paymentCard.cards');
  const reduce = useReducedMotion();
  const cards = Children.toArray(children).filter(isValidElement) as ReactElement<PaymentCardProps>[];
  const [inner, setInner] = useState(defaultActiveIndex);
  const active = Math.min(activeIndex ?? inner, Math.max(cards.length - 1, 0));
  const go = (i: number) => {
    const next = ((i % cards.length) + cards.length) % cards.length;
    if (activeIndex === undefined) setInner(next);
    onActiveIndexChange?.(next);
  };
  const width = cards[0]?.props.width ?? 340;
  const stack = useRef<HTMLDivElement>(null);
  const PEEK = 14;
  const visibleBehind = Math.min(cards.length - 1, 2);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const cardWidth = stack.current?.offsetWidth ?? 340;
    if (Math.abs(info.offset.x) > cardWidth * 0.25 || Math.abs(info.velocity.x) > 500)
      go(active + (info.offset.x < 0 ? 1 : -1));
  };

  return (
    <div
      role="group"
      aria-roledescription={t('paymentCard.stackRole')}
      aria-label={label}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          go(active + 1);
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          go(active - 1);
        }
      }}
      className={`flex flex-col items-center gap-12 rounded-(--shape-card-container) outline-none focus-visible:focus-ring ${className}`}
    >
      {/* isolate: the z-indexes of the stack stay inside it. */}
      <div
        ref={stack}
        className={cx('relative isolate', widthClass(width))}
        style={{ width: widthStyle(width), aspectRatio: '1.586', marginTop: visibleBehind * PEEK }}
      >
        {cards.map((card, i) => {
          const depth = (i - active + cards.length) % cards.length;
          const front = depth === 0;
          const shown = depth <= visibleBehind;
          return (
            <motion.div
              key={card.key ?? i}
              className="absolute inset-0"
              style={{ zIndex: cards.length - depth }}
              initial={false}
              animate={{
                y: shown ? -depth * PEEK : -visibleBehind * PEEK,
                scale: 1 - depth * 0.06,
                opacity: shown ? 1 : 0,
                x: 0,
              }}
              transition={reduce ? { duration: 0 } : { type: 'spring', duration: 0.55, bounce: 0.2 }}
              drag={front && cards.length > 1 && !reduce ? 'x' : false}
              dragSnapToOrigin
              dragElastic={0.6}
              onDragEnd={front ? onDragEnd : undefined}
              onTap={!front && shown ? () => go(i) : undefined}
              aria-hidden={!front || undefined}
              inert={!front || undefined}
            >
              {card}
            </motion.div>
          );
        })}
      </div>
      {cards.length > 1 && (
        <PageDots
          count={cards.length}
          page={active}
          onPageChange={go}
          aria-label={t('paymentCard.pick', { label })}
          getDotLabel={(i) => t('paymentCard.cardNumber', { index: i + 1 })}
        />
      )}
    </div>
  );
}
