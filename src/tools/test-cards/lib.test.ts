import { filterCards, formatCard, luhn, TEST_CARDS } from './lib';

describe('test cards', () => {
  it('pass Luhn, except the one meant to fail', () => {
    expect(TEST_CARDS.filter((c) => !luhn(c.number)).map((c) => c.number)).toEqual(['4242424242424241']);
  });

  it('are listed once', () => {
    expect(new Set(TEST_CARDS.map((c) => c.number)).size).toBe(TEST_CARDS.length);
  });

  it('are formatted the way they are printed', () => {
    expect(formatCard('4242424242424242')).toBe('4242 4242 4242 4242');
    expect(formatCard('378282246310005')).toBe('3782 822463 10005');
    expect(formatCard('6205500000000000004')).toBe('6205 5000 0000 0000 004');
  });

  it('filter by group, words and digits', () => {
    expect(filterCards('', 'all')).toHaveLength(TEST_CARDS.length);
    expect(filterCards('', '3ds').every((c) => c.group === '3ds')).toBe(true);
    expect(filterCards('mastercard emirates', 'all').map((c) => c.number)).toEqual(['5200007840000022']);
    expect(filterCards('4000 0000 0000 9995', 'all').map((c) => c.outcome)).toEqual(['Insufficient funds']);
    expect(filterCards('nope', 'all')).toEqual([]);
  });
});
