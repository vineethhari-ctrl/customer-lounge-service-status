import type { ReactNode } from "react";
import { usePager, useRowSpace } from "../hooks";

export interface Column<T> {
  key: string;
  header: ReactNode;
  weight: number;    // relative width: the table shares its width in proportion, so any number of columns fits
  className?: string; // cell styling (not applied to the header)
  render: (row: T) => ReactNode;
}

// One fixed row height for every page, filter and window size (so nothing ever looks squeezed in one place and loose in another).
// The window only decides HOW MANY rows fit on a page; extra rows go to the next page, split evenly (e.g. 13 + 13 + 12).
const DEFAULT_ROW_REM = 2.4;
const CHROME_REM = 4.4;   // table header (2.4rem) + footer (2rem)

export function DataTable<T>({ columns, rows, rowKey, rowClassName, empty, countLabel, rowRem = DEFAULT_ROW_REM }: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  rowClassName?: (row: T) => string;
  empty: string;
  countLabel: string;
  rowRem?: number; // fixed row height in rem
}) {
  const { ref, space } = useRowSpace(CHROME_REM);
  const maxPerPage = Math.max(3, Math.floor(space / rowRem));
  const pageCount = Math.max(1, Math.ceil(rows.length / maxPerPage));
  const perPage = Math.max(1, Math.ceil(rows.length / pageCount));
  const { pageItems, page, pages } = usePager(rows, perPage);
  const total = columns.reduce((a, c) => a + c.weight, 0);
  return (
    <div ref={ref} className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-line bg-card shadow-card">
      {/* On a narrow screen (phone) the table keeps readable column widths and scrolls sideways instead of squeezing every column. */}
      <div className="min-h-0 flex-1 overflow-x-auto overflow-y-hidden">
      <table className="w-full table-fixed border-collapse" style={{ minWidth: `${total * 0.95}rem` }}>
        <thead>
          <tr className="h-[2.4rem] border-b border-line bg-head text-left text-[0.85rem] font-semibold leading-tight text-ink">
            {columns.map((c) => <th key={c.key} className="px-3 align-middle" style={{ width: `${(c.weight / total) * 100}%` }}>{c.header}</th>)}
          </tr>
        </thead>
        <tbody className="text-ink-2">
          {pageItems.map((r, i) => (
            <tr key={rowKey(r)} style={{ height: `${rowRem}rem` }}
              className={`border-t border-line/70 ${i % 2 ? "bg-zebra" : "bg-card"} ${rowClassName?.(r) ?? ""}`}>
              {columns.map((c) => <td key={c.key} className={`truncate px-3 leading-none ${c.className ?? ""}`}>{c.render(r)}</td>)}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td colSpan={columns.length} className="px-3 py-10 text-center text-ink-3">{empty}</td></tr>
          )}
        </tbody>
      </table>
      </div>
      <div className="flex min-h-[2rem] shrink-0 flex-wrap items-center justify-between gap-x-4 border-t border-line px-3 text-[0.85rem] text-ink-3">
        <span>{countLabel}</span>
        {pages > 1 && (
          <span className="flex items-center gap-2">
            Showing {page * perPage + 1}–{Math.min(rows.length, (page + 1) * perPage)} of {rows.length} · page {page + 1} of {pages}
            {Array.from({ length: pages }, (_, i) => (
              <span key={i} className={`inline-block h-2 w-2 rounded-full ${i === page ? "bg-brand" : "bg-line"}`} />
            ))}
          </span>
        )}
      </div>
    </div>
  );
}
