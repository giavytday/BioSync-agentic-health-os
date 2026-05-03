import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import {
  useGenerateAgentPlan,
  useGetLatestBiometrics,
  getGetTodayPlanQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import type { ViewMode } from "@/pages/home";

// ── Pill toggle ───────────────────────────────────────────────────────────────

type PillOption = { value: number; label: string };

function PillToggle({
  options, value, onChange,
}: {
  options: PillOption[];
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center gap-1.5 w-full">
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className="flex-1 py-2 px-1 rounded-xl text-[11px] font-semibold transition-all duration-200 leading-tight text-center"
            style={{
              background: active ? "rgba(52,211,153,0.18)" : "rgba(255,255,255,0.04)",
              border:     active ? "1px solid rgba(52,211,153,0.4)" : "1px solid rgba(255,255,255,0.08)",
              color:      active ? "rgba(52,211,153,1)" : "rgba(255,255,255,0.35)",
              boxShadow:  active ? "0 0 18px rgba(52,211,153,0.18), inset 0 1px 0 rgba(52,211,153,0.15)" : "none",
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

// ── Data ──────────────────────────────────────────────────────────────────────

const RECOVERY_OPTIONS: PillOption[] = [
  { value: 1, label: "Exhausted" },
  { value: 2, label: "Tired"     },
  { value: 3, label: "Okay"      },
  { value: 4, label: "Good"      },
  { value: 5, label: "Charged"   },
];

const BANDWIDTH_OPTIONS: PillOption[] = [
  { value: 1, label: "Overwhelmed" },
  { value: 2, label: "Stressed"    },
  { value: 3, label: "Neutral"     },
  { value: 4, label: "Focused"     },
  { value: 5, label: "Clear"       },
];

// ── Progress dots ─────────────────────────────────────────────────────────────

function StepDots({ total, current }: { total: number; current: number }) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className="rounded-full transition-all duration-300"
          style={{
            width:      i < current ? 20 : 6,
            height:     6,
            background: i < current ? "rgba(52,211,153,0.85)" : "rgba(255,255,255,0.12)",
            boxShadow:  i < current ? "0 0 8px rgba(52,211,153,0.4)" : "none",
          }}
        />
      ))}
    </div>
  );
}

// ── Phase-aware CTA button ────────────────────────────────────────────────────

type Phase = "idle" | "loading" | "success" | "error";

