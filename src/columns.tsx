// Every column the screens can show. Which ones appear, and in what order, is set in config.ts (COLUMNS).
// To add a built-in column: add one entry below, then its id to COLUMNS. A plain DMS field needs no code at all
// (see config.ts): put its value in `extra` and list { id, header } in COLUMNS.
import type { ReactNode } from "react";
import type { Column } from "./components/DataTable";
import { DeptTag, Pill } from "./components/Pill";
import { COLUMNS, STAGES, type ColumnSpec, type ScreenId } from "./config";
import type { ScreenRow } from "./data/types";
import { fmt12, fmtDateTime, stageIndex } from "./logic";

interface Ctx { rowNo: (r: ScreenRow) => number }
interface Def { header: ReactNode; weight: number; className?: string; render: (r: ScreenRow, c: Ctx) => ReactNode }

const REGISTRY: Record<string, Def> = {
  no: { header: "#", weight: 4, className: "font-mono text-ink-3", render: (r, c) => c.rowNo(r) },
  apptTime: { header: "Appointment Time", weight: 12, className: "font-mono font-semibold text-brand", render: (r) => fmt12(r.slot) },
  gateIn: { header: "Gate-in Time", weight: 11, className: "font-mono font-semibold text-brand", render: (r) => fmt12(r.arrivedAt) },
  regNo: { header: "Registration No.", weight: 13, className: "font-mono font-semibold text-ink", render: (r) => r.regNo },
  model: { header: "Model", weight: 9, className: "font-semibold text-brand", render: (r) => r.model },
  customer: { header: "Customer", weight: 16, className: "font-semibold text-ink", render: (r) => r.customer },
  advisor: { header: "Service Advisor", weight: 15, render: (r) => r.advisor },
  visitReason: { header: "Visit Reason", weight: 14, render: (r) => r.jobType },
  department: { header: "Department", weight: 11, render: (r) => <DeptTag dept={r.dept} /> },
  // Appointments only lists vehicles that have gated in, so this is "Arrived" (a not-yet-arrived row would read "Expected").
  customerStatus: { header: "Customer Status", weight: 12, render: (r) => r.arrivedAt !== undefined ? <Pill tone="green">Arrived</Pill> : <Pill tone="grey">Expected</Pill> },
  jcOpenedDate: { header: "JC Opened Date", weight: 15, className: "font-mono", render: (r) => fmtDateTime(r.jcOpenedAt) },
};

function stageHeader(label: string): ReactNode {
  const w = label.split(" ");
  return <span className="block text-[0.72rem] leading-tight">{w.length > 1 ? <>{w.slice(0, -1).join(" ")}<br />{w[w.length - 1]}</> : label}</span>;
}

function resolve(spec: ColumnSpec, ctx: Ctx): Column<ScreenRow> {
  if (spec.id.startsWith("stage:")) {
    const name = spec.id.slice(6);
    const idx = STAGES.indexOf(name);
    return {
      key: spec.id, weight: spec.weight ?? 6, header: spec.header ?? stageHeader(name),
      render: (r) => <div className={`h-[0.65rem] w-8 rounded-full ${idx <= stageIndex(r.dmsStage) ? "bg-kpi-green" : "bg-[#e3e7ee]"}`} />,
    };
  }
  const d = REGISTRY[spec.id];
  if (d) return { key: spec.id, header: spec.header ?? d.header, weight: spec.weight ?? d.weight, className: d.className, render: (r) => d.render(r, ctx) };
  // Not a built-in column: show the DMS field of the same name (row.extra[id]).
  return { key: spec.id, header: spec.header ?? spec.id, weight: spec.weight ?? 10, render: (r) => r.extra?.[spec.id] ?? "—" };
}

export function screenColumns(screen: ScreenId, rows: ScreenRow[]): Column<ScreenRow>[] {
  const nos = new Map(rows.map((r, i) => [r, i + 1]));
  const ctx: Ctx = { rowNo: (r) => nos.get(r) ?? 0 };
  return COLUMNS[screen].map((s) => resolve(s, ctx));
}
