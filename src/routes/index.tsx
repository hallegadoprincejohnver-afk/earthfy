import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { GalaxyBackground } from "../components/GalaxyBackground";
import { DetectButton } from "../components/DetectButton";
import { DataSourceSection, Footer, WhySection } from "../components/Sections";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Winds Earthquake Intelligence — Real-Time Seismic Monitoring" },
      {
        name: "description",
        content:
          "Detect earthquakes near you in real time. Cinematic dashboard powered by the USGS global seismic network.",
      },
      { property: "og:title", content: "Winds Earthquake Intelligence" },
      {
        property: "og:description",
        content:
          "Detect earthquakes near you in real time. Cinematic dashboard powered by the USGS global seismic network.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <GalaxyBackground />
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2.5">
          <div
            className="h-8 w-8 rounded-lg"
            style={{ background: "var(--gradient-aurora)", boxShadow: "var(--glow-primary)" }}
          />
          <span className="font-display text-base font-bold tracking-tight">Winds</span>
        </div>
        <nav className="hidden gap-7 text-sm text-muted-foreground sm:flex">
          <a href="#why" className="hover:text-foreground">Why</a>
          <a href="#data" className="hover:text-foreground">Data</a>
        </nav>
      </header>

      <main className="relative">
        <section className="mx-auto flex max-w-4xl flex-col items-center px-6 pt-16 pb-28 text-center sm:pt-24 sm:pb-36">
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="glass-panel mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs uppercase tracking-[0.25em] text-muted-foreground"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
            Live seismic intelligence
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.05 }}
            className="text-balance text-5xl font-bold leading-[1.05] tracking-tight sm:text-7xl"
          >
            <span className="text-aurora">Winds</span> Earthquake
            <br /> Intelligence
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mt-6 max-w-xl text-balance text-base text-muted-foreground sm:text-lg"
          >
            Real-time seismic monitoring powered by global geological networks.
            Detect, visualize, and understand every tremor — from your exact location.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="mt-10"
          >
            <DetectButton />
            <p className="mt-4 text-xs text-muted-foreground">
              We use your browser location only to find nearby earthquakes.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="mt-20 grid w-full max-w-3xl grid-cols-3 gap-4 text-left"
          >
            {[
              { k: "30s", v: "Refresh rate" },
              { k: "1000km", v: "Detection radius" },
              { k: "USGS", v: "Trusted source" },
            ].map((s) => (
              <div key={s.v} className="glass-panel p-4 sm:p-5">
                <div className="font-display text-2xl font-bold text-aurora sm:text-3xl">{s.k}</div>
                <div className="mt-1 text-[11px] uppercase tracking-widest text-muted-foreground">
                  {s.v}
                </div>
              </div>
            ))}
          </motion.div>
        </section>

        <div id="why"><WhySection /></div>
        <div id="data"><DataSourceSection /></div>
      </main>

      <Footer />
    </div>
  );
}
