import type { en } from './en';

/** Forms of a message that depends on `{count}`, by CLDR plural category. `other` is used when a category is missing. */
export type PluralMessage = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

/** A text with `{name}` placeholders, or its plural forms. Plain data, so it can go from a Server to a Client Component. */
export type Message = string | PluralMessage;
export type Dictionary = Record<string, Message>;

export type MessageKey = keyof typeof en;
/** A full translation: one message for every key. */
export type Messages = Record<MessageKey, Message>;

type Placeholders<Text extends string> = Text extends `${string}{${infer Name}}${infer Rest}`
  ? Name | Placeholders<Rest>
  : never;
type TextOf<Key extends MessageKey> = (typeof en)[Key] extends { other: infer Text extends string }
  ? Text
  : Extract<(typeof en)[Key], string>;

/** The values a message needs, read from its English text: `{ count, list }` for "{count} items moved to {list}". */
export type MessageValues<Key extends MessageKey> = Record<Placeholders<TextOf<Key>>, string | number>;

/** Returns the text of a message; asks for values only when the message has placeholders. */
export type Translate = <Key extends MessageKey>(
  key: Key,
  ...values: [Placeholders<TextOf<Key>>] extends [never] ? [] : [MessageValues<Key>]
) => string;
