import { Users } from "lucide-react";
import { useVisitorCounter } from "@/hooks/useVisitorCounter";

export function VisitorCounter({ compact = false }: { compact?: boolean }) {
  const { online } = useVisitorCounter();
  return (
    <div
      className={`glass-panel inline-flex items-center gap-2 rounded-full ${
        compact ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"
      }`}
      title={`${online.toLocaleString()} online now`}
    >
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
      </span>
      <Users className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
      <span className="font-display font-semibold tabular-nums">{online.toLocaleString()}</span>
      <span className="text-muted-foreground">Online</span>
    </div>
  );
}

export function VisitorStatsCard() {
  const stats = useVisitorCounter();
  const cells = [
    { label: "Active Now", value: stats.online, icon: "👥" },
    { label: "Visits Today", value: stats.totalToday, icon: "👁️" },
    { label: "All Time", value: stats.totalAllTime, icon: "📈" },
    { label: "Countries", value: stats.countries, icon: "🌎" },
  ];
  return (
    <div className="glass-panel p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-base font-semibold">Live audience</h3>
        <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-emerald-400">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> Realtime
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cells.map((c) => (
          <div key={c.label} className="rounded-xl border border-border/50 bg-background/30 p-3">
            <div className="text-xl">{c.icon}</div>
            <div className="mt-1 font-display text-2xl font-bold tabular-nums text-aurora">
              {c.value.toLocaleString()}
            </div>
            <div className="mt-0.5 text-[10px] uppercase tracking-widest text-muted-foreground">
              {c.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}