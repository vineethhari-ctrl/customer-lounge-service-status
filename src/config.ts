// Central configuration. Edit these values when BU confirms the real numbers.

export type Dept = "MECHANICAL" | "BODYSHOP";

export interface BayGroup {
  id: string;     // internal code, e.g. "BG1"
  name: string;   // label shown on screen, e.g. "Bay group 1"
  dept: Dept;
  bayCount: number;
}

// BU paper: "Sets / bays: S1 -> 5, S2 -> 15, S3 -> 11" (31 bays). Shown on screen as "Bay group 1 / 2 / 3" (user decision, 26 Nov).
// Departments per set are not on the paper; they only drive the sample data (Mechanical / Bodyshop).
export const BAY_GROUPS: BayGroup[] = [
  { id: "BG1", name: "Bay group 1", dept: "MECHANICAL", bayCount: 5 },
  { id: "BG2", name: "Bay group 2", dept: "MECHANICAL", bayCount: 15 },
  { id: "BG3", name: "Bay group 3", dept: "BODYSHOP", bayCount: 11 },
];

// Vehicle Status stages, in the order shown on screen (BU, 11 Dec): Vehicle Received, JC Opened, WIP,
// Final Inspection, Washing, Ready for Delivery.
export const STAGES = ["Vehicle Received", "JC Opened", "WIP", "Final Inspection", "Washing", "Ready for Delivery"];

// DMS stage name (lower case) -> screen stage. BU: "Jobs & parts added" is taken as "Ready for Delivery".
// A new DMS stage name only needs one more line here.
export const DMS_STAGE_MAP: Record<string, string> = {
  "vehicle received": "Vehicle Received",
  "jc opened": "JC Opened",
  "wip": "WIP",
  "final inspection": "Final Inspection",
  "washing": "Washing",
  "ready for delivery": "Ready for Delivery",
  "jobs & parts added": "Ready for Delivery",
};

// ---- Screen columns (configurable) -------------------------------------------------------------------------------
// Each screen shows the columns listed here, left to right. To ADD a column:
//  - a column that already exists in src/columns.tsx (e.g. "customer", "department"): add its id to the list;
//  - a NEW DMS field: add { id: "bay", header: "Bay" } and send the value as `extra.bay` from the data source
//    (no other code change). `weight` is the relative width (optional); the table fits any number of columns.
// To REMOVE a column: delete its line.
export type ScreenId = "appointments" | "walkins" | "status";
export interface ColumnSpec { id: string; header?: string; weight?: number }

export const COLUMNS: Record<ScreenId, ColumnSpec[]> = {
  appointments: [{ id: "no" }, { id: "apptTime" }, { id: "gateIn" }, { id: "regNo" }, { id: "model" }, { id: "customer" }, { id: "advisor" }, { id: "visitReason" }],
  walkins: [{ id: "no" }, { id: "gateIn" }, { id: "regNo" }, { id: "model" }, { id: "customer" }, { id: "advisor" }, { id: "visitReason" }],
  status: [
    { id: "regNo" }, { id: "model" }, { id: "visitReason" }, { id: "advisor" }, { id: "jcOpenedDate" },
    ...STAGES.map((s) => ({ id: `stage:${s}` })),
  ],
};

export const DMS_REFRESH_SECONDS = 60; // how often data is re-read from the DMS
export const PAGE_SECONDS = 15;        // TV list paging when rows don't fit
export const TAB_SWITCH_SECONDS = 15;  // Front Office auto-switch between the three screens
