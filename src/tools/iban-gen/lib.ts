import { createRng, type Rng } from '@/lib/testdata/random';
import { mod97 } from '../iban/lib';

/** BBAN structures (SWIFT IBAN registry): n digits, a letters, c letters or digits. */
export const BBAN_FORMATS: Record<string, string> = {
  AD: '8n12c', AE: '19n', AL: '8n16c', AT: '16n', AZ: '4a20c', BA: '16n', BE: '12n', BG: '4a6n8c', BH: '4a14c', BR: '23n1a1c',
  CH: '5n12c', CR: '18n', CY: '8n16c', CZ: '20n', DE: '18n', DK: '14n', DO: '4c20n', EE: '16n', EG: '25n', ES: '20n', FI: '14n',
  FR: '10n11c2n', GB: '4a14n', GE: '2a16n', GI: '4a15c', GR: '7n16c', GT: '24c', HR: '17n', HU: '24n', IE: '4a14n', IL: '19n',
  IQ: '4a15n', IS: '22n', IT: '1a10n12c', JO: '4a4n18c', KW: '4a22c', KZ: '3n13c', LB: '4n20c', LI: '5n12c', LT: '16n',
  LU: '3n13c', LV: '4a13c', MC: '10n11c2n', MD: '20c', ME: '18n', MK: '3n10c2n', MT: '4a5n18c', MU: '4a19n3a', NL: '4a10n',
  NO: '11n', PK: '4a16c', PL: '24n', PS: '4a21c', PT: '21n', QA: '4a21c', RO: '4a16c', RS: '18n', SA: '2n18c', SE: '20n',
  SI: '15n', SK: '20n', SM: '1a10n12c', TN: '20n', TR: '6n16c', UA: '6n19c', VG: '4a16n', XK: '16n',
};

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Remainder of a long digit string. */
function mod(digits: string, m: number): number {
  let r = 0;
  for (const d of digits) r = (r * 10 + Number(d)) % m;
  return r;
}

const two = (n: number) => String(n).padStart(2, '0');
const weighted = (digits: string, weights: number[]) => weights.reduce((sum, w, i) => sum + w * Number(digits[i]), 0);
/** ISO 7064 mod 97-10 in the last two digits, used across former Yugoslavia. */
const iso7064 = (b: string) => b.slice(0, -2) + two(98 - mod(`${b.slice(0, -2)}00`, 97));

function spain(b: string): string {
  const digit = (s: string) => {
    const r = 11 - (weighted(s, [1, 2, 4, 8, 5, 10, 9, 7, 3, 6]) % 11);
    return r === 11 ? 0 : r === 10 ? 1 : r;
  };
  return `${b.slice(0, 8)}${digit(`00${b.slice(0, 8)}`)}${digit(b.slice(10))}${b.slice(10)}`;
}

function france(b: string): string {
  // RIB key: letters count as digits (A=1 … I=9, J=1 … R=9, S=2 … Z=9).
  const body = b.slice(0, -2).replace(/[A-Z]/g, (c) => {
    const i = LETTERS.indexOf(c);
    return String(i < 18 ? (i % 9) + 1 : i - 16);
  });
  return b.slice(0, -2) + two(97 - mod(`${body}00`, 97));
}

const ITALY_ODD = [1, 0, 5, 7, 9, 13, 15, 17, 19, 21, 2, 4, 18, 20, 11, 3, 6, 8, 12, 14, 16, 10, 22, 25, 24, 23];

function italy(b: string): string {
  const sum = [...b.slice(1)].reduce((total, c, i) => {
    const v = /\d/.test(c) ? Number(c) : LETTERS.indexOf(c);
    return total + (i % 2 === 0 ? ITALY_ODD[v]! : v);
  }, 0);
  return LETTERS[sum % 26] + b.slice(1);
}

/** Norway's mod-11 digit; null when the account number has no valid one. */
function norway(b: string): string | null {
  const r = (11 - (weighted(b, [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]) % 11)) % 11;
  return r === 10 ? null : b.slice(0, 10) + r;
}

function finland(b: string): string {
  const body = b.slice(0, 13);
  const sum = [...body].reduce((total, c, i) => {
    const v = Number(c) * (i % 2 === 0 ? 2 : 1);
    return total + (v > 9 ? v - 9 : v);
  }, 0);
  return body + ((10 - (sum % 10)) % 10);
}

/** Check digits inside the BBAN, for countries whose own rule is implemented. */
export const NATIONAL_CHECK: Record<string, (bban: string) => string | null> = {
  BE: (b) => b.slice(0, 10) + two(mod(b.slice(0, 10), 97) || 97),
  ES: spain,
  FI: finland,
  FR: france,
  MC: france,
  IT: italy,
  SM: italy,
  NO: norway,
  PT: iso7064,
  BA: iso7064,
  ME: iso7064,
  MK: iso7064,
  RS: iso7064,
  SI: iso7064,
};

/** 4-letter bank codes become TEST, so these IBANs are easy to spot as fake. */
function randomBban(format: string, rng: Rng): string {
  return [...format.matchAll(/(\d+)([nac])/g)]
    .map(([, n, kind], i) => {
      const length = Number(n);
      if (kind !== 'a') return rng.digits(length);
      if (i === 0 && length === 4) return 'TEST';
      return Array.from({ length }, () => rng.pick([...LETTERS])).join('');
    })
    .join('');
}

export function buildIban(country: string, bban: string): string {
  return country + two(98 - mod97(`${country}00${bban}`)) + bban;
}

export function generateIbans(country: string, count: number, seed: string, broken = false): string[] {
  const format = BBAN_FORMATS[country];
  if (!format) throw new Error(`No BBAN structure for ${country}`);
  const rng = createRng(`iban:${country}:${seed}`);
  return Array.from({ length: count }, () => {
    let bban: string | null = null;
    while (bban === null) {
      const raw = randomBban(format, rng);
      bban = NATIONAL_CHECK[country] ? NATIONAL_CHECK[country](raw) : raw;
    }
    const iban = buildIban(country, bban);
    if (!broken) return iban;
    const check = Number(iban.slice(2, 4));
    return country + two(check === 98 ? 2 : check + 1) + bban;
  });
}

export function countryName(code: string): string {
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}
