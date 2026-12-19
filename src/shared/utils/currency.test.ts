import { describe, expect, it } from 'vitest';
import {
  formatCurrency,
  paiseToInputString,
  parseAmountToPaise,
} from './currency';

describe('currency utilities', () => {
  it('formats INR with Indian digit grouping and two decimals', () => {
    expect(formatCurrency(12345650, 'INR', '₹')).toBe('₹1,23,456.50');
    expect(formatCurrency(213900, 'INR', '₹')).toBe('₹2,139.00');
    expect(formatCurrency(107050, 'INR', '₹')).toBe('₹1,070.50');
    expect(formatCurrency(0, 'INR', '₹')).toBe('₹0.00');
    expect(formatCurrency(-5000, 'INR', '₹')).toBe('-₹50.00');
  });

  it('formats USD with standard grouping', () => {
    expect(formatCurrency(12345650, 'USD', '$')).toBe('$123,456.50');
  });

  it('parses decimal strings to integer paise without float drift', () => {
    expect(parseAmountToPaise('2139')).toBe(213900);
    expect(parseAmountToPaise('1070.50')).toBe(107050);
    expect(parseAmountToPaise('1070.5')).toBe(107050);
    expect(parseAmountToPaise('0.01')).toBe(1);
    expect(parseAmountToPaise('1,234.56')).toBe(123456);
    expect(parseAmountToPaise('19.99')).toBe(1999);
  });

  it('rejects invalid or negative amount strings', () => {
    expect(parseAmountToPaise('')).toBeNull();
    expect(parseAmountToPaise('-10')).toBeNull();
    expect(parseAmountToPaise('12.345')).toBeNull();
    expect(parseAmountToPaise('abc')).toBeNull();
  });

  it('converts paise back to clean input string', () => {
    expect(paiseToInputString(0)).toBe('');
    expect(paiseToInputString(213900)).toBe('2139');
    expect(paiseToInputString(107050)).toBe('1070.50');
  });
});
