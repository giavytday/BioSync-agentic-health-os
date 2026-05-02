import { useState } from "react";
import { useGetUserProfile } from "@workspace/api-client-react";
import { DashboardSummary } from "@/components/dashboard-summary";
import { NervousSystemState } from "@/components/nervous-system-state";
import { HistoricalTrendChart } from "@/components/historical-trend-chart";
import { DynamicProtocol } from "@/components/dynamic-protocol";
import { EmotionalCheckin } from "@/components/emotional-checkin";
import { OnboardingModal } from "@/components/onboarding-modal";

export type ViewMode = "PRO" | "FLOW";

export default function Home() {
  const [viewMode, setViewMode] = useState<ViewMode>("PRO");
  const [forceShowOnboarding, setForceShowOnboarding] = useState(false);

  const { data: profile, isLoading: profileLoading } = useGetUserProfile();

  const showOnboarding =
    forceShowOnboarding || (!profileLoading && profile && !profile.onboardingCompleted);

  return (
    <div className="relative min-h-[100dvh] bg-[#070912] text-white overflow-x-hidden">

      {/* Ambient orb underlay */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
        <div className="absolute -top-48 -left-32 w-[500px] h-[500px] rounded-full bg-purple-600/20 blur-[120px]" />
        <div className="absolute top-1/3 -right-24 w-[400px] h-[400px] rounded-full bg-cyan-500/12 blur-[100px]" />
        <div className="absolute bottom-32 left-1/4 w-[360px] h-[360px] rounded-full bg-indigo-500/15 blur-[100px]" />
        <div className="absolute top-2/3 left-1/2 w-[300px] h-[300px] rounded-full bg-emerald-600/8 blur-[90px]" />
      </div>

      {/* Scrollable content */}
      <div className="relative pb-[236px]" style={{ zIndex: 10 }}>

        {/* Header */}
        <header className="px-4 pt-8 pb-6 md:px-8 md:pt-10">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-white/40">
                  {profile?.name ? `Welcome back, ${profile.name}` : "Telemetry Active"}
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white truncate">
                BioSync
                <span className="text-white/30 ml-2 font-light">OS</span>
              </h1>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* PRO / FLOW segmented control */}
              <div
                className="flex items-center p-1 rounded-full"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                {(["PRO", "FLOW"] as ViewMode[]).map((mode) => {
                  const active = viewMode === mode;
                  return (
                    <button
                      key={mode}
                      onClick={() => setViewMode(mode)}
                      className="px-4 py-1.5 rounded-full text-[11px] font-bold tracking-widest transition-all duration-300 min-h-[36px] min-w-[52px]"
                      style={{
                        background: active ? "rgba(255,255,255,0.18)" : "transparent",
                        color: active ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.35)",
                        boxShadow: active
                          ? "0 2px 12px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.15)"
                          : "none",
                      }}
                    >
                      {mode}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </header>

        {/* Metric carousel */}
        <div className="px-4 md:px-8 mb-6">
          <DashboardSummary />
        </div>

        {/* Main content stack */}
        <div className="px-4 md:px-8 space-y-5">
          <NervousSystemState viewMode={viewMode} connectedDevice={profile?.connectedDevice ?? "NONE"} />
          <HistoricalTrendChart />
          <DynamicProtocol viewMode={viewMode} />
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

      {/* Onboarding modal overlay */}
      {showOnboarding && (
        <OnboardingModal onComplete={() => setForceShowOnboarding(false)} />
      )}
    </div>
  );
}
