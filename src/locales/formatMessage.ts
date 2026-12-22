import type { Message } from './types';

/** Fills the `{name}` placeholders. A plural message first picks its form by `count` and the rules of `locale`. */
export function formatMessage(message: Message, values: Record<string, string | number> = {}, locale = 'en') {
  const text =
    typeof message === 'string'
      ? message
      : (message[new Intl.PluralRules(locale).select(Number(values.count))] ?? message.other);
  return text.replace(/\{(\w+)\}/g, (placeholder, name: string) => String(values[name] ?? placeholder));
}
