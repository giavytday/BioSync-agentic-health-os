import { DashboardSummary } from "@/components/dashboard-summary";
import { NervousSystemState } from "@/components/nervous-system-state";
import { DynamicProtocol } from "@/components/dynamic-protocol";
import { EmotionalCheckin } from "@/components/emotional-checkin";

export default function Home() {
  return (
    <div className="relative min-h-[100dvh] bg-[#070912] text-white overflow-x-hidden">

      {/* Ambient orb underlay — fixed so they glow behind all content */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
        <div className="absolute -top-48 -left-32 w-[500px] h-[500px] rounded-full bg-purple-600/20 blur-[120px]" />
        <div className="absolute top-1/3 -right-24 w-[400px] h-[400px] rounded-full bg-cyan-500/12 blur-[100px]" />
        <div className="absolute bottom-32 left-1/4 w-[360px] h-[360px] rounded-full bg-indigo-500/15 blur-[100px]" />
        <div className="absolute top-2/3 left-1/2 w-[300px] h-[300px] rounded-full bg-emerald-600/8 blur-[90px]" />
      </div>

      {/* Scrollable content — padded bottom for fixed check-in zone */}
      <div className="relative pb-[236px]" style={{ zIndex: 10 }}>

        {/* Header */}
        <header className="px-4 pt-8 pb-6 md:px-8 md:pt-10">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-white/40">
                  Telemetry Active
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white">
                Bio-Individuality
                <span className="text-white/30 ml-2 font-light">OS</span>
              </h1>
            </div>
            <div
              className="px-3 py-1.5 rounded-full text-[11px] font-semibold tracking-widest uppercase"
              style={{
                background: "rgba(34,211,238,0.08)",
                border: "1px solid rgba(34,211,238,0.2)",
                color: "rgba(34,211,238,0.8)",
              }}
            >
              v0.1.0-α
            </div>
          </div>
        </header>

        {/* Metric carousel */}
        <div className="px-4 md:px-8 mb-6">
          <DashboardSummary />
        </div>

        {/* Main content stack */}
        <div className="px-4 md:px-8 space-y-5">
          <NervousSystemState />
          <DynamicProtocol />
        </div>
      </div>

      {/* Fixed bottom action zone */}
      <div
        className="fixed bottom-0 left-0 right-0"
        style={{
          zIndex: 20,
          background: "rgba(7,9,18,0.75)",
          backdropFilter: "blur(32px) saturate(1.4)",
          WebkitBackdropFilter: "blur(32px) saturate(1.4)",
          borderTop: "1px solid rgba(255,255,255,0.07)",
        }}
      >
        <EmotionalCheckin />
      </div>
    </div>
  );
}
