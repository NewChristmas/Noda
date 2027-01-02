import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Button as AriaButton, Disclosure, DisclosurePanel } from 'react-aria-components';
import { LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { ArrowsDownUp, CaretDown } from 'lucevias';
import { useAppLocale, useMessages } from '../LocaleProvider/useMessages';
import { SPRING } from '../../utils/spring';
import { AmountInput } from '../AmountInput/AmountInput';
import { Button } from '../Button/Button';
import { CurrencySelect } from '../CurrencySelect/CurrencySelect';
import { commonCurrencies, type Currency } from '../CurrencySelect/currencies';

export interface CurrencyExchangeDetail {
  label: ReactNode;
  value: ReactNode;
}

export interface CurrencyExchangeSubmit {
  from: string;
  to: string;
  /** What is paid, as a plain decimal string. */
  amount: string;
  /** What is received, as a plain decimal string. */
  received: string;
}

export interface CurrencyExchangeProps {
  /** The choice in both pickers. Default: `commonCurrencies`. */
  currencies?: Currency[];
  /** Currency paid (controlled). */
  from?: string;
  defaultFrom?: string;
  /** Currency received (controlled). */
  to?: string;
  defaultTo?: string;
  /** Called when either currency changes, including a swap. */
  onCurrenciesChange?: (pair: { from: string; to: string }) => void;
  /** Amount paid, as a plain decimal string (controlled). */
  amount?: string;
  defaultAmount?: string;
  onAmountChange?: (amount: string) => void;
  /** Units of `to` for one unit of `from`, or a function of the pair. Without a rate the received side stays empty. */
  rate?: number | ((from: string, to: string) => number | undefined);
  /** Balances by currency code. The paid side shows its balance, a Max button and an error above it. */
  balances?: Record<string, number>;
  /** A line under each amount, usually its value in the user's home currency. */
  formatEquivalent?: (amount: number, code: string) => ReactNode;
  /** Rows in the details panel after the rate, such as fees and arrival time. */
  details?: CurrencyExchangeDetail[];
  /** Title of the details panel. Default "Details". */
  detailsLabel?: ReactNode;
  defaultDetailsExpanded?: boolean;
  /** Labels of the two sides. Default "You pay" and "You receive". */
  fromLabel?: ReactNode;
  toLabel?: ReactNode;
  /** Text of the main button. Default "Review exchange". Omit `onSubmit` to hide the button. */
  submitLabel?: ReactNode;
  onSubmit?: (e: CurrencyExchangeSubmit) => void;
  isSubmitting?: boolean;
  /** Locale for number formatting. Default: the user's locale. */
  locale?: string;
  className?: string;
}

type Side = 'a' | 'b';

const decimalsOf = (list: Currency[], code: string) => list.find((c) => c.code === code)?.decimals ?? 2;
// A plain decimal string with at most `digits` fraction digits and no trailing zeros; empty for nothing.
const trim = (n: number, digits: number) =>
  Number.isFinite(n) && n > 0
    ? n
        .toFixed(digits)
        .replace(/(\.\d*?)0+$/, '$1')
        .replace(/\.$/, '')
    : '';

/**
 * An exchange form: what you pay on top, what you get below, a swap button between them and the rate details.
 * Either side can be typed; the other follows the rate. Swap turns the button over and the two cards trade places.
 */
export function CurrencyExchange({
  currencies = commonCurrencies,
  from: fromProp,
  defaultFrom,
  to: toProp,
  defaultTo,
  onCurrenciesChange,
  amount: amountProp,
  defaultAmount = '',
  onAmountChange,
  rate,
  balances,
  formatEquivalent,
  details = [],
  detailsLabel: detailsLabelProp,
  defaultDetailsExpanded = false,
  fromLabel: fromLabelProp,
  toLabel: toLabelProp,
  submitLabel: submitLabelProp,
  onSubmit,
  isSubmitting,
  locale: localeProp,
  className = '',
}: CurrencyExchangeProps) {
  const t = useMessages();
  const detailsLabel = detailsLabelProp === undefined ? t('common.details') : detailsLabelProp;
  const fromLabel = fromLabelProp === undefined ? t('currencyExchange.from') : fromLabelProp;
  const toLabel = toLabelProp === undefined ? t('currencyExchange.to') : toLabelProp;
  const submitLabel = submitLabelProp === undefined ? t('currencyExchange.submit') : submitLabelProp;
  const locale = useAppLocale(localeProp);
  const reduce = useReducedMotion();
  const ids = useId();
  const [pair, setPair] = useState({
    from: defaultFrom ?? currencies[0]?.code ?? '',
    to: defaultTo ?? currencies[1]?.code ?? '',
  });
  const from = fromProp ?? pair.from;
  const to = toProp ?? pair.to;
  const [innerAmount, setInnerAmount] = useState(defaultAmount);
  const amount = amountProp ?? innerAmount;
  // Which side the person typed last; the other side is derived from it. `received` holds the typed value on the lower side.
  const [typed, setTyped] = useState<'from' | 'to'>('from');
  const [received, setReceived] = useState('');
  // Panel identities stay with their card through a swap, so the cards can trade places.
  const [order, setOrder] = useState<[Side, Side]>(['a', 'b']);
  const [turns, setTurns] = useState(0);

  const r = typeof rate === 'function' ? rate(from, to) : rate;
  const fromDigits = decimalsOf(currencies, from);
  const toDigits = decimalsOf(currencies, to);
  const pay = typed === 'from' ? amount : r ? trim(Number(received) / r, fromDigits) : '';
  const get = typed === 'to' ? received : r && amount ? trim(Number(amount) * r, toDigits) : '';

  // A derived amount paid is reported like a typed one.
  const lastPay = useRef(pay);
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs only when the derived amount changes; the handlers are read fresh.
  useEffect(() => {
    if (typed === 'to' && pay !== lastPay.current) {
      if (amountProp === undefined) setInnerAmount(pay);
      onAmountChange?.(pay);
    }
    lastPay.current = pay;
  }, [pay, typed]);

  const setPay = (v: string) => {
    setTyped('from');
    if (amountProp === undefined) setInnerAmount(v);
    onAmountChange?.(v);
  };
  const setGet = (v: string) => {
    setTyped('to');
    setReceived(v);
  };
  const setCurrencies = (next: { from: string; to: string }) => {
    // Picking the other side's currency is a swap.
    if (next.from === next.to) return swap();
    setPair(next);
    onCurrenciesChange?.(next);
  };
  const swap = () => {
    setOrder(([x, y]) => [y, x]);
    setTurns((t) => t + 1);
    // What was received becomes what is paid.
    setTyped('from');
    const nextPay = get;
    if (amountProp === undefined) setInnerAmount(nextPay);
    onAmountChange?.(nextPay);
    const next = { from: to, to: from };
    setPair(next);
    onCurrenciesChange?.(next);
  };

  const fmt = (n: number, digits: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(n);
  // Money shows its cents (2 140,80), but not every digit of a crypto amount.
  const money = (n: number, digits: number) =>
    new Intl.NumberFormat(locale, { minimumFractionDigits: Math.min(digits, 2), maximumFractionDigits: digits }).format(
      n,
    );
  const balance = balances?.[from];
  const short = balance !== undefined && Number(pay || 0) > balance;
  const errorId = `${ids}-error`;

  const sides: Record<Side, { role: 'from' | 'to' }> = {
    [order[0]]: { role: 'from' },
    [order[1]]: { role: 'to' },
  } as Record<Side, { role: 'from' | 'to' }>;

  const card = (id: Side) => {
    const role = sides[id].role;
    const isFrom = role === 'from';
    const code = isFrom ? from : to;
    const value = isFrom ? pay : get;
    const bal = balances?.[code];
    return (
      <motion.section
        key={id}
        layout={reduce ? false : 'position'}
        transition={{ layout: { type: 'spring', duration: 0.5, bounce: 0.2 } }}
        aria-label={
          typeof (isFrom ? fromLabel : toLabel) === 'string' ? ((isFrom ? fromLabel : toLabel) as string) : undefined
        }
        className={`flex flex-col gap-4 rounded-(--shape-card-container) bg-fill-secondary px-16 pt-12 pb-12 ${isFrom && short ? 'shadow-[inset_0_0_0_1px_var(--border-color-status-danger)]' : ''}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-x-12 text-p3 text-secondary">
          <span>{isFrom ? fromLabel : toLabel}</span>
          {bal !== undefined && (
            <span className="tabular-nums">
              {t('currencyExchange.balance', { amount: `${money(bal, decimalsOf(currencies, code))} ${code}` })}
            </span>
          )}
        </div>
        <div className="flex items-center gap-12">
          <div className="min-w-0 flex-1">
            <AmountInput
              aria-label={t(isFrom ? 'currencyExchange.amountToPay' : 'currencyExchange.amountToReceive', { code })}
              aria-describedby={isFrom && short ? errorId : undefined}
              value={value}
              onChange={isFrom ? setPay : setGet}
              maxFractionDigits={decimalsOf(currencies, code)}
              maxFontSize={40}
              minFontSize={14}
              align="start"
              locale={locale}
            />
          </div>
          <CurrencySelect
            aria-label={t(isFrom ? 'currencyExchange.currencyToPay' : 'currencyExchange.currencyToReceive')}
            currencies={currencies}
            value={code}
            onChange={(c) => setCurrencies(isFrom ? { from: c, to } : { from, to: c })}
            // In the light theme bg/tertiary is the same grey as the card, and the pill would not show on it.
            className="[--fill-tertiary:var(--fill-on-fill,var(--background-color-primary))] dark:[--fill-tertiary:initial]"
          />
        </div>
        <div className="flex min-h-20 items-center justify-between gap-12 text-p3">
          <span className="truncate text-secondary tabular-nums">
            {formatEquivalent && value ? formatEquivalent(Number(value), code) : null}
          </span>
          {isFrom && short && (
            <span id={errorId} className="shrink-0 text-status-danger">
              {t('currencyExchange.notEnough', { code })}
            </span>
          )}
          {isFrom && !short && bal !== undefined && bal > 0 && (
            <AriaButton
              onPress={() => setPay(trim(bal, decimalsOf(currencies, code)))}
              className="hit-area shrink-0 cursor-default rounded-4 font-medium text-accent outline-none press-scale transition-[scale,opacity] duration-(--duration-fast) data-focus-visible:focus-ring data-hovered:opacity-80"
            >
              {t('currencyExchange.max')}
            </AriaButton>
          )}
        </div>
      </motion.section>
    );
  };

  return (
    <div
      className={`flex w-full flex-col gap-8 ${className}`}
      style={{ '--accordion-spring': SPRING } as CSSProperties}
    >
      <LayoutGroup>
        <div className="relative flex flex-col gap-4">
          {card(order[0])}
          <div className="relative z-1 mx-auto -my-[22px] w-fit">
            <AriaButton
              aria-label={t('currencyExchange.swap')}
              onPress={swap}
              className="hit-area flex size-40 cursor-default items-center justify-center rounded-full border-4 border-(--surface,var(--background-color-primary)) bg-accent text-on-color outline-none press-scale transition-[scale,background-color] duration-(--duration-fast) data-focus-visible:focus-ring data-hovered:bg-state-accent-hover"
            >
              <motion.span
                className="flex"
                animate={{ rotate: turns * 180 }}
                transition={reduce ? { duration: 0 } : { type: 'spring', duration: 0.5, bounce: 0.3 }}
              >
                <ArrowsDownUp aria-hidden className="size-20" />
              </motion.span>
            </AriaButton>
          </div>
          {card(order[1])}
        </div>
      </LayoutGroup>

      {(r !== undefined || details.length > 0) && (
        <Disclosure
          defaultExpanded={defaultDetailsExpanded}
          className="group rounded-(--shape-card-container) bg-fill-secondary"
        >
          {/* Not a heading: the level the page needs here is unknown. */}
          <div>
            <AriaButton
              slot="trigger"
              className="flex w-full cursor-default items-center justify-between gap-12 rounded-(--shape-card-container) px-16 py-12 text-p2 font-medium text-primary outline-none data-focus-visible:focus-ring"
            >
              {detailsLabel}
              <CaretDown
                aria-hidden
                className="size-16 text-icon-secondary transition-transform duration-[400ms] ease-(--accordion-spring) group-data-expanded:rotate-180 motion-reduce:transition-none"
              />
            </AriaButton>
          </div>
          <DisclosurePanel className="h-(--disclosure-panel-height) overflow-hidden transition-[height] duration-[400ms] ease-(--accordion-spring) motion-reduce:transition-none">
            <dl className="flex flex-col px-16 pb-8">
              {r !== undefined && (
                <div className="flex items-center justify-between gap-12 py-8 text-p3">
                  <dt className="text-secondary">{t('currencyExchange.rate')}</dt>
                  <dd className="text-primary tabular-nums">
                    1 {from} = {fmt(r, r < 1 ? 4 : r < 100 ? 4 : 2)} {to}
                  </dd>
                </div>
              )}
              {details.map((d, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-12 border-t border-dashed border-secondary py-8 text-p3"
                >
                  <dt className="min-w-0 break-words text-secondary">{d.label}</dt>
                  <dd className="min-w-0 text-end break-words text-primary tabular-nums">{d.value}</dd>
                </div>
              ))}
            </dl>
          </DisclosurePanel>
        </Disclosure>
      )}

      {onSubmit && (
        <Button
          size="lg"
          fullWidth
          isDisabled={!Number(pay) || !Number(get) || short}
          isPending={isSubmitting}
          onPress={() => onSubmit({ from, to, amount: pay, received: get })}
          className="mt-8"
        >
          {submitLabel}
        </Button>
      )}
    </div>
  );
}
