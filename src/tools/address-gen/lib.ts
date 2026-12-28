import { sha256 } from '@noble/hashes/sha2.js';
import { B58, BECH32, bech32Polymod, toChecksumAddress } from '@/lib/cryptoAddress';
import { bytesToHex } from '@/lib/encoding';
import { createRng } from '@/lib/testdata/random';

const XRP_B58 = 'rpshnaf39wBUDNEGHJKLM4PQRST7VWXYZ2bcdeCg65jkm8oFqi1tuvAxyz';
const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function base58Encode(bytes: Uint8Array, alphabet = B58): string {
  let n = 0n;
  for (const b of bytes) n = n * 256n + BigInt(b);
  let out = '';
  while (n > 0n) {
    out = alphabet[Number(n % 58n)] + out;
    n /= 58n;
  }
  for (const b of bytes) {
    if (b !== 0) break;
    out = alphabet[0] + out;
  }
  return out;
}

export function base58CheckEncode(version: number, hash: Uint8Array, alphabet = B58): string {
  const payload = Uint8Array.from([version, ...hash]);
  return base58Encode(Uint8Array.from([...payload, ...sha256(sha256(payload)).slice(0, 4)]), alphabet);
}

/** Regroups bytes into 5-bit values, zero-padding the last one. */
function toWords(bytes: Uint8Array): number[] {
  const out: number[] = [];
  let acc = 0;
  let bits = 0;
  for (const b of bytes) {
    acc = ((acc << 8) | b) & 0xfff;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      out.push((acc >> bits) & 31);
    }
  }
  if (bits) out.push((acc << (5 - bits)) & 31);
  return out;
}

export function segwitEncode(hrp: string, version: number, program: Uint8Array): string {
  const data = [version, ...toWords(program)];
  const codes = [...hrp].map((c) => c.charCodeAt(0));
  const expanded = [...codes.map((c) => c >> 5), 0, ...codes.map((c) => c & 31), ...data, 0, 0, 0, 0, 0, 0];
  const mod = bech32Polymod(expanded) ^ (version === 0 ? 1 : 0x2bc830a3);
  const checksum = [0, 1, 2, 3, 4, 5].map((i) => (mod >> (5 * (5 - i))) & 31);
  return `${hrp}1${[...data, ...checksum].map((v) => BECH32[v]).join('')}`;
}

/** Stellar account ID: version byte, key and little-endian CRC16-XMODEM, in base32. */
export function stellarEncode(key: Uint8Array): string {
  const payload = [6 << 3, ...key];
  let crc = 0;
  for (const b of payload) {
    crc ^= b << 8;
    for (let i = 0; i < 8; i++) crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff;
  }
  return toWords(Uint8Array.from([...payload, crc & 0xff, crc >> 8])).map((v) => BASE32[v]).join('');
}

interface AddressType {
  label: string;
  /** Random bytes the address is made from. */
  size: number;
  encode: (bytes: Uint8Array) => string;
  /** Characters used to break the checksum. */
  alphabet: string;
}

export const ADDRESS_TYPES = {
  evm: { label: 'Ethereum and EVM chains (EIP-55)', size: 20, encode: (b) => toChecksumAddress(bytesToHex(b)), alphabet: '' },
  tron: { label: 'TRON', size: 20, encode: (b) => base58CheckEncode(0x41, b), alphabet: B58 },
  'btc-segwit': { label: 'Bitcoin SegWit (bc1q)', size: 20, encode: (b) => segwitEncode('bc', 0, b), alphabet: BECH32 },
  'btc-legacy': { label: 'Bitcoin legacy (1…)', size: 20, encode: (b) => base58CheckEncode(0x00, b), alphabet: B58 },
  'btc-p2sh': { label: 'Bitcoin script (3…)', size: 20, encode: (b) => base58CheckEncode(0x05, b), alphabet: B58 },
  'btc-testnet': { label: 'Bitcoin testnet SegWit (tb1q)', size: 20, encode: (b) => segwitEncode('tb', 0, b), alphabet: BECH32 },
  solana: { label: 'Solana', size: 32, encode: (b) => base58Encode(b), alphabet: '' },
  xrp: { label: 'XRP Ledger', size: 20, encode: (b) => base58CheckEncode(0x00, b, XRP_B58), alphabet: XRP_B58 },
  stellar: { label: 'Stellar', size: 32, encode: stellarEncode, alphabet: BASE32 },
  litecoin: { label: 'Litecoin SegWit (ltc1q)', size: 20, encode: (b) => segwitEncode('ltc', 0, b), alphabet: BECH32 },
  dogecoin: { label: 'Dogecoin', size: 20, encode: (b) => base58CheckEncode(0x1e, b), alphabet: B58 },
} satisfies Record<string, AddressType>;

export type AddressTypeId = keyof typeof ADDRESS_TYPES;

export const isAddressType = (id: string): id is AddressTypeId => Object.hasOwn(ADDRESS_TYPES, id);

/** Makes a well-formed address fail validation the way a typo would. */
export function breakAddress(type: AddressTypeId, address: string): string {
  if (type === 'evm') {
    const i = address.slice(2).search(/[a-f]/i) + 2;
    // An all-digit address has no case to flip; drop a character instead.
    if (i < 2) return address.slice(0, -1);
    const c = address[i]!;
    const flipped = address.slice(0, i) + (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase()) + address.slice(i + 1);
    const body = flipped.slice(2);
    // Single-case addresses carry no checksum, so they would still pass.
    return body === body.toLowerCase() || body === body.toUpperCase() ? flipped.slice(0, -1) : flipped;
  }
  // Solana addresses have no checksum: use 0, which base58 does not allow.
  if (type === 'solana') return `${address.slice(0, -1)}0`;
  const { alphabet } = ADDRESS_TYPES[type];
  const last = alphabet.indexOf(address.at(-1)!);
  return address.slice(0, -1) + alphabet[(last + 1) % alphabet.length];
}

export function generateAddresses(type: AddressTypeId, count: number, seed: string, broken = false): string[] {
  const { size, encode } = ADDRESS_TYPES[type];
  const rng = createRng(`address:${type}:${seed}`);
  return Array.from({ length: count }, () => {
    const address = encode(rng.bytes(size));
    return broken ? breakAddress(type, address) : address;
  });
}
