import { checkAddress } from '@/lib/cryptoAddress';
import { hexToBytes } from '@/lib/encoding';
import { ADDRESS_TYPES, base58CheckEncode, base58Encode, breakAddress, generateAddresses, segwitEncode, stellarEncode, type AddressTypeId } from './lib';

const zero = (n: number) => new Uint8Array(n);

describe('address encoders', () => {
  it('match published addresses', () => {
    const program = hexToBytes('751e76e8199196d454941c45d1b3a323f1433bd6');
    expect(segwitEncode('bc', 0, program)).toBe('bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4');
    expect(segwitEncode('tb', 0, program)).toBe('tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx');
    expect(base58CheckEncode(0, zero(20))).toBe('1111111111111111111114oLvT2');
    expect(base58CheckEncode(0x41, zero(20))).toBe('T9yD14Nj9j7xAB4dbGeiX9h8unkKHxuWwb');
    expect(ADDRESS_TYPES.xrp.encode(zero(20))).toBe('rrrrrrrrrrrrrrrrrrrrrhoLvTp');
    expect(stellarEncode(zero(32))).toBe('GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF');
    expect(base58Encode(zero(32))).toBe('1'.repeat(32));
  });
});

describe('generateAddresses', () => {
  it.each(['evm', 'tron', 'btc-segwit', 'btc-legacy', 'btc-p2sh'] as const)('%s passes validation, and fails it when broken', (type) => {
    expect(generateAddresses(type, 200, 's').filter((a) => !checkAddress(a).valid)).toEqual([]);
    expect(generateAddresses(type, 200, 's', true).filter((a) => checkAddress(a).valid)).toEqual([]);
  });

  it.each([
    ['solana', /^[1-9A-HJ-NP-Za-km-z]{32,44}$/],
    ['xrp', /^r[1-9A-HJ-NP-Za-km-z]{24,34}$/],
    ['stellar', /^G[A-Z2-7]{55}$/],
    ['litecoin', /^ltc1q[a-z0-9]{38}$/],
    ['dogecoin', /^D[1-9A-HJ-NP-Za-km-z]{33}$/],
    ['btc-testnet', /^tb1q[a-z0-9]{38}$/],
  ] as const)('%s has the right shape', (type, shape) => {
    for (const a of generateAddresses(type, 200, 's')) expect(a).toMatch(shape);
  });

  it('is repeatable, unique, and changes every address when broken', () => {
    for (const type of Object.keys(ADDRESS_TYPES) as AddressTypeId[]) {
      const list = generateAddresses(type, 50, 'x');
      expect(generateAddresses(type, 50, 'x')).toEqual(list);
      expect(new Set(list).size).toBe(50);
      expect(list.every((a) => breakAddress(type, a) !== a)).toBe(true);
    }
  });

  it('breaks EVM addresses that have no mixed case to flip', () => {
    for (const a of [`0x${'1'.repeat(40)}`, `0x${'1'.repeat(39)}A`]) expect(checkAddress(breakAddress('evm', a)).valid).toBe(false);
  });
});
