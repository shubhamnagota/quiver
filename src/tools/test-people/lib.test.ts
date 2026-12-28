import { emailName, generatePeople, LOCALES, PHONE_RANGES, type LocaleId, type PhoneRange } from './lib';

describe('test people', () => {
  it('makes unique, undeliverable ASCII emails', () => {
    for (const locale of Object.keys(LOCALES) as LocaleId[]) {
      const emails = generatePeople(locale, 'GB', 200, 's').map((p) => p.email!);
      expect(new Set(emails).size).toBe(200);
      for (const e of emails) expect(e).toMatch(/^[a-z]+\.[a-z]+\d+@example\.com$/);
    }
    expect(emailName('João', 'da Silva')).toBe('joao.dasilva');
    expect(emailName('Anna', 'Weiß')).toBe('anna.weiss');
  });

  it('keeps phones inside the reserved ranges', () => {
    const shapes: Record<PhoneRange, RegExp> = {
      GB: /^\+447700900\d{3}$/,
      US: /^\+1\d{3}55501\d{2}$/,
      FR: /^\+3363998\d{4}$/,
      AU: /^\+6149157\d{4}$/,
    };
    for (const range of Object.keys(PHONE_RANGES) as PhoneRange[]) {
      for (const p of generatePeople('IN', range, 100, 's')) expect(p.phone).toMatch(shapes[range]);
    }
  });

  it('makes adults with real dates, repeatably', () => {
    const people = generatePeople('AE', 'GB', 300, 'x');
    expect(generatePeople('AE', 'GB', 300, 'x')).toEqual(people);
    for (const p of people) expect(p.dateOfBirth! >= '1960-01-01' && p.dateOfBirth! <= '2004-12-31').toBe(true);
  });
});
