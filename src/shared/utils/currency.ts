export interface CurrencyConfig {
  code: string;
  symbol: string;
}

export const DEFAULT_CURRENCY: CurrencyConfig = {
  code: 'INR',
  symbol: '₹',
};

export const SUPPORTED_CURRENCIES: Array<CurrencyConfig & { label: string }> = [
  { code: 'INR', symbol: '₹', label: 'Indian Rupee (₹)' },
  { code: 'USD', symbol: '$', label: 'US Dollar ($)' },
  { code: 'EUR', symbol: '€', label: 'Euro (€)' },
  { code: 'GBP', symbol: '£', label: 'British Pound (£)' },
  { code: 'JPY', symbol: '¥', label: 'Japanese Yen (¥)' },
];

/**
 * Format an integer amount in smallest unit (paise/cents) into a localized currency string.
 * Uses Indian digit grouping (en-IN) when currencyCode is INR.
 */
export function formatCurrency(
  paise: number,
  currencyCode: string = DEFAULT_CURRENCY.code,
  currencySymbol: string = DEFAULT_CURRENCY.symbol,
): string {
  const safePaise = Math.round(paise);
  const isNegative = safePaise < 0;
  const absPaise = Math.abs(safePaise);

  const major = Math.floor(absPaise / 100);
  const minor = absPaise % 100;

  const locale = currencyCode === 'INR' ? 'en-IN' : 'en-US';
  const formattedMajor = major.toLocaleString(locale);
  const formattedMinor = minor.toString().padStart(2, '0');

  const sign = isNegative ? '-' : '';
  return `${sign}${currencySymbol}${formattedMajor}.${formattedMinor}`;
}

/**
 * Parse a decimal string (e.g. "2139", "1070.50", "1,234.5") into integer paise.
 * Avoids floating-point multiplication errors by parsing major and minor parts separately.
 * Returns null for invalid or negative inputs.
 */
export function parseAmountToPaise(raw: string): number | null {
  const cleaned = raw.replace(/,/g, '').trim();
  if (!cleaned) return null;
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) {
    return null;
  }

  const [majorStr, minorStr = ''] = cleaned.split('.');
  const major = Number.parseInt(majorStr, 10);
  const minorPadded = (minorStr + '00').slice(0, 2);
  const minor = Number.parseInt(minorPadded, 10);

  if (!Number.isSafeInteger(major) || !Number.isSafeInteger(minor)) {
    return null;
  }

  const total = major * 100 + minor;
  return Number.isSafeInteger(total) ? total : null;
}

/**
 * Convert integer paise to a clean editable string without grouping commas.
 */
export function paiseToInputString(paise: number): string {
  if (paise === 0) return '';
  const abs = Math.abs(Math.round(paise));
  const major = Math.floor(abs / 100);
  const minor = abs % 100;
  if (minor === 0) return String(major);
  return `${major}.${minor.toString().padStart(2, '0')}`;
}
