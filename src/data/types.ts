import type { Dept } from "../config";

export interface Bay {
  id: string;         // "B1"
  groupId: string;    // "BG1"
  dept: Dept;
  technician: string; // technician assigned to the bay today
}

// One job in a bay (from the DMS). Used by the sandbox data to move cars through the workshop.
export interface BayJob {
  bayId: string;
  regNo: string;
  model: string;
  jobType: string;
  customer: string;
  planStart: number;
  planEnd: number;
  actualStart?: number; // set when work starts
  actualEnd?: number;   // set when work is done
}

// Extra DMS fields that have no built-in column yet. Add a column in config.ts COLUMNS to show one.
export type Extra = Record<string, string | number | undefined>;

// What every screen row has in common (columns are built from this, see src/columns.tsx).
export interface ScreenRow {
  regNo: string;
  model: string;
  customer: string;
  advisor: string;
  dept: Dept;
  jobType: string;
  slot?: number;        // appointment time
  arrivedAt?: number;   // gate-in time
  jcOpenedAt?: number;  // job card opened
  dmsStage?: string;    // stage name as the DMS sends it
  extra?: Extra;
}

// Appointments screen: only vehicles that have gated in.
export interface Appointment extends ScreenRow { id: string; slot: number; arrivedAt: number }

// Walk-in screen: gated in without an appointment.
export interface WalkIn extends ScreenRow { id: string; arrivedAt: number }

// Vehicle Status screen: every vehicle in the workshop that passes the visit date / PTD rule (logic.ts showInStatus).
export interface LoungeVehicle extends ScreenRow {
  dmsStage: string;
  visitDate: number;  // reporting / visit date (any time on that day)
  ptd?: number;       // promised delivery (PTD); undefined = not set yet
}

export interface Snapshot {
  appointments: Appointment[];
  walkIns: WalkIn[];
  vehicles: LoungeVehicle[];
  fetchedAt: number;
}

// The screens only talk to this interface. Today: mock data. Later: a DMS adapter.
export interface DataSource {
  name: string;
  fetchSnapshot(now: number): Promise<Snapshot>;
}
