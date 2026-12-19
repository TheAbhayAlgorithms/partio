import { describe, expect, it } from 'vitest';
import { distributePaise } from './rounding';

describe('distributePaise', () => {
  it('distributes 10000 paise (₹100.00) across 3 people deterministically', () => {
    const shares = distributePaise(10000, ['a', 'b', 'c']);
    expect(shares).toEqual({ a: 3334, b: 3333, c: 3333 });
    expect(Object.values(shares).reduce((s, v) => s + v, 0)).toBe(10000);
  });

  it('distributes 100 paise across 3 people as 34, 33, 33', () => {
    const shares = distributePaise(100, ['a', 'b', 'c']);
    expect(shares).toEqual({ a: 34, b: 33, c: 33 });
  });

  it('distributes 1 paise across 3 people as 1, 0, 0', () => {
    const shares = distributePaise(1, ['a', 'b', 'c']);
    expect(shares).toEqual({ a: 1, b: 0, c: 0 });
  });

  it('handles zero amount and empty participants', () => {
    expect(distributePaise(0, ['a', 'b'])).toEqual({ a: 0, b: 0 });
    expect(distributePaise(1000, [])).toEqual({});
  });

  it('rejects negative or non-integer amounts', () => {
    expect(() => distributePaise(-1, ['a'])).toThrow();
    expect(() => distributePaise(10.5, ['a'])).toThrow();
  });
});
