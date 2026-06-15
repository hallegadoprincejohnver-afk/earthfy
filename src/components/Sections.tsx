import { motion } from "framer-motion";
import { Activity, Globe2, Radar, ShieldCheck, Satellite } from "lucide-react";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 0.6, ease: "easeOut" as const },
};

export function WhySection() {
  const items = [
    { icon: Radar, title: "Real-time tracking", body: "Streamed directly from global seismic stations, refreshed every 30 seconds." },
    { icon: Globe2, title: "Global coverage", body: "Every recorded tremor — from micro events to severe quakes — anywhere on Earth." },
    { icon: Activity, title: "Location intelligence", body: "Distance, depth, magnitude, and severity calculated from your exact coordinates." },
    { icon: ShieldCheck, title: "Trusted source", body: "Powered by the United States Geological Survey, the world's reference for seismology." },
  ];
  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-24">
      <motion.div {...fadeUp} className="mb-12 text-center">
        <p className="font-display text-xs uppercase tracking-[0.3em] text-primary">Why Winds</p>
        <h2 className="mt-3 text-3xl font-bold sm:text-5xl">A seismic command center</h2>
        <p className="mx-auto mt-4 max-w-2xl text-balance text-muted-foreground">
          Built for professionals who need precision, speed, and clarity when the ground starts to move.
        </p>
      </motion.div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((it, i) => (
          <motion.div
            key={it.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="glass-panel p-6"
          >
            <div
              className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl"
              style={{ background: "var(--gradient-aurora)", color: "var(--primary-foreground)" }}
            >
              <it.icon className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-semibold">{it.title}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{it.body}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export function DataSourceSection() {
  return (
    <section className="mx-auto w-full max-w-5xl px-6 py-20">
      <motion.div {...fadeUp} className="glass-panel relative overflow-hidden p-10 sm:p-14">
        <div
          className="pointer-events-none absolute -top-32 -right-32 h-80 w-80 rounded-full opacity-40 blur-3xl"
          style={{ background: "var(--gradient-aurora)" }}
        />
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-2xl"
            style={{ background: "var(--gradient-aurora)", color: "var(--primary-foreground)" }}
          >
            <Satellite className="h-7 w-7" />
          </div>
          <div>
            <p className="font-display text-xs uppercase tracking-[0.3em] text-primary">Data Source</p>
            <h2 className="mt-2 text-2xl font-bold sm:text-4xl">USGS Global Seismic Network</h2>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              Continuously updated seismic feeds from the United States Geological Survey — the same source trusted by emergency response teams and research institutions worldwide.
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border/40 px-6 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 text-center text-xs text-muted-foreground sm:flex-row sm:justify-between sm:text-left">
        <p>© {new Date().getFullYear()} Winds Earthquake Intelligence</p>
        <p className="max-w-md">
          For informational and situational awareness only. Not a substitute for official emergency services.
        </p>
      </div>
    </footer>
  );
}
