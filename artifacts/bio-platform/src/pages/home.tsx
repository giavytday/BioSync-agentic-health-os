import { useState } from "react";
import { useGetUserProfile } from "@workspace/api-client-react";
import { DashboardSummary } from "@/components/dashboard-summary";
import { NervousSystemState } from "@/components/nervous-system-state";
import { HistoricalTrendChart } from "@/components/historical-trend-chart";
import { DynamicProtocol } from "@/components/dynamic-protocol";
import { EmotionalCheckin } from "@/components/emotional-checkin";
import { OnboardingModal } from "@/components/onboarding-modal";
import { TrainingView } from "@/components/training-view";
import { NutritionView } from "@/components/nutrition-view";
import { TodaySynthesis } from "@/components/today-synthesis";
import { GatekeeperOverlay } from "@/components/gatekeeper-overlay";
import type { LiveAiProtocol } from "@/components/gatekeeper-overlay";
import { FeatureTourModal } from "@/components/feature-tour-modal";
import { SettingsPane } from "@/components/settings-pane";
import { AnimatePresence, motion } from "framer-motion";
import { User } from "lucide-react";

const TOUR_STORAGE_KEY = "biosync-has-seen-tour";

export type ViewMode = "PRO" | "FLOW";
type Tab = "Health" | "Fitness" | "Diet";

const TABS: { id: Tab; emoji: string }[] = [
  { id: "Health",  emoji: "❤️" },
  { id: "Fitness", emoji: "🏋️" },
  { id: "Diet",    emoji: "🥗" },
];

