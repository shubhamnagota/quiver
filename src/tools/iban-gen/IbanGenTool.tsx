import { useMemo } from 'react';
import { ChecksumField, Generator, GeneratorField, generatorFieldClass } from '@/components/tool/Generator';
import { useGenerator } from '@/components/tool/useGenerator';
import { formatIban } from '../iban/lib';
import { BBAN_FORMATS, countryName, generateIbans, NATIONAL_CHECK } from './lib';

const COUNTRIES = Object.keys(BBAN_FORMATS)
  .map((code) => ({ code, name: countryName(code) }))
  .sort((a, b) => a.name.localeCompare(b.name));

export default function IbanGenTool() {
  const state = useGenerator('iban-gen', { country: 'AE', checksum: 'valid' });
  const country = Object.hasOwn(BBAN_FORMATS, state.options.country) ? state.options.country : 'AE';
  const { checksum, seed } = state.options;
  const rows = useMemo(
    () => generateIbans(country, state.count, seed, checksum === 'invalid').map((iban) => ({ country, iban, formatted: formatIban(iban) })),
    [country, state.count, seed, checksum],
  );

  return (
    <Generator
      toolId="iban-gen"
      state={state}
      rows={rows}
      main="iban"
      note={
        <>
          <strong className="text-warning">Sandbox only.</strong> A random account number can belong to someone, so never send real payouts to these.{' '}
          {NATIONAL_CHECK[country]
            ? 'The national check digits inside the account number are correct too.'
            : 'Length, structure and mod-97 are correct; bank codes are random and any extra national check is not applied.'}
        </>
      }
    >
      <GeneratorField label="Country">
        <select value={country} onChange={(e) => state.set({ country: e.target.value })} className={generatorFieldClass}>
          {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}
        </select>
      </GeneratorField>
      <ChecksumField value={checksum} onChange={(v) => state.set({ checksum: v })} />
    </Generator>
  );
}
