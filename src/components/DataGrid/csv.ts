import type { DataGridColumn, DataGridRow } from './DataGrid';

const cell = (v: string | number | null | undefined) => {
  const s = v == null ? '' : String(v);
  // RFC 4180: quote when the value has a comma, quote or line break; double inner quotes.
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** CSV text of the rows: one column per column with `exportValue`, headers from `exportHeader` or a text `header`. */
export function toCsv<T extends DataGridRow>(columns: DataGridColumn<T>[], rows: T[]): string {
  const cols = columns.filter((c) => c.exportValue);
  const head = cols.map((c) => cell(c.exportHeader ?? (typeof c.header === 'string' ? c.header : c.id)));
  const body = rows.map((r) => cols.map((c) => cell(c.exportValue!(r))).join(','));
  return [head.join(','), ...body].join('\r\n');
}

/** Builds the CSV in the browser and downloads it; nothing goes to a server. The BOM makes Excel read UTF-8 (Cyrillic, ₽). */
export function downloadCsv<T extends DataGridRow>(filename: string, columns: DataGridColumn<T>[], rows: T[]) {
  const url = URL.createObjectURL(new Blob(['﻿', toCsv(columns, rows)], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), {
    href: url,
    download: filename.endsWith('.csv') ? filename : `${filename}.csv`,
  });
  a.click();
  URL.revokeObjectURL(url);
}
