import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { fetchNearbyQuakes, haversineKm, type Quake } from "./usgs";

export type PermissionState = "default" | "granted" | "denied" | "unsupported";

export interface AlertSettings {
  enabled: boolean;
  radiusKm: number;
  minMagnitude: number;
  soundOn: boolean;
  muted: boolean;
  forcePush: boolean;
}

export interface AlertHistoryItem {
  id: string;
  quakeId: string;
  mag: number;
  place: string;
  distanceKm: number;
  time: number;
  receivedAt: number;
}

const STORAGE_KEY = "winds_alert_settings_v1";
const HISTORY_KEY = "winds_alert_history_v1";
const NOTIFIED_KEY = "winds_alert_notified_ids_v1";

const DEFAULTS: AlertSettings = {
  enabled: false,
  radiusKm: 300,
  minMagnitude: 4.0,
  soundOn: true,
  muted: false,
  forcePush: false,
};

interface Ctx {
  permission: PermissionState;
  settings: AlertSettings;
  history: AlertHistoryItem[];
  location: { lat: number; lng: number } | null;
  setSettings: (patch: Partial<AlertSettings>) => void;
  requestPermission: () => Promise<PermissionState>;
  toggleEnabled: () => Promise<void>;
  testNotification: () => void;
  clearHistory: () => void;
}

const NotificationContext = createContext<Ctx | null>(null);

function loadJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

function playBeep() {
  try {
    const AC =
      (window.AudioContext as typeof AudioContext | undefined) ??
      ((window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext);
    if (!AC) return;
    const ctx = new AC();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.75);
    osc.onended = () => ctx.close();
  } catch {
    /* ignore */
  }
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [permission, setPermission] = useState<PermissionState>("default");
  const [settings, setSettingsState] = useState<AlertSettings>(DEFAULTS);
  const [history, setHistory] = useState<AlertHistoryItem[]>([]);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const notifiedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setSettingsState({ ...DEFAULTS, ...loadJSON(STORAGE_KEY, {} as Partial<AlertSettings>) });
    setHistory(loadJSON<AlertHistoryItem[]>(HISTORY_KEY, []));
    notifiedRef.current = new Set(loadJSON<string[]>(NOTIFIED_KEY, []));
    if (typeof window === "undefined") return;
    if (!("Notification" in window)) {
      setPermission("unsupported");
    } else {
      setPermission(Notification.permission as PermissionState);
    }
  }, []);

  const persistSettings = useCallback((next: AlertSettings) => {
    setSettingsState(next);
    saveJSON(STORAGE_KEY, next);
  }, []);

  const setSettings = useCallback(
    (patch: Partial<AlertSettings>) => {
      persistSettings({ ...settings, ...patch });
    },
    [settings, persistSettings],
  );

  const requestPermission = useCallback(async (): Promise<PermissionState> => {
    if (!("Notification" in window)) return "unsupported";
    if (Notification.permission === "granted") {
      setPermission("granted");
      return "granted";
    }
    const res = await Notification.requestPermission();
    setPermission(res as PermissionState);
    return res as PermissionState;
  }, []);

  const toggleEnabled = useCallback(async () => {
    if (!settings.enabled) {
      const p = await requestPermission();
      if (p !== "granted") return;
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
          () => setLocation(null),
          { enableHighAccuracy: false, timeout: 10000, maximumAge: 300_000 },
        );
      }
      persistSettings({ ...settings, enabled: true });
    } else {
      persistSettings({ ...settings, enabled: false });
    }
  }, [settings, persistSettings, requestPermission]);

  const pushAlert = useCallback(
    (q: Quake, distanceKm: number) => {
      if (notifiedRef.current.has(q.id)) return;
      notifiedRef.current.add(q.id);
      const arr = Array.from(notifiedRef.current).slice(-500);
      saveJSON(NOTIFIED_KEY, arr);

      const item: AlertHistoryItem = {
        id: `${q.id}-${Date.now()}`,
        quakeId: q.id,
        mag: q.mag,
        place: q.place,
        distanceKm,
        time: q.time,
        receivedAt: Date.now(),
      };
      setHistory((prev) => {
        const next = [item, ...prev].slice(0, 50);
        saveJSON(HISTORY_KEY, next);
        return next;
      });

      if (settings.muted) return;
      if (settings.soundOn) playBeep();
      if (permission !== "granted") return;
      try {
        new Notification("⚠️ Earthquake Alert", {
          body: `M${q.mag.toFixed(1)} • ${q.place}\nDistance: ${Math.round(distanceKm)} km`,
          tag: q.id,
          icon: "/favicon.ico",
        });
      } catch {
        /* ignore */
      }
    },
    [permission, settings.muted, settings.soundOn],
  );

  // Monitoring loop
  useEffect(() => {
    if (!settings.enabled) return;
    let cancelled = false;

    async function poll() {
      try {
        // Worldwide major check
        const worldwide = await fetchNearbyQuakes({
          lat: 0,
          lng: 0,
          radiusKm: 20000,
          minMag: 7,
          hours: 6,
        });
        if (cancelled) return;
        worldwide.forEach((q) => pushAlert(q, q.distanceKm));

        // Nearby
        if (location) {
          const nearby = await fetchNearbyQuakes({
            lat: location.lat,
            lng: location.lng,
            radiusKm: settings.radiusKm,
            minMag: settings.minMagnitude,
            hours: 6,
          });
          if (cancelled) return;
          nearby.forEach((q) => {
            const d = haversineKm(location, { lat: q.lat, lng: q.lng });
            pushAlert(q, d);
          });
        }
      } catch {
        /* swallow; we'll retry */
      }
    }

    void poll();
    const interval = window.setInterval(poll, 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [settings.enabled, settings.radiusKm, settings.minMagnitude, location, pushAlert]);

  const testNotification = useCallback(() => {
    if (settings.soundOn && !settings.muted) playBeep();
    if (permission === "granted" && !settings.muted) {
      try {
        new Notification("⚠️ Earthquake Alert (Test)", {
          body: "Magnitude 5.8 • South Cotabato Region\nDistance: 74 km",
          icon: "/favicon.ico",
        });
      } catch {
        /* ignore */
      }
    }
    const item: AlertHistoryItem = {
      id: `test-${Date.now()}`,
      quakeId: "test",
      mag: 5.8,
      place: "South Cotabato Region (Test)",
      distanceKm: 74,
      time: Date.now(),
      receivedAt: Date.now(),
    };
    setHistory((prev) => {
      const next = [item, ...prev].slice(0, 50);
      saveJSON(HISTORY_KEY, next);
      return next;
    });
  }, [permission, settings.muted, settings.soundOn]);

  const clearHistory = useCallback(() => {
    setHistory([]);
    saveJSON(HISTORY_KEY, []);
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      permission,
      settings,
      history,
      location,
      setSettings,
      requestPermission,
      toggleEnabled,
      testNotification,
      clearHistory,
    }),
    [
      permission,
      settings,
      history,
      location,
      setSettings,
      requestPermission,
      toggleEnabled,
      testNotification,
      clearHistory,
    ],
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used inside NotificationProvider");
  return ctx;
}