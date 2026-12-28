export type DataFormat = 'lines' | 'json' | 'csv';
export type Row = Record<string, string>;

const csvCell = (value: string) => (/[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

/** `lines` prints only the `main` column, one value per line. */
export function formatRows(rows: Row[], format: DataFormat, main: string): string {
  if (format === 'json') return JSON.stringify(rows, null, 2);
  if (format === 'lines') return rows.map((r) => r[main] ?? '').join('\n');
  const columns = Object.keys(rows[0] ?? {});
  return [columns, ...rows.map((r) => columns.map((c) => r[c] ?? ''))].map((r) => r.map(csvCell).join(',')).join('\n');
}
