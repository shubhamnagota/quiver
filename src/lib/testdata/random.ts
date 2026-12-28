/**
 * Seeded randomness for the test-data tools: the same seed always gives the
 * same data, so a link or a fixture can be reproduced. Not for keys or secrets.
 */
export interface Rng {
  /** Integer in [0, max). */
  int(max: number): number;
  pick<T>(list: readonly T[]): T;
  digits(length: number): string;
  bytes(length: number): Uint8Array;
}

export function createRng(seed: string): Rng {
  // xmur3 spreads the seed over the state of an sfc32 generator.
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  const next = () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
  let a = next();
  let b = next();
  let c = next();
  let d = next();
  const uint32 = () => {
    const t = (a + b + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) | 0;
    return t >>> 0;
  };
  const int = (max: number) => Math.floor((uint32() / 2 ** 32) * max);
  return {
    int,
    pick: (list) => list[int(list.length)]!,
    digits: (length) => Array.from({ length }, () => int(10)).join(''),
    bytes: (length) => Uint8Array.from({ length }, () => int(256)),
  };
}

export function newSeed(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, '0')).join('');
}

export const MAX_COUNT = 500;

export function clampCount(value: string | number): number {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) ? Math.min(Math.max(n, 1), MAX_COUNT) : 1;
}
