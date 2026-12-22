import { useContext, useMemo, type ReactNode } from 'react';
import { I18nProvider } from 'react-aria-components';
import { formatMessage } from '../../locales/formatMessage';
import type { Messages } from '../../locales/types';
import { LocaleContext, type LocaleContextValue } from './useMessages';

export interface LocaleProviderProps {
  /** Language and region, such as `ru-RU`: how dates and numbers look, and which plural form a message takes. */
  locale?: string;
  /** Texts of the components: a whole language from `noda-ui/locales/…`, or only the messages you want to change. */
  messages?: Partial<Messages>;
  children?: ReactNode;
}

/**
 * Sets the language of every component inside. Without it the built-in texts are English.
 * Providers nest: a message missing here comes from the provider above, then from English.
 */
export function LocaleProvider({ locale, messages, children }: LocaleProviderProps) {
  const parent = useContext(LocaleContext);
  const value = useMemo<LocaleContextValue>(() => {
    const language = locale ?? parent.locale;
    return {
      locale: language,
      translate: (key, ...args) => {
        const message = messages?.[key];
        // Each text is formatted by the provider it comes from, so an English fallback keeps English plurals.
        return message === undefined ? parent.translate(key, ...args) : formatMessage(message, args[0], language);
      },
    };
  }, [locale, messages, parent]);

  const content = <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
  // React Aria's provider without a locale would go back to the browser's language and drop the outer one.
  return locale ? <I18nProvider locale={locale}>{content}</I18nProvider> : content;
}
