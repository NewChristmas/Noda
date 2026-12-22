import { describe, expect, it } from 'vitest';
import { toCsv } from './csv';
import type { DataGridColumn, DataGridRow } from './DataGrid';

interface Row extends DataGridRow {
  name: string;
  amount: number;
  note?: string;
}
const columns: DataGridColumn<Row>[] = [
  { id: 'name', header: 'Name', cell: (r) => r.name, exportValue: (r) => r.name },
  { id: 'amount', header: ['Amount'], exportHeader: 'Amount, ₽', cell: (r) => r.amount, exportValue: (r) => r.amount },
  { id: 'note', header: 'Note', cell: (r) => r.note, exportValue: (r) => r.note ?? '' },
  { id: 'avatar', header: 'Avatar', cell: () => null },
];

describe('toCsv', () => {
  it('exports only columns with exportValue, with headers', () => {
    expect(toCsv(columns, [{ id: '1', name: 'Coffee Lab', amount: 12.4 }])).toBe(
      'Name,"Amount, ₽",Note\r\nCoffee Lab,12.4,',
    );
  });
  it('quotes commas, quotes and line breaks', () => {
    expect(toCsv(columns, [{ id: '1', name: 'Smith, "Jr"', amount: 1, note: 'two\nlines' }]).split('\r\n')[1]).toBe(
      '"Smith, ""Jr""",1,"two\nlines"',
    );
  });
  it('falls back to the column id when the header is not text', () => {
    expect(toCsv([{ ...columns[1], exportHeader: undefined }], [])).toBe('amount');
  });
});
