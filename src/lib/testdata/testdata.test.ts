import { formatRows } from './format';
import { clampCount, createRng, newSeed } from './random';

describe('seeded rng', () => {
  it('repeats for the same seed and differs for another', () => {
    const run = (seed: string) => createRng(seed).digits(30);
    expect(run('a')).toBe(run('a'));
    expect(run('a')).not.toBe(run('b'));
  });

  it('covers the whole range and stays inside it', () => {
    const rng = createRng('range');
    const seen = new Set(Array.from({ length: 5000 }, () => rng.int(10)));
    expect([...seen].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it('makes 8-character hex seeds', () => {
    expect(newSeed()).toMatch(/^[0-9a-f]{8}$/);
  });

  it('clamps counts', () => {
    expect(['0', '7', '9999', 'x', ''].map(clampCount)).toEqual([1, 7, 500, 1, 1]);
  });
});

describe('formatRows', () => {
  const rows = [{ name: 'A, "B"', id: '1' }, { name: 'C', id: '2' }];
  it('prints the main column as lines', () => expect(formatRows(rows, 'lines', 'id')).toBe('1\n2'));
  it('prints JSON', () => expect(JSON.parse(formatRows(rows, 'json', 'id'))).toEqual(rows));
  it('quotes CSV cells', () => expect(formatRows(rows, 'csv', 'id')).toBe('name,id\n"A, ""B""",1\nC,2'));
});
