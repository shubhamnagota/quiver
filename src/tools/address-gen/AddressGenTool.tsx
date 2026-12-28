import { useMemo } from 'react';
import { ChecksumField, Generator, GeneratorField, generatorFieldClass } from '@/components/tool/Generator';
import { useGenerator } from '@/components/tool/useGenerator';
import { ADDRESS_TYPES, generateAddresses, isAddressType, type AddressTypeId } from './lib';

export default function AddressGenTool() {
  const state = useGenerator('address-gen', { type: 'evm', checksum: 'valid' });
  const type: AddressTypeId = isAddressType(state.options.type) ? state.options.type : 'evm';
  const { checksum, seed } = state.options;
  const rows = useMemo(
    () => generateAddresses(type, state.count, seed, checksum === 'invalid').map((address) => ({ type, address })),
    [type, state.count, seed, checksum],
  );

  return (
    <Generator
      toolId="address-gen"
      state={state}
      rows={rows}
      main="address"
      note={<><strong className="text-warning">Never send funds to these.</strong> Nobody holds a private key for them, so anything sent is lost. Use them for validation, seed data and UI tests.</>}
    >
      <GeneratorField label="Chain and format">
        <select value={type} onChange={(e) => state.set({ type: e.target.value })} className={generatorFieldClass}>
          {Object.entries(ADDRESS_TYPES).map(([id, t]) => <option key={id} value={id}>{t.label}</option>)}
        </select>
      </GeneratorField>
      <ChecksumField value={checksum} onChange={(v) => state.set({ checksum: v })} />
    </Generator>
  );
}
