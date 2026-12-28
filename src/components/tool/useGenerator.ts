import { useState } from 'react';
import { clampCount, newSeed } from '@/lib/testdata/random';
import { useToolInput } from './useToolInput';

/**
 * Options of a test-data generator, kept as a query string in the tool's input
 * so that a shared link reproduces exactly the same data.
 */
export function useGenerator<T extends Record<string, string>>(toolId: string, defaults: T) {
  const [input, setInput] = useToolInput(toolId);
  const [initialSeed] = useState(newSeed);
  const params = new URLSearchParams(input);
  const options = { ...defaults, count: '10', seed: initialSeed };
  for (const key of Object.keys(options) as (keyof typeof options)[]) {
    const value = params.get(key as string);
    if (value !== null) options[key] = value as (typeof options)[typeof key];
  }
  return {
    options,
    count: clampCount(options.count),
    serialized: new URLSearchParams(options).toString(),
    set: (patch: Partial<Record<keyof T | 'count' | 'seed', string>>) =>
      setInput(new URLSearchParams({ ...options, ...patch } as Record<string, string>).toString()),
    regenerate: () => setInput(new URLSearchParams({ ...options, seed: newSeed() }).toString()),
    reset: () => setInput(''),
  };
}
