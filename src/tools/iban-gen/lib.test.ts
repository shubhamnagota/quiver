import { IBAN_LENGTHS, validateIban } from '../iban/lib';
import { BBAN_FORMATS, buildIban, generateIbans, NATIONAL_CHECK } from './lib';

/** Example IBANs from the SWIFT registry. */
const EXAMPLES = [
  'BE68539007547034', 'ES9121000418450200051332', 'FI2112345600000785', 'FR1420041010050500013M02606', 'MC5811222000010123456789030',
  'IT60X0542811101000000123456', 'SM86U0322509800000000270100', 'NO9386011117947', 'PT50000201231234567890154', 'BA391290079401028494',
  'ME25505000012345678951', 'MK07250120000058984', 'RS35260005601001611379', 'SI56263300012039086',
];

describe('iban generator', () => {
  it('has a structure of the right length for every country', () => {
    for (const [country, format] of Object.entries(BBAN_FORMATS)) {
      const length = [...format.matchAll(/\d+/g)].reduce((sum, m) => sum + Number(m[0]), 4);
      expect([country, length]).toEqual([country, IBAN_LENGTHS[country]]);
    }
  });

  it.each(EXAMPLES)('recomputes the check digits of %s', (iban) => {
    const country = iban.slice(0, 2);
    expect(NATIONAL_CHECK[country]!(iban.slice(4))).toBe(iban.slice(4));
    expect(buildIban(country, iban.slice(4))).toBe(iban);
  });

  it('covers every national rule with an example', () => {
    expect(Object.keys(NATIONAL_CHECK).sort()).toEqual(EXAMPLES.map((e) => e.slice(0, 2)).sort());
  });

  it('makes valid IBANs, and invalid ones when broken', () => {
    for (const country of Object.keys(BBAN_FORMATS)) {
      expect(generateIbans(country, 50, 's').filter((i) => !validateIban(i).valid)).toEqual([]);
      expect(generateIbans(country, 50, 's', true).filter((i) => validateIban(i).valid)).toEqual([]);
    }
  });

  it('is repeatable and uses TEST as the letter bank code', () => {
    expect(generateIbans('AE', 5, 'x')).toEqual(generateIbans('AE', 5, 'x'));
    expect(generateIbans('GB', 1, 'x')[0]).toMatch(/^GB\d{2}TEST\d{14}$/);
  });

  it('rejects countries without a structure', () => expect(() => generateIbans('US', 1, 'x')).toThrow(/US/));
});
