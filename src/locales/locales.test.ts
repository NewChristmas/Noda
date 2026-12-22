import { describe, expect, it } from 'vitest';
import { en } from './en';
import { formatMessage } from './formatMessage';
import { ru } from './ru';
import type { Message, MessageKey, Messages } from './types';

describe('formatMessage', () => {
  it('fills placeholders and leaves unknown ones', () => {
    expect(formatMessage('{page} of {total}', { page: 2, total: 5 })).toBe('2 of 5');
    expect(formatMessage('Hi {name}')).toBe('Hi {name}');
  });

  it('picks the plural form by the rules of the language', () => {
    const form = (count: number) => formatMessage(ru['transfer.moved'], { count, list: 'A' }, 'ru').split(' ')[1];
    expect([1, 2, 5, 11, 21, 22].map(form)).toEqual([
      'элемент',
      'элемента',
      'элементов',
      'элементов',
      'элемент',
      'элемента',
    ]);
  });

  it('falls back to `other` when a category is missing', () => {
    expect(formatMessage({ other: '{count} items' }, { count: 1 })).toBe('1 items');
  });
});

// TypeScript already requires every key; this checks what it can't see inside the texts.
const locales: Record<string, Messages> = { ru };
const forms = (message: Message) => (typeof message === 'string' ? [message] : Object.values(message));
const placeholders = (text: string) => [...new Set(text.match(/\{\w+\}/g))].sort();

describe.each(Object.entries(locales))('%s', (locale, messages) => {
  it.each(Object.keys(en) as MessageKey[])('%s matches the English message', (key) => {
    const [expected] = forms(en[key]).map(placeholders);
    for (const text of forms(messages[key])) {
      expect(text.trim()).not.toBe('');
      expect(placeholders(text)).toEqual(expected);
    }
    const message = messages[key];
    if (typeof message !== 'string')
      expect(Object.keys(message).sort()).toEqual(
        [...new Intl.PluralRules(locale).resolvedOptions().pluralCategories].sort(),
      );
  });
});
