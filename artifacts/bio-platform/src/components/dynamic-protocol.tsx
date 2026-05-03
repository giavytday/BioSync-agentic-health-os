import { useState } from "react";
import {
  useGetTodayPlan,
  useGenerateAgentPlan,
  getGetTodayPlanQueryKey,
  getGetDashboardSummaryQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Bot, RefreshCw, Dumbbell, Apple, Moon, ChevronDown, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { ViewMode } from "@/pages/home";

const glass =
  "rounded-[32px] overflow-hidden" +
  " bg-white/[0.02] backdrop-blur-2xl" +
  " border border-white/[0.05] [border-top-color:rgba(255,255,255,0.15)]" +
  " shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]";

export function DynamicProtocol({ viewMode }: { viewMode: ViewMode }) {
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className={`${glass} relative`}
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
      {!plan ? (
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

          {/* Rationale toggle — PRO mode only */}
          {viewMode === "PRO" && (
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
              /* ── FLOW mode: clean current plan only ── */
              <>
                <FlowProtocolBlock icon={<Dumbbell className="h-4 w-4" />} title="Movement" text={plan.exerciseChanged ? plan.adjustedExercise : plan.originalExercise} accentColor="rgba(52,211,153" />
                <FlowProtocolBlock icon={<Apple className="h-4 w-4" />} title="Nutrition" text={plan.dietChanged ? plan.adjustedDiet : plan.originalDiet} accentColor="rgba(251,191,36" />
                <FlowProtocolBlock icon={<Moon className="h-4 w-4" />} title="Rest" text={plan.restChanged ? plan.adjustedRest : plan.originalRest} accentColor="rgba(167,139,250" />
              </>
            ) : (
              /* ── PRO mode: full override view with strikethroughs ── */
              <>
                <ProProtocolBlock icon={<Dumbbell className="h-4 w-4" />} title="Exercise" original={plan.originalExercise} adjusted={plan.adjustedExercise} changed={plan.exerciseChanged} accentColor="rgba(52,211,153" />
                <ProProtocolBlock icon={<Apple className="h-4 w-4" />} title="Nutrition" original={plan.originalDiet} adjusted={plan.adjustedDiet} changed={plan.dietChanged} accentColor="rgba(251,191,36" />
                <ProProtocolBlock icon={<Moon className="h-4 w-4" />} title="Rest" original={plan.originalRest} adjusted={plan.adjustedRest} changed={plan.restChanged} accentColor="rgba(167,139,250" />
              </>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}

/* ── FLOW block: just shows what to do, no clinical detail ── */
function FlowProtocolBlock({
  icon,
  title,
  text,
  accentColor,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
  accentColor: string;
}) {
  return (
    <div
      className="flex gap-3 items-start px-4 py-4 rounded-2xl"
      style={{
        background: `${accentColor},0.06)`,
        border: `1px solid ${accentColor},0.12)`,
      }}
    >
      <div
        className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
        style={{ background: `${accentColor},0.12)`, color: `${accentColor},1)` }}
      >
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] mb-1" style={{ color: `${accentColor},0.6)` }}>
          {title}
        </p>
        <p className="text-sm text-white/80 leading-relaxed">{text}</p>
      </div>
    </div>
  );
}

/* ── PRO block: strikethrough original + glowing override ── */
function ProProtocolBlock({
  icon,
  title,
  original,
  adjusted,
  changed,
  accentColor,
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
            <p className="text-sm text-white/30 line-through leading-snug">{original}</p>
            <motion.p
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="text-sm font-medium leading-snug"
              style={{ color: `${accentColor},1)`, textShadow: `0 0 16px ${accentColor},0.4)` }}
            >
              {adjusted}
            </motion.p>
          </>
        ) : (
          <p className="text-sm text-white/65 leading-snug">{original}</p>
        )}
      </div>
    </div>
  );
}
