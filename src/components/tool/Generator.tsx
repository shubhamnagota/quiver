import { Download, RefreshCw } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { formatRows, type DataFormat, type Row } from '@/lib/testdata/format';
import { MAX_COUNT } from '@/lib/testdata/random';
import { ActionsBar } from './ActionsBar';
import { buttonClass, Output, Panel, Segmented, Split } from './Panel';
import type { useGenerator } from './useGenerator';

export const generatorFieldClass = 'mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm';

export function GeneratorField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

type GeneratorState = Pick<ReturnType<typeof useGenerator>, 'count' | 'serialized' | 'regenerate' | 'reset'> & {
  options: { count: string; seed: string };
  set: (patch: { count?: string; seed?: string }) => void;
};

/** Options on the left, generated rows on the right as lines, JSON or CSV. */
export function Generator({
  toolId,
  state,
  rows,
  main,
  children,
  note,
}: {
  toolId: string;
  state: GeneratorState;
  rows: Row[];
  /** Column printed in the "Lines" format. */
  main: string;
  children: ReactNode;
  note: ReactNode;
}) {
  const [format, setFormat] = useState<DataFormat>('lines');
  const output = formatRows(rows, format, main);

  const download = () => {
    const url = URL.createObjectURL(new Blob([output], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${toolId}-${state.options.seed}.${format === 'lines' ? 'txt' : format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <ActionsBar toolId={toolId} input={state.serialized} output={output} onClear={state.reset} />
      <Split>
        <Panel title="Options">
          <div className="space-y-4">
            {children}
            <div className="grid grid-cols-2 gap-3">
              <GeneratorField label={`How many (max ${MAX_COUNT})`}>
                <input
                  type="number"
                  min={1}
                  max={MAX_COUNT}
                  value={state.options.count}
                  onChange={(e) => state.set({ count: e.target.value })}
                  className={generatorFieldClass}
                />
              </GeneratorField>
              <GeneratorField label="Seed">
                <input
                  value={state.options.seed}
                  maxLength={64}
                  spellCheck={false}
                  autoCapitalize="off"
                  onChange={(e) => state.set({ seed: e.target.value })}
                  className={`${generatorFieldClass} font-mono`}
                />
              </GeneratorField>
            </div>
            <button
              type="button"
              onClick={state.regenerate}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              <RefreshCw className="size-4" /> Generate new
            </button>
            <p className="text-xs text-muted-foreground">The same seed and options always give the same data.</p>
            <div className="rounded-md border border-border p-3 text-sm text-muted-foreground">{note}</div>
          </div>
        </Panel>
        <Panel
          title={`${rows.length} generated`}
          actions={
            <>
              <Segmented
                label="Output format"
                value={format}
                onChange={setFormat}
                options={[{ value: 'lines', label: 'Lines' }, { value: 'json', label: 'JSON' }, { value: 'csv', label: 'CSV' }]}
              />
              <button type="button" onClick={download} className={buttonClass}>
                <Download className="size-3.5" /> Download
              </button>
            </>
          }
        >
          <Output value={output} label="Generated data" />
        </Panel>
      </Split>
    </div>
  );
}

export function ChecksumField({ value, onChange }: { value: string; onChange: (value: 'valid' | 'invalid') => void }) {
  return (
    <div className="text-sm">
      <span className="mb-1 block text-muted-foreground">Checksum</span>
      <Segmented
        label="Checksum"
        value={value === 'invalid' ? 'invalid' : 'valid'}
        onChange={onChange}
        options={[{ value: 'valid', label: 'Valid' }, { value: 'invalid', label: 'Broken, for negative tests' }]}
      />
    </div>
  );
}
