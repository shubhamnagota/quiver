import { useMemo } from 'react';
import { Generator, GeneratorField, generatorFieldClass } from '@/components/tool/Generator';
import { useGenerator } from '@/components/tool/useGenerator';
import { generatePeople, isLocale, isPhoneRange, LOCALES, PHONE_RANGES, type LocaleId, type PhoneRange } from './lib';

export default function TestPeopleTool() {
  const state = useGenerator('test-people', { country: 'AE', phone: 'GB' });
  const country: LocaleId = isLocale(state.options.country) ? state.options.country : 'AE';
  const phone: PhoneRange = isPhoneRange(state.options.phone) ? state.options.phone : 'GB';
  const { seed } = state.options;
  const rows = useMemo(() => generatePeople(country, phone, state.count, seed), [country, phone, state.count, seed]);

  return (
    <Generator
      toolId="test-people"
      state={state}
      rows={rows}
      main="fullName"
      note="Emails use example.com, which never delivers, and phones come from ranges set aside for film and TV. Switch to JSON or CSV for every field."
    >
      <GeneratorField label="Names and cities from">
        <select value={country} onChange={(e) => state.set({ country: e.target.value })} className={generatorFieldClass}>
          {Object.entries(LOCALES).map(([id, l]) => <option key={id} value={id}>{l.label}</option>)}
        </select>
      </GeneratorField>
      <GeneratorField label="Phone numbers">
        <select value={phone} onChange={(e) => state.set({ phone: e.target.value })} className={generatorFieldClass}>
          {Object.entries(PHONE_RANGES).map(([id, p]) => <option key={id} value={id}>{p.label}</option>)}
        </select>
      </GeneratorField>
    </Generator>
  );
}
