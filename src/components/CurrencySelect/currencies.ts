import type { ReactNode } from 'react';

export interface Currency {
  /** ISO 4217 code or a ticker: "USD", "EUR", "BTC". */
  code: string;
  /** Full name, shown in the list: "US dollar". */
  name?: string;
  /** Country flag file name from Noda's flag set: "usa", "european-union". */
  flag?: string;
  /** Any icon instead of a flag, for coins and custom assets. */
  icon?: ReactNode;
  /** Digits after the decimal point. Default 2. */
  decimals?: number;
}

/** A starter list of common currencies with flags. Pass your own list for anything else. */
export const commonCurrencies: Currency[] = [
  { code: 'USD', name: 'US dollar', flag: 'usa' },
  { code: 'EUR', name: 'Euro', flag: 'european-union' },
  { code: 'GBP', name: 'Pound sterling', flag: 'united-kingdom' },
  { code: 'CHF', name: 'Swiss franc', flag: 'switzerland' },
  { code: 'JPY', name: 'Japanese yen', flag: 'japan', decimals: 0 },
  { code: 'CNY', name: 'Chinese yuan', flag: 'china' },
  { code: 'AED', name: 'UAE dirham', flag: 'united-arab-emirates' },
  { code: 'TRY', name: 'Turkish lira', flag: 'turkey' },
  { code: 'KZT', name: 'Kazakhstani tenge', flag: 'kazakhstan' },
  { code: 'GEL', name: 'Georgian lari', flag: 'georgia' },
  { code: 'AMD', name: 'Armenian dram', flag: 'armenia' },
  { code: 'RUB', name: 'Russian ruble', flag: 'russia' },
];
