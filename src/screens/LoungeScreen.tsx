import { useEffect, useRef, useState } from "react";
import { AppHeader } from "../components/AppHeader";
import { DataTable } from "../components/DataTable";
import { FilterBar, PillGroup, ToolButton } from "../components/PillGroup";
import { playChime } from "../chime";
import { screenColumns } from "../columns";
import { TAB_SWITCH_SECONDS, type ScreenId } from "../config";
import { dataSource } from "../data/source";
import { useNow, useSnapshot } from "../hooks";
import { isReady, isSameDay, showInStatus } from "../logic";

const TABS: { value: ScreenId; label: string }[] = [
  { value: "appointments", label: "Appointments" },
  { value: "walkins", label: "Walk-in" },
  { value: "status", label: "Vehicle Status" },
];
const LOUNGE_ROW_REM = 2.9; // the same for every screen, page and window size

export function LoungeScreen({ user, onSignOut }: { user: { name: string; role: string }; onSignOut: () => void }) {
  const { snapshot, error, nextIn } = useSnapshot();
  const now = useNow(1000);
  const [tab, setTab] = useState<ScreenId>("appointments");
  const [autoSwitch, setAutoSwitch] = useState(true);
  const [countdown, setCountdown] = useState(TAB_SWITCH_SECONDS);
  const [sound, setSound] = useState(false);

  // Rotate Appointments -> Walk-in -> Vehicle Status every 15 seconds (can be paused).
  useEffect(() => {
    if (!autoSwitch) return;
    setCountdown(TAB_SWITCH_SECONDS);
    const t = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) { setTab((s) => TABS[(TABS.findIndex((x) => x.value === s) + 1) % TABS.length].value); return TAB_SWITCH_SECONDS; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [autoSwitch]);

  // Appointments: only vehicles that have gated in today. Walk-in: gated in today without an appointment.
  const appointments = (snapshot?.appointments ?? [])
    .filter((a) => a.arrivedAt !== undefined && isSameDay(a.slot, now))
    .sort((a, b) => a.slot - b.slot);
  const walkIns = (snapshot?.walkIns ?? []).filter((w) => isSameDay(w.arrivedAt, now)).sort((a, b) => a.arrivedAt - b.arrivedAt);
  // Vehicle Status: every vehicle in the workshop that passes the visit date / PTD rule.
  const vehicles = (snapshot?.vehicles ?? []).filter((v) => showInStatus(v, now));

  // Chime when a vehicle becomes ready for delivery (new data arrives every 60 s).
  const readyRegs = useRef<Set<string> | null>(null);
  useEffect(() => {
    const ready = new Set(vehicles.filter((v) => isReady(v.dmsStage)).map((v) => v.regNo));
    if (sound && readyRegs.current && [...ready].some((r) => !readyRegs.current!.has(r))) playChime();
    readyRegs.current = ready;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snapshot, sound]);

  const rows = tab === "appointments" ? appointments : tab === "walkins" ? walkIns : vehicles;
  const columns = screenColumns(tab, rows);
  const text = {
    appointments: { empty: "No vehicles have arrived for their appointment yet.", count: `${appointments.length} vehicles arrived for appointments today`,
      foot: "Appointment bookings can be made through the Tata Motors Service Connect App." },
    walkins: { empty: "No walk-in vehicles today.", count: `${walkIns.length} walk-in vehicles today`, foot: "Vehicles that came in without an appointment." },
    status: { empty: "No vehicles to show.", count: `${vehicles.length} vehicles in the workshop`, foot: "Live status; updates automatically." },
  }[tab];

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-page text-ink">
      <AppHeader context="Customer Lounge" name={user.name} role={user.role} updatedAt={snapshot?.fetchedAt} onSignOut={onSignOut} />
      <main className="flex min-h-0 flex-1 flex-col gap-2.5 px-4 pb-1 pt-3">
        <FilterBar>
          <PillGroup<ScreenId> label="Screen" value={tab} onChange={(t) => { setTab(t); setCountdown(TAB_SWITCH_SECONDS); }} options={TABS} />
          <div className="ml-auto flex items-center gap-3">
            <ToolButton onClick={() => setAutoSwitch(!autoSwitch)} title="Switch between the screens every 15 seconds">
              {autoSwitch ? <>Auto-switch in <b>{countdown}s</b> · Pause</> : "Auto-switch off · Resume"}
            </ToolButton>
            <ToolButton onClick={() => setSound(!sound)} title="Chime when a vehicle is ready">Chime {sound ? "on" : "off"}</ToolButton>
          </div>
        </FilterBar>
        <DataTable key={tab} columns={columns} rows={rows} rowKey={(r) => r.regNo} rowRem={LOUNGE_ROW_REM} empty={text.empty} countLabel={text.count} />
      </main>
      <footer className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 px-6 pb-1.5 text-[0.78rem] text-ink-3">
        <span>Data: {dataSource.name}{error ? <span className="ml-2 text-kpi-amber">· last refresh failed</span> : null}</span>
        <span>{text.foot}</span>
        <span>Next refresh in {nextIn}s</span>
      </footer>
    </div>
  );
}
