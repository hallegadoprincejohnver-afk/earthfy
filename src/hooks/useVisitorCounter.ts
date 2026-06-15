import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { detectCountry, getSessionId } from "@/lib/session";

export interface VisitorStats {
  online: number;
  totalToday: number;
  totalAllTime: number;
  countries: number;
}

let visitLogged = false;

export function useVisitorCounter() {
  const [stats, setStats] = useState<VisitorStats>({
    online: 1,
    totalToday: 0,
    totalAllTime: 0,
    countries: 0,
  });

  useEffect(() => {
    let cancelled = false;
    const sessionId = getSessionId();

    async function logVisit() {
      if (visitLogged) return;
      visitLogged = true;
      const country = await detectCountry();
      await supabase.from("visits").insert({ session_id: sessionId, country });
    }

    async function loadAggregates() {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const [{ count: total }, { count: today }, { data: countryRows }] = await Promise.all([
        supabase.from("visits").select("*", { count: "exact", head: true }),
        supabase
          .from("visits")
          .select("*", { count: "exact", head: true })
          .gte("created_at", startOfDay.toISOString()),
        supabase.from("visits").select("country").not("country", "is", null).limit(5000),
      ]);
      if (cancelled) return;
      const unique = new Set<string>();
      (countryRows ?? []).forEach((r) => r.country && unique.add(r.country));
      setStats((s) => ({
        ...s,
        totalToday: today ?? 0,
        totalAllTime: total ?? 0,
        countries: unique.size,
      }));
    }

    void logVisit().then(loadAggregates);

    const channel = supabase.channel("visitors-online", {
      config: { presence: { key: sessionId } },
    });

    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState();
        const count = Object.keys(state).length;
        setStats((s) => ({ ...s, online: Math.max(count, 1) }));
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({ online_at: new Date().toISOString() });
        }
      });

    const interval = window.setInterval(loadAggregates, 60_000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      void supabase.removeChannel(channel);
    };
  }, []);

  return stats;
}