import { createContext, useContext } from 'react';
import { en } from '../../locales/en';
import { formatMessage } from '../../locales/formatMessage';
import type { Translate } from '../../locales/types';

export interface LocaleContextValue {
  /** Undefined without a provider. */
  locale?: string;
  translate: Translate;
}

// English whatever the browser's language is: translation starts only when the app asks for it.
export const LocaleContext = createContext<LocaleContextValue>({
  translate: (key, ...args) => formatMessage(en[key], args[0]),
});

/** The texts of the current language: `const t = useMessages()`, then `t('common.close')`. */
export const useMessages = () => useContext(LocaleContext).translate;

/** The app's locale for numbers and dates: the component's own `locale` prop first; undefined without a provider. */
export const useAppLocale = (own?: string) => {
  const { locale } = useContext(LocaleContext);
  return own ?? locale;
};
