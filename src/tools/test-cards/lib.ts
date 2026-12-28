export const GROUPS = {
  success: 'Success',
  country: 'By country',
  decline: 'Declines',
  '3ds': '3D Secure',
  risk: 'Fraud and disputes',
} as const;

export type CardGroup = keyof typeof GROUPS;

export interface TestCard {
  number: string;
  brand: string;
  outcome: string;
  group: CardGroup;
}

const card = (group: CardGroup, number: string, brand: string, outcome: string): TestCard => ({ group, number, brand, outcome });

/** Published test numbers, never random ones. Source: https://docs.stripe.com/testing */
export const TEST_CARDS: TestCard[] = [
  card('success', '4242424242424242', 'Visa', 'Payment succeeds'),
  card('success', '4000056655665556', 'Visa', 'Debit card, succeeds'),
  card('success', '5555555555554444', 'Mastercard', 'Payment succeeds'),
  card('success', '2223003122003222', 'Mastercard', '2-series number, succeeds'),
  card('success', '5200828282828210', 'Mastercard', 'Debit card, succeeds'),
  card('success', '5105105105105100', 'Mastercard', 'Prepaid card, succeeds'),
  card('success', '378282246310005', 'American Express', '15 digits, succeeds'),
  card('success', '6011111111111117', 'Discover', 'Payment succeeds'),
  card('success', '3056930009020004', 'Diners Club', 'Payment succeeds'),
  card('success', '36227206271667', 'Diners Club', '14 digits, succeeds'),
  card('success', '3566002020360505', 'JCB', 'Payment succeeds'),
  card('success', '6200000000000005', 'UnionPay', 'Payment succeeds'),
  card('success', '6205500000000000004', 'UnionPay', '19 digits, succeeds'),
  card('country', '4000007840000001', 'Visa', 'United Arab Emirates'),
  card('country', '5200007840000022', 'Mastercard', 'United Arab Emirates'),
  card('country', '4000006820000007', 'Visa', 'Saudi Arabia'),
  card('country', '4000003560000008', 'Visa', 'India'),
  card('country', '4000008260000000', 'Visa', 'United Kingdom'),
  card('country', '4000002760000016', 'Visa', 'Germany'),
  card('country', '4000002500000003', 'Visa', 'France'),
  card('country', '4000000760000002', 'Visa', 'Brazil'),
  card('country', '4000004840008001', 'Visa', 'Mexico'),
  card('country', '4000001240000000', 'Visa', 'Canada'),
  card('country', '4000007020000003', 'Visa', 'Singapore'),
  card('country', '4000000360000006', 'Visa', 'Australia'),
  card('decline', '4000000000000002', 'Visa', 'Generic decline'),
  card('decline', '4000000000009995', 'Visa', 'Insufficient funds'),
  card('decline', '4000000000009987', 'Visa', 'Lost card'),
  card('decline', '4000000000009979', 'Visa', 'Stolen card'),
  card('decline', '4000000000000069', 'Visa', 'Expired card'),
  card('decline', '4000000000000127', 'Visa', 'Incorrect CVC'),
  card('decline', '4000000000000119', 'Visa', 'Processing error'),
  card('decline', '4000000000006975', 'Visa', 'Velocity limit exceeded'),
  card('decline', '4242424242424241', 'Visa', 'Incorrect number (fails the Luhn check)'),
  card('3ds', '4000002760003184', 'Visa', 'Always requires authentication'),
  card('3ds', '4000002500003155', 'Visa', 'Requires authentication unless set up first'),
  card('3ds', '4000008260003178', 'Visa', 'Authenticates, then insufficient funds'),
  card('3ds', '4000008400001629', 'Visa', 'Declined after authentication'),
  card('3ds', '4000000000003055', 'Visa', '3D Secure supported but not required'),
  card('risk', '4100000000000019', 'Visa', 'Always blocked by Radar'),
  card('risk', '4000000000009235', 'Visa', 'Elevated risk'),
  card('risk', '4000000000000259', 'Visa', 'Succeeds, then disputed as fraudulent'),
  card('risk', '4000000000002685', 'Visa', 'Succeeds, then disputed as not received'),
  card('risk', '4000000000001976', 'Visa', 'Succeeds, then an inquiry is opened'),
];

export function luhn(number: string): boolean {
  const sum = [...number].reverse().reduce((total, c, i) => {
    const v = Number(c) * (i % 2 ? 2 : 1);
    return total + (v > 9 ? v - 9 : v);
  }, 0);
  return /^\d+$/.test(number) && sum % 10 === 0;
}

export function formatCard(number: string): string {
  if (number.length === 15) return number.replace(/^(\d{4})(\d{6})(\d{5})$/, '$1 $2 $3');
  return number.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function filterCards(query: string, group: CardGroup | 'all'): TestCard[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const digits = query.replace(/\s/g, '');
  return TEST_CARDS.filter((c) => {
    if (group !== 'all' && c.group !== group) return false;
    if (/^\d+$/.test(digits)) return c.number.includes(digits);
    const text = `${c.brand} ${c.outcome} ${GROUPS[c.group]}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });
}