function UnlockButton({ phase, onClick }: { phase: Phase; onClick: () => void }) {
  const content: Record<Phase, { icon: React.ReactNode; text: string; bg: string; shadow: string }> = {
    idle: {
      icon:   <Zap className="h-4 w-4 shrink-0" style={{ width: 16, height: 16 }} />,
      text:   "Sync State \u0026 Unlock OS",
      bg:     "linear-gradient(135deg, rgba(52,211,153,0.85) 0%, rgba(34,211,238,0.75) 100%)",
      shadow: "0 8px 32px rgba(52,211,153,0.35), 0 2px 8px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.2)",
    },
    loading: {
      icon:   <Loader2 className="h-4 w-4 shrink-0 animate-spin" style={{ width: 16, height: 16 }} />,
      text:   "Synthesizing N=1 Data\u2026",
      bg:     "linear-gradient(135deg, rgba(52,211,153,0.5) 0%, rgba(34,211,238,0.45) 100%)",
      shadow: "0 8px 32px rgba(52,211,153,0.2), inset 0 1px 0 rgba(255,255,255,0.1)",
    },
    success: {
      icon:   <CheckCircle2 className="h-4 w-4 shrink-0" style={{ width: 16, height: 16 }} />,
      text:   "Protocol Generated \u2014 Unlocking",
      bg:     "linear-gradient(135deg, rgba(52,211,153,0.9) 0%, rgba(16,185,129,0.8) 100%)",
      shadow: "0 8px 40px rgba(52,211,153,0.5), inset 0 1px 0 rgba(255,255,255,0.25)",
    },
    error: {
      icon:   <AlertCircle className="h-4 w-4 shrink-0" style={{ width: 16, height: 16 }} />,
      text:   "AI unavailable \u2014 Unlocking anyway",
      bg:     "linear-gradient(135deg, rgba(251,191,36,0.7) 0%, rgba(249,115,22,0.6) 100%)",
      shadow: "0 8px 32px rgba(251,191,36,0.25), inset 0 1px 0 rgba(255,255,255,0.12)",
    },
  };

  const c = content[phase];

  return (
    <button
      onClick={onClick}
      disabled={phase === "loading"}
      className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl text-sm font-bold tracking-wide transition-all duration-300 active:scale-[0.97] disabled:cursor-not-allowed"
      style={{
        background: c.bg,
        boxShadow:  c.shadow,
        color:      "rgba(7,9,18,0.92)",
        border:     "1px solid rgba(255,255,255,0.15)",
      }}
    >
      {c.icon}
      <span className="transition-all duration-300">{c.text}</span>
    </button>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

export function GatekeeperOverlay({
  viewMode,
  onComplete,
}: {
  viewMode: ViewMode;
  onComplete: () => void;
}) {
  const [recovery,  setRecovery]  = useState(3);
  const [bandwidth, setBandwidth] = useState(3);
  const [friction,  setFriction]  = useState("");
  const [phase,     setPhase]     = useState<Phase>("idle");
  const [exiting,   setExiting]   = useState(false);

  const generatePlan  = useGenerateAgentPlan();
  const { data: bio } = useGetLatestBiometrics();
  const queryClient   = useQueryClient();

  const filledSteps =
    (recovery  !== 3 ? 1 : 0) +
    (bandwidth !== 3 ? 1 : 0) +
    (friction.trim().length > 0 ? 1 : 0);

  function dismiss() {
    setExiting(true);
    setTimeout(() => onComplete(), 420);
  }

  function handleUnlock() {
    if (phase === "loading") return;
    setPhase("loading");

    generatePlan.mutate(
      {
        data: {
          viewMode,
          perceivedRecovery: recovery,
          mentalBandwidth:   bandwidth,
          frictionLog:       friction.trim() || undefined,
          currentTelemetry: {
            hrv:     bio?.hrvScore     ?? 54,
            sleep:   bio?.sleepScore   ?? 67,
            glucose: bio?.glucoseLevel ?? 86,
          },
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetTodayPlanQueryKey() });
          setPhase("success");
          setTimeout(() => dismiss(), 900);
        },
        onError: () => {
          setPhase("error");
          setTimeout(() => dismiss(), 1800);
        },
      }
    );
  }

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div
          key="gatekeeper"
          className="fixed inset-0 flex items-center justify-center px-4"
          style={{
            zIndex: 100,
            background: "rgba(7,9,18,0.82)",
            backdropFilter: "blur(48px) saturate(1.3)",
            WebkitBackdropFilter: "blur(48px) saturate(1.3)",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          {/* Ambient orbs */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-emerald-500/10 blur-[100px]" />
            <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-cyan-500/8 blur-[80px]" />
          </div>

          <motion.div
            className="relative w-full max-w-lg"
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0,  scale: 1    }}
            exit={{    opacity: 0, y: -20, scale: 0.97 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            style={{
              background:           "rgba(255,255,255,0.02)",
              borderTop:            `1px solid ${phase === "success" ? "rgba(52,211,153,0.45)" : phase === "error" ? "rgba(251,191,36,0.35)" : "rgba(255,255,255,0.18)"}`,
              borderLeft:           `1px solid ${phase === "success" ? "rgba(52,211,153,0.15)" : "rgba(255,255,255,0.06)"}`,
              borderRight:          `1px solid ${phase === "success" ? "rgba(52,211,153,0.15)" : "rgba(255,255,255,0.06)"}`,
              borderBottom:         `1px solid ${phase === "success" ? "rgba(52,211,153,0.08)" : "rgba(255,255,255,0.04)"}`,
              borderRadius:         "32px",
              padding:              "32px",
              boxShadow:            `0 40px 100px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.06)${phase === "success" ? ", 0 0 80px rgba(52,211,153,0.1)" : ""}`,
              backdropFilter:       "blur(48px) saturate(1.4)",
              WebkitBackdropFilter: "blur(48px) saturate(1.4)",
              transition:           "border 0.4s ease, box-shadow 0.4s ease",
            }}
          >
            {/* Scanning line — visible only during loading */}
            <AnimatePresence>
              {phase === "loading" && (
                <motion.div
                  className="absolute inset-x-0 top-0 h-px rounded-t-[32px] overflow-hidden pointer-events-none"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{ zIndex: 1 }}
                >
                  <motion.div
                    className="h-full w-1/3"
                    style={{ background: "linear-gradient(90deg, transparent, rgba(52,211,153,0.7), transparent)" }}
                    animate={{ x: ["-100%", "400%"] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Header */}
            <div className="flex items-start justify-between mb-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-400/70 mb-1">
                  Daily Calibration
                </p>
                <h1 className="text-2xl font-semibold text-white tracking-tight">
                  {phase === "success" ? "Sync Complete." : phase === "error" ? "Partial Sync." : "Morning Sync."}
                </h1>
                <p className="text-sm text-white/40 mt-1 leading-relaxed max-w-xs">
                  {phase === "loading"
                    ? "AI Supervisor is synthesizing your N=1 profile\u2026"
                    : phase === "success"
                    ? "Your protocol has been personalised. Revealing dashboard."
                    : phase === "error"
                    ? "AI unavailable. Opening dashboard with default plan."
                    : "Calibrate your subjective state before we reveal your telemetry."}
                </p>
              </div>
              <div
                className="shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-300"
                style={{
                  background: phase === "success" ? "rgba(52,211,153,0.2)" : "rgba(52,211,153,0.12)",
                  border:     phase === "success" ? "1px solid rgba(52,211,153,0.4)" : "1px solid rgba(52,211,153,0.25)",
                  boxShadow:  phase === "success" ? "0 0 20px rgba(52,211,153,0.25)" : "none",
                }}
              >
                {phase === "success"
                  ? <CheckCircle2 className="text-emerald-400" style={{ width: 18, height: 18 }} />
                  : phase === "loading"
                  ? <Loader2 className="text-emerald-400 animate-spin" style={{ width: 18, height: 18 }} />
                  : <Zap className="text-emerald-400" style={{ width: 18, height: 18 }} />}
              </div>
            </div>

            {/* ── Input 1: Perceived Recovery ── */}
            <div className="mb-6">
              <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40 mb-3">
                Perceived Recovery
                <span className="ml-2 text-white/20 normal-case tracking-normal">How rested do you feel?</span>
              </label>
              <PillToggle options={RECOVERY_OPTIONS} value={recovery} onChange={setRecovery} />
              <div className="flex justify-between mt-1.5 px-0.5">
                <span className="text-[9px] text-white/20">Exhausted</span>
                <span className="text-[9px] text-white/20">Fully Charged</span>
              </div>
            </div>

            {/* ── Input 2: Mental Bandwidth ── */}
            <div className="mb-6">
              <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40 mb-3">
                Mental Bandwidth
                <span className="ml-2 text-white/20 normal-case tracking-normal">Current cognitive load?</span>
              </label>
              <PillToggle options={BANDWIDTH_OPTIONS} value={bandwidth} onChange={setBandwidth} />
              <div className="flex justify-between mt-1.5 px-0.5">
                <span className="text-[9px] text-white/20">Overwhelmed</span>
                <span className="text-[9px] text-white/20">Clear &amp; Focused</span>
              </div>
            </div>

            {/* ── Input 3: Friction Log ── */}
            <div className="mb-8">
              <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40 mb-3">
                Friction Log
                <span className="ml-2 text-white/20 normal-case tracking-normal">Optional</span>
              </label>
              <textarea
                rows={2}
                value={friction}
                onChange={(e) => setFriction(e.target.value)}
                disabled={phase !== "idle"}
                placeholder="Any specific friction today? (e.g., sore lower back, slept poorly)"
                className="w-full resize-none text-sm text-white/70 placeholder-white/20 outline-none transition-all duration-200 disabled:opacity-40"
                style={{
                  background:   "rgba(0,0,0,0.28)",
                  border:       "1px solid rgba(255,255,255,0.09)",
                  borderRadius: "16px",
                  padding:      "12px 14px",
                  lineHeight:   "1.6",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.border    = "1px solid rgba(52,211,153,0.3)";
                  e.currentTarget.style.boxShadow = "0 0 0 3px rgba(52,211,153,0.08)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.border    = "1px solid rgba(255,255,255,0.09)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              />
            </div>

            {/* Progress row + CTA */}
            <div className="flex items-center gap-4">
              <StepDots total={3} current={filledSteps} />
              <UnlockButton phase={phase} onClick={handleUnlock} />
            </div>

            {/* Fine print */}
            <p className="text-center text-[10px] text-white/18 mt-4 leading-relaxed">
              {phase === "loading"
                ? "Fusing biometrics + subjective state \u00b7 powered by OpenAI"
                : "Your responses calibrate today's AI protocol \u00b7 Data stays on-device"}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
