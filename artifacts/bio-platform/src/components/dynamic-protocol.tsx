import { useState } from "react";
import {
  useGetTodayPlan,
  useGenerateAgentPlan,
  getGetTodayPlanQueryKey,
  getGetDashboardSummaryQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Bot, RefreshCw, Dumbbell, Apple, Moon, ChevronDown, Sparkles, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { ViewMode } from "@/pages/home";
import type { LiveAiProtocol } from "@/components/gatekeeper-overlay";

const glass =
  "rounded-[32px] overflow-hidden" +
  " bg-white/[0.02] backdrop-blur-2xl" +
  " border border-white/[0.05] [border-top-color:rgba(255,255,255,0.15)]" +
  " shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]";

export function DynamicProtocol({
  viewMode,
  liveAiProtocol,
}: {
  viewMode: ViewMode;
  liveAiProtocol?: LiveAiProtocol | null;
}) {
  const { data: plan, isLoading } = useGetTodayPlan();
  const generatePlan = useGenerateAgentPlan();
  const queryClient = useQueryClient();
  const [rationaleOpen, setRationaleOpen] = useState(false);

  const handleGenerate = () => {
    generatePlan.mutate({ data: { viewMode } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTodayPlanQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
        setRationaleOpen(false);
      },
    });
  };

  if (isLoading) {
    return (
      <div
        className="h-64 rounded-3xl animate-pulse"
        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}
      />
    );
  }

  const isProcessing = generatePlan.isPending;

  // Live protocol overrides the plan fields when present
  const displayExercise = liveAiProtocol?.exerciseOverride ?? (plan?.exerciseChanged ? plan.adjustedExercise : plan?.originalExercise);
  const displayDiet     = liveAiProtocol?.dietOverride     ?? (plan?.dietChanged     ? plan.adjustedDiet     : plan?.originalDiet);
  const displayRest     = plan?.restChanged ? plan.adjustedRest : plan?.originalRest;
  const hasLive         = !!liveAiProtocol;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className={`${glass} relative`}
      style={hasLive ? { borderTopColor: "rgba(34,211,238,0.35)", boxShadow: "0 8px 40px rgba(0,0,0,0.4), 0 0 40px rgba(34,211,238,0.06)" } : {}}
    >
      {/* Processing overlay */}
      <AnimatePresence>
        {isProcessing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-4"
            style={{ background: "rgba(7,9,18,0.85)", backdropFilter: "blur(12px)", zIndex: 10 }}
          >
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ background: "rgba(34,211,238,0.08)", border: "1px solid rgba(34,211,238,0.2)", boxShadow: "0 0 32px rgba(34,211,238,0.15)" }}
            >
              <Bot className="h-7 w-7 text-cyan-400 animate-pulse" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-white mb-1">Recalibrating Protocol</p>
              <p className="text-xs text-white/40">AI Supervisor is analyzing your telemetry…</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div
        className="px-5 py-4 flex items-center justify-between"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        <div className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-white/30" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
            {viewMode === "FLOW" ? "Today's Plan" : "AI Protocol Override"}
          </span>
          {/* LIVE badge — shown when a fresh protocol just arrived from the Gatekeeper */}
          <AnimatePresence>
            {hasLive && (
              <motion.span
                key="live-badge"
                initial={{ opacity: 0, scale: 0.7, x: -6 }}
                animate={{ opacity: 1, scale: 1,   x: 0  }}
                exit={{   opacity: 0, scale: 0.7        }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest"
                style={{
                  background: "linear-gradient(135deg, rgba(34,211,238,0.2), rgba(52,211,153,0.15))",
                  border:     "1px solid rgba(34,211,238,0.45)",
                  color:      "rgba(34,211,238,0.95)",
                  boxShadow:  "0 0 12px rgba(34,211,238,0.2)",
                }}
              >
                <Zap className="h-2.5 w-2.5" />
                LIVE
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <button
          onClick={handleGenerate}
          disabled={isProcessing}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold min-h-[44px] transition-all duration-200 disabled:opacity-50"
          style={{ background: "rgba(34,211,238,0.08)", border: "1px solid rgba(34,211,238,0.2)", color: "rgba(34,211,238,0.9)" }}
          data-testid="button-run-ai"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isProcessing ? "animate-spin" : ""}`} />
          {viewMode === "FLOW" ? "Refresh" : "Run Supervisor"}
        </button>
      </div>

      {/* Content */}
      {!plan && !liveAiProtocol ? (
        <div className="p-8 flex flex-col items-center text-center gap-5">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
          >
            <Bot className="h-8 w-8 text-white/20" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white mb-1">
              {viewMode === "FLOW" ? "No Plan Yet" : "No Protocol Active"}
            </h3>
            <p className="text-sm text-white/40 max-w-xs leading-relaxed">
              {viewMode === "FLOW"
                ? "Get your personalized plan based on how your body is feeling today."
                : "Run the AI Health Supervisor to generate your optimized daily plan based on current biometric telemetry."}
            </p>
          </div>
          <button
            onClick={handleGenerate}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold min-h-[44px] transition-all duration-200"
            style={{ background: "rgba(34,211,238,0.12)", border: "1px solid rgba(34,211,238,0.3)", color: "rgb(34,211,238)" }}
            data-testid="button-generate-initial-plan"
          >
            <Bot className="h-4 w-4" />
            {viewMode === "FLOW" ? "Get My Plan" : "Generate AI Plan"}
          </button>
        </div>
      ) : (
        <div className="p-5 space-y-6">

          {/* ── Actuarial Forecast banner — only when live protocol is present ── */}
          <AnimatePresence>
            {hasLive && liveAiProtocol && (
              <motion.div
                key="actuarial"
                initial={{ opacity: 0, y: -8, height: 0 }}
                animate={{ opacity: 1, y: 0,  height: "auto" }}
                exit={{   opacity: 0, y: -8,  height: 0      }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div
                  className="px-4 py-3.5 rounded-2xl flex items-start gap-3"
                  style={{
                    background:   "linear-gradient(135deg, rgba(167,139,250,0.08), rgba(34,211,238,0.05))",
                    borderTop:    "1px solid rgba(167,139,250,0.35)",
                    borderLeft:   "1px solid rgba(167,139,250,0.12)",
                    borderRight:  "1px solid rgba(167,139,250,0.12)",
                    borderBottom: "1px solid rgba(167,139,250,0.06)",
                    boxShadow:    "0 4px 20px rgba(167,139,250,0.06)",
                  }}
                >
                  <div
                    className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                    style={{ background: "rgba(167,139,250,0.16)", border: "1px solid rgba(167,139,250,0.3)" }}
                  >
                    <Sparkles className="h-3.5 w-3.5 text-purple-300" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-purple-300/60 mb-1">
                      Actuarial Forecast
                    </p>
                    <p className="text-xs text-white/65 leading-relaxed">
                      {liveAiProtocol.actuarialForecast}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Rationale toggle — PRO mode only, uses DB plan rationale */}
          {viewMode === "PRO" && plan && (
            <div>
              <button
                onClick={() => setRationaleOpen((v) => !v)}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl min-h-[44px] transition-all duration-200"
                style={{ background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.2)" }}
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-violet-400" />
                  <span className="text-sm font-medium text-violet-300">Why did my plan change?</span>
                </div>
                <ChevronDown
                  className="h-4 w-4 text-violet-400 transition-transform duration-300 shrink-0"
                  style={{ transform: rationaleOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                />
              </button>
              <AnimatePresence>
                {rationaleOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div
                      className="mt-2 px-4 py-4 rounded-2xl"
                      style={{ background: "rgba(139,92,246,0.06)", border: "1px solid rgba(139,92,246,0.12)" }}
                    >
                      <p className="text-sm text-white/70 leading-relaxed">"{plan.supervisorRationale}"</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Protocol blocks */}
          <div className="space-y-5">
            {viewMode === "FLOW" ? (
              <>
                <FlowProtocolBlock
                  icon={<Dumbbell className="h-4 w-4" />}
                  title="Movement"
                  text={displayExercise ?? ""}
                  accentColor="rgba(52,211,153"
                  isLive={hasLive}
                />
                <FlowProtocolBlock
                  icon={<Apple className="h-4 w-4" />}
                  title="Nutrition"
                  text={displayDiet ?? ""}
                  accentColor="rgba(251,191,36"
                  isLive={hasLive}
                />
                <FlowProtocolBlock
                  icon={<Moon className="h-4 w-4" />}
                  title="Rest"
                  text={displayRest ?? (plan?.originalRest ?? "")}
                  accentColor="rgba(167,139,250"
                  isLive={false}
                />
              </>
            ) : (
              <>
                <ProProtocolBlock
                  icon={<Dumbbell className="h-4 w-4" />}
                  title="Exercise"
                  original={plan?.originalExercise ?? ""}
                  adjusted={displayExercise ?? ""}
                  changed={hasLive || (plan?.exerciseChanged ?? false)}
                  accentColor="rgba(52,211,153"
                />
                <ProProtocolBlock
                  icon={<Apple className="h-4 w-4" />}
                  title="Nutrition"
                  original={plan?.originalDiet ?? ""}
                  adjusted={displayDiet ?? ""}
                  changed={hasLive || (plan?.dietChanged ?? false)}
                  accentColor="rgba(251,191,36"
                />
                <ProProtocolBlock
                  icon={<Moon className="h-4 w-4" />}
                  title="Rest"
                  original={plan?.originalRest ?? ""}
                  adjusted={plan?.adjustedRest ?? ""}
                  changed={plan?.restChanged ?? false}
                  accentColor="rgba(167,139,250"
                />
              </>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}

/* ── FLOW block ── */
function FlowProtocolBlock({
  icon, title, text, accentColor, isLive,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
  accentColor: string;
  isLive?: boolean;
}) {
  return (
    <motion.div
      layout
      className="flex gap-3 items-start px-4 py-4 rounded-2xl"
      style={{
        background: `${accentColor},0.06)`,
        border: `1px solid ${accentColor},${isLive ? "0.25" : "0.12"})`,
        boxShadow: isLive ? `0 0 20px ${accentColor},0.08)` : "none",
      }}
    >
      <div
        className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
        style={{ background: `${accentColor},0.12)`, color: `${accentColor},1)` }}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] mb-1" style={{ color: `${accentColor},0.6)` }}>
          {title}
        </p>
        <AnimatePresence mode="wait">
          <motion.p
            key={text}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{   opacity: 0, y: -4 }}
            transition={{ duration: 0.3 }}
            className="text-sm text-white/80 leading-relaxed"
          >
            {text}
          </motion.p>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* ── PRO block ── */
function ProProtocolBlock({
  icon, title, original, adjusted, changed, accentColor,
}: {
  icon: React.ReactNode;
  title: string;
  original: string;
  adjusted: string;
  changed: boolean;
  accentColor: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span style={{ color: `${accentColor},0.6)` }}>{icon}</span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/35">{title}</span>
        </div>
        {changed && (
          <span
            className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
            style={{ background: `${accentColor},0.1)`, border: `1px solid ${accentColor},0.3)`, color: `${accentColor},0.9)` }}
          >
            OVERRIDDEN
          </span>
        )}
      </div>

      <div
        className="px-4 py-3 rounded-2xl space-y-2.5"
        style={{
          background: changed ? `${accentColor},0.05)` : "rgba(255,255,255,0.03)",
          border: changed ? `1px solid ${accentColor},0.15)` : "1px solid rgba(255,255,255,0.06)",
          boxShadow: changed ? `0 0 20px ${accentColor},0.08)` : "none",
        }}
      >
        {changed ? (
          <>
            {original && (
              <p className="text-sm text-white/30 line-through leading-snug">{original}</p>
            )}
            <AnimatePresence mode="wait">
              <motion.p
                key={adjusted}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{   opacity: 0       }}
                transition={{ duration: 0.35, delay: 0.05 }}
                className="text-sm font-medium leading-snug"
                style={{ color: `${accentColor},1)`, textShadow: `0 0 16px ${accentColor},0.4)` }}
              >
                {adjusted}
              </motion.p>
            </AnimatePresence>
          </>
        ) : (
          <p className="text-sm text-white/65 leading-snug">{original || adjusted}</p>
        )}
      </div>
    </div>
  );
}
