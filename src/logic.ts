// Business rules for the screens. Kept in one file so BU can review them.
import { DMS_STAGE_MAP, STAGES } from "./config";
import type { LoungeVehicle } from "./data/types";

export function isSameDay(a: number, b: number): boolean {
  const x = new Date(a), y = new Date(b);
  return x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth() && x.getDate() === y.getDate();
}

// Screen stage (index into STAGES) for a DMS stage name. Unknown names fall back to the first stage.
export function stageIndex(dmsStage: string | undefined): number {
  const name = DMS_STAGE_MAP[(dmsStage ?? "").trim().toLowerCase()];
  const i = STAGES.indexOf(name);
  return i < 0 ? 0 : i;
}
export const isReady = (dmsStage: string | undefined) => stageIndex(dmsStage) === STAGES.length - 1;

// Which vehicles Vehicle Status shows (BU, 11 Dec). PTD = promised delivery date.
//  - PTD is today                      -> show (whatever the visit date: today or an earlier day)
//  - visit date is today, PTD not set  -> show
//  - visit date is today, PTD another day -> hide
//  - visit date is an earlier day, PTD not today -> hide
export function showInStatus(v: Pick<LoungeVehicle, "visitDate" | "ptd">, now: number): boolean {
  if (v.ptd !== undefined && v.ptd !== null) return isSameDay(v.ptd, now);
  return isSameDay(v.visitDate, now);
}

export function fmt12(ms: number | undefined): string {
  if (ms === undefined) return "—";
  return new Date(ms).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
}

// "11 Dec, 09:40 AM"
export function fmtDateTime(ms: number | undefined): string {
  if (ms === undefined) return "—";
  const d = new Date(ms);
  return `${d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}, ${fmt12(ms)}`;
}