export default function Home() {
  const [viewMode, setViewMode]               = useState<ViewMode>("PRO");
  const [activeTab, setActiveTab]             = useState<Tab>("Health");
  const [forceShowOnboarding, setForceShowOnboarding] = useState(false);
  const [hasCompletedCheckIn, setHasCompletedCheckIn] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen]   = useState(false);
  const [liveAiProtocol, setLiveAiProtocol]   = useState<LiveAiProtocol | null>(null);
  const [hasSeenTour, setHasSeenTour]         = useState(
    () => localStorage.getItem(TOUR_STORAGE_KEY) === "true"
  );

  function completeTour() {
    localStorage.setItem(TOUR_STORAGE_KEY, "true");
    setHasSeenTour(true);
  }

  const { data: profile, isLoading: profileLoading } = useGetUserProfile();

  const showOnboarding =
    forceShowOnboarding || (!profileLoading && profile && !profile.onboardingCompleted);

  return (
    <div className="relative min-h-[100dvh] bg-[#070912] text-white overflow-x-hidden">

      {/* Ambient underlay — refractive orbs for glass cards to pick up */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
        <div
          className="absolute -top-72 -left-56 w-[800px] h-[800px] rounded-full blur-[120px]"
          style={{ background: "radial-gradient(circle, rgba(6,78,59,0.6) 0%, rgba(4,120,87,0.38) 38%, transparent 68%)" }}
        />
        <div
          className="absolute -bottom-56 -right-56 w-[700px] h-[700px] rounded-full blur-[120px]"
          style={{ background: "radial-gradient(circle, rgba(49,46,129,0.55) 0%, rgba(67,56,202,0.32) 40%, transparent 68%)" }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] rounded-full blur-[110px]"
          style={{ background: "radial-gradient(circle, rgba(8,145,178,0.13) 0%, transparent 70%)" }}
        />
      </div>

      {/* Scrollable content */}
      <div className="relative pb-[236px]" style={{ zIndex: 10 }}>

        {/* Header */}
        <header className="px-4 pt-8 pb-5 md:px-8 md:pt-10">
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

            {/* Right controls: PRO/FLOW + Profile icon */}
            <div className="flex items-center gap-2.5 shrink-0">
              {/* PRO / FLOW segmented control */}
              <div
                className="flex items-center p-1 rounded-full"
                style={{
                  background: "rgba(255,255,255,0.08)",
                  backdropFilter: "blur(20px) saturate(1.4)",
                  WebkitBackdropFilter: "blur(20px) saturate(1.4)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  boxShadow: "0 4px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)",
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
                        color:      active ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.35)",
                        boxShadow:  active ? "0 2px 12px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.15)" : "none",
                      }}
                    >
                      {mode}
                    </button>
                  );
                })}
              </div>

              {/* Profile avatar button */}
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 shrink-0"
                style={{
                  background:    "rgba(255,255,255,0.08)",
                  border:        "1px solid rgba(255,255,255,0.18)",
                  backdropFilter: "blur(20px)",
                  boxShadow:     "0 2px 12px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.1)",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.16)"; e.currentTarget.style.borderColor = "rgba(34,211,238,0.4)"; e.currentTarget.style.boxShadow = "0 0 16px rgba(34,211,238,0.18)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.18)"; e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.1)"; }}
                title="N=1 Baseline Settings"
              >
                {profile?.name ? (
                  <span className="text-sm font-bold text-white/80">
                    {profile.name.charAt(0).toUpperCase()}
                  </span>
                ) : (
                  <User className="h-4 w-4 text-white/60" />
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Tab navigation */}
        <div className="px-4 md:px-8 mb-5">
          <div
            className="flex items-center p-1 rounded-2xl gap-1"
            style={{
              background: "rgba(255,255,255,0.07)",
              backdropFilter: "blur(20px) saturate(1.3)",
              WebkitBackdropFilter: "blur(20px) saturate(1.3)",
              border: "1px solid rgba(255,255,255,0.1)",
              boxShadow: "0 4px_20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.08)",
            }}
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-300 min-h-[44px]"
                  style={{
                    background: active ? "rgba(255,255,255,0.12)" : "transparent",
                    color:      active ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.3)",
                    boxShadow:  active ? "0 2px 12px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.12)" : "none",
                  }}
                >
                  <span className="text-sm">{tab.emoji}</span>
                  {tab.id}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          {activeTab === "Health" && (
            <motion.div
              key="health"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <div className="px-4 md:px-8 mb-5">
                <DashboardSummary />
              </div>
              <div className="px-4 md:px-8 space-y-5">
                <NervousSystemState
                  viewMode={viewMode}
                  connectedDevice={profile?.connectedDevice ?? "NONE"}
                />
                {viewMode === "PRO" && (
                  <TodaySynthesis
                    liveAiProtocol={liveAiProtocol}
                    onJumpToFitness={() => setActiveTab("Fitness")}
                    onJumpToDiet={() => setActiveTab("Diet")}
                  />
                )}
                {viewMode === "PRO" && <HistoricalTrendChart />}
                <DynamicProtocol viewMode={viewMode} liveAiProtocol={liveAiProtocol} />
              </div>
            </motion.div>
          )}

          {activeTab === "Fitness" && (
            <motion.div
              key="fitness"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <TrainingView viewMode={viewMode} />
            </motion.div>
          )}

          {activeTab === "Diet" && (
            <motion.div
              key="diet"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <NutritionView viewMode={viewMode} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Fixed bottom action zone — only on Health */}
      {activeTab === "Health" && (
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
      )}

      {/* N=1 Settings slide-over */}
      <SettingsPane
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        profile={profile}
      />

      {/* Onboarding modal */}
      {showOnboarding && (
        <OnboardingModal onComplete={() => setForceShowOnboarding(false)} />
      )}

      {/* Gatekeeper — renders on top of everything, blocks dashboard until check-in */}
      {!hasCompletedCheckIn && (
        <GatekeeperOverlay
          viewMode={viewMode}
          onComplete={(protocol) => {
            setLiveAiProtocol(protocol);
            setHasCompletedCheckIn(true);
          }}
        />
      )}

      {/* Feature Tour — z-[300], sits above Gatekeeper; only shown to first-time users */}
      <AnimatePresence>
        {!hasSeenTour && (
          <FeatureTourModal onComplete={completeTour} />
        )}
      </AnimatePresence>
    </div>
  );
}
