import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  BellOff,
  BellRing,
  Settings2,
  Volume2,
  VolumeX,
  Zap,
  History,
  X,
  Play,
  Trash2,
} from "lucide-react";
import { useNotifications } from "@/lib/notifications";
import { severityOf, severityMeta } from "@/lib/usgs";

function statusLabel(perm: string, enabled: boolean) {
  if (perm === "unsupported") return { text: "Unsupported", tone: "text-muted-foreground" };
  if (perm === "denied") return { text: "Permission Blocked", tone: "text-destructive" };
  if (enabled && perm === "granted") return { text: "Enabled", tone: "text-emerald-400" };
  return { text: "Disabled", tone: "text-muted-foreground" };
}

export function AlertButton() {
  const { permission, settings, toggleEnabled } = useNotifications();
  const [openPanel, setOpenPanel] = useState(false);
  const status = statusLabel(permission, settings.enabled);
  const active = settings.enabled && permission === "granted";

  return (
    <>
      <div className="flex flex-col items-center gap-2">
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => void toggleEnabled()}
            className={`group relative inline-flex items-center gap-2 overflow-hidden rounded-full px-6 py-3 text-sm font-semibold transition-all ${
              active
                ? "border border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
                : "glass-panel hover:border-primary/40 hover:text-primary"
            }`}
          >
            {active ? <BellRing className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
            {active ? "Alerts Enabled" : "Enable Earthquake Alerts"}
          </motion.button>
          <button
            onClick={() => setOpenPanel(true)}
            className="glass-panel inline-flex items-center justify-center rounded-full p-3 transition-colors hover:text-primary"
            aria-label="Notification settings"
          >
            <Settings2 className="h-4 w-4" />
          </button>
        </div>
        <span className={`text-[10px] uppercase tracking-[0.25em] ${status.tone}`}>
          {status.text}
        </span>
      </div>
      <AlertCenterPanel open={openPanel} onClose={() => setOpenPanel(false)} />
    </>
  );
}

function AlertCenterPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const {
    settings,
    setSettings,
    permission,
    testNotification,
    history,
    clearHistory,
    toggleEnabled,
  } = useNotifications();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="glass-panel relative max-h-[90vh] w-full max-w-lg overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute right-4 top-4 rounded-full p-1.5 text-muted-foreground hover:bg-background/50 hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
            <h2 className="font-display text-xl font-bold">Earthquake Alerts</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Status:{" "}
              <span className={statusLabel(permission, settings.enabled).tone}>
                {statusLabel(permission, settings.enabled).text}
              </span>
            </p>

            <div className="mt-6 space-y-5">
              <Toggle
                label="Push notifications"
                desc="Receive browser alerts for nearby quakes."
                icon={<Bell className="h-4 w-4" />}
                checked={settings.enabled && permission === "granted"}
                onChange={() => void toggleEnabled()}
              />
              <Toggle
                label="Force push (FCM)"
                desc="Use Firebase Cloud Messaging for true background push. Requires Firebase setup."
                icon={<Zap className="h-4 w-4" />}
                checked={settings.forcePush}
                onChange={(v) => setSettings({ forcePush: v })}
              />
              <Toggle
                label="Sound alert"
                desc="Play a tone when an alert fires."
                icon={
                  settings.soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />
                }
                checked={settings.soundOn}
                onChange={(v) => setSettings({ soundOn: v })}
              />
              <Toggle
                label="Mute notifications"
                desc="Temporarily silence all alerts."
                icon={<BellOff className="h-4 w-4" />}
                checked={settings.muted}
                onChange={(v) => setSettings({ muted: v })}
              />

              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium">Alert radius</span>
                  <span className="font-display tabular-nums text-primary">
                    {settings.radiusKm} km
                  </span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={1000}
                  step={50}
                  value={settings.radiusKm}
                  onChange={(e) => setSettings({ radiusKm: Number(e.target.value) })}
                  className="w-full accent-[oklch(0.78_0.18_230)]"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium">Minimum magnitude</span>
                  <span className="font-display tabular-nums text-primary">
                    M{settings.minMagnitude.toFixed(1)}
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={7}
                  step={0.1}
                  value={settings.minMagnitude}
                  onChange={(e) => setSettings({ minMagnitude: Number(e.target.value) })}
                  className="w-full accent-[oklch(0.78_0.18_230)]"
                />
              </div>

              <button
                onClick={testNotification}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/20"
              >
                <Play className="h-4 w-4" /> Send test notification
              </button>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="inline-flex items-center gap-2 text-sm font-semibold">
                    <History className="h-4 w-4" /> History
                  </h3>
                  {history.length > 0 && (
                    <button
                      onClick={clearHistory}
                      className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3 w-3" /> Clear
                    </button>
                  )}
                </div>
                {history.length === 0 ? (
                  <p className="rounded-xl border border-border/50 bg-background/30 p-4 text-center text-xs text-muted-foreground">
                    No alerts yet.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {history.slice(0, 8).map((h) => {
                      const meta = severityMeta[severityOf(h.mag)];
                      return (
                        <li
                          key={h.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-border/50 bg-background/30 p-3 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="truncate font-medium">{h.place}</div>
                            <div className="text-[10px] text-muted-foreground">
                              {Math.round(h.distanceKm)} km •{" "}
                              {new Date(h.time).toLocaleString()}
                            </div>
                          </div>
                          <span
                            className={`shrink-0 rounded-full border px-2 py-0.5 font-display text-xs ${meta.tw}`}
                          >
                            M{h.mag.toFixed(1)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Toggle({
  label,
  desc,
  icon,
  checked,
  onChange,
}: {
  label: string;
  desc: string;
  icon: React.ReactNode;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-border/50 bg-background/30 p-3">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 text-primary">{icon}</div>
        <div>
          <div className="text-sm font-medium">{label}</div>
          <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-1 h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-primary" : "bg-muted"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-background shadow transition-transform ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
    </label>
  );
}