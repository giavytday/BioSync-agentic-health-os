import { motion, AnimatePresence } from "framer-motion";
import { Dumbbell, Salad, ChevronRight, Zap } from "lucide-react";
import type { LiveAiProtocol } from "@/components/gatekeeper-overlay";

const MACRO_TARGETS = [
  { label: "Calories", consumed: 1580, target: 2250, unit: "kcal", color: "rgba(255,255,255,0.75)" },
  { label: "Protein",  consumed: 128,  target: 185,  unit: "g",    color: "rgba(52,211,153,0.9)"  },
  { label: "Carbs",    consumed: 155,  target: 220,  unit: "g",    color: "rgba(34,211,238,0.9)"  },
  { label: "Fats",     consumed: 47,   target: 68,   unit: "g",    color: "rgba(251,191,36,0.9)"  },
];

interface TodaySynthesisProps {
  liveAiProtocol?: LiveAiProtocol | null;
  onJumpToFitness: () => void;
  onJumpToDiet:    () => void;
}

export function TodaySynthesis({ liveAiProtocol, onJumpToFitness, onJumpToDiet }: TodaySynthesisProps) {
  const hasLive = !!liveAiProtocol?.exerciseOverride;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.12 }}
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_6px_rgba(34,211,238,0.8)]" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">
          Today's Synthesis
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Fitness summary */}
        <div
          className="rounded-[28px] p-4 flex flex-col gap-3 backdrop-blur-2xl transition-all duration-500"
          style={{
            background:   "rgba(167,139,250,0.05)",
            borderTop:    `1px solid ${hasLive ? "rgba(167,139,250,0.55)" : "rgba(167,139,250,0.35)"}`,
            borderLeft:   "1px solid rgba(167,139,250,0.12)",
            borderRight:  "1px solid rgba(167,139,250,0.12)",
            borderBottom: "1px solid rgba(167,139,250,0.08)",
            boxShadow:    hasLive
              ? "0 8px 32px rgba(0,0,0,0.4), 0 0 32px rgba(167,139,250,0.14), inset 0 1px 0 rgba(255,255,255,0.04)"
              : "0 8px_32px rgba(0,0,0,0.4), 0 0 24px rgba(167,139,250,0.07), inset 0 1px 0 rgba(255,255,255,0.04)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div
                className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: "rgba(167,139,250,0.18)", border: "1px solid rgba(167,139,250,0.3)" }}
              >
                <Dumbbell className="h-3.5 w-3.5 text-purple-300" />
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-purple-300/60">
                Fitness
              </span>
            </div>
            {/* Live badge */}
            <AnimatePresence>
              {hasLive && (
                <motion.span
                  key="live"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1   }}
                  exit={{   opacity: 0, scale: 0.6  }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-widest"
                  style={{
                    background: "rgba(167,139,250,0.18)",
                    border:     "1px solid rgba(167,139,250,0.45)",
                    color:      "rgba(167,139,250,0.95)",
                    boxShadow:  "0 0 8px rgba(167,139,250,0.2)",
                  }}
                >
                  <Zap className="h-2 w-2" />
                  AI
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <div>
            <p className="text-xs font-semibold text-white/40 mb-0.5">On Deck</p>
            <AnimatePresence mode="wait">
              {hasLive && liveAiProtocol ? (
                <motion.p
                  key="live-exercise"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{   opacity: 0, y: -6 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="text-sm font-semibold leading-tight"
                  style={{ color: "rgba(167,139,250,0.9)", textShadow: "0 0 16px rgba(167,139,250,0.35)" }}
                >
                  {liveAiProtocol.exerciseOverride}
                </motion.p>
              ) : (
                <motion.div
                  key="default-exercise"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{   opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <p className="text-sm font-semibold text-white leading-tight">
                    Functional Hypertrophy
                  </p>
                  <p className="text-[10px] text-white/35 mt-0.5">5 exercises · ~45 min</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={onJumpToFitness}
            className="flex items-center justify-between w-full px-3 py-2 rounded-xl text-[10px] font-bold uppercase tracking-[0.1em] transition-all duration-200 min-h-[36px]"
            style={{
              background: "rgba(167,139,250,0.14)",
              border: "1px solid rgba(167,139,250,0.25)",
              color: "rgba(167,139,250,0.9)",
            }}
          >
            Jump to Session
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>

        {/* Diet summary */}
        <div
          className="rounded-[28px] p-4 flex flex-col gap-3 backdrop-blur-2xl"
          style={{
            background:   "rgba(52,211,153,0.04)",
            borderTop:    "1px solid rgba(52,211,153,0.32)",
            borderLeft:   "1px solid rgba(52,211,153,0.1)",
            borderRight:  "1px solid rgba(52,211,153,0.1)",
            borderBottom: "1px solid rgba(52,211,153,0.06)",
            boxShadow:    "0 8px 32px rgba(0,0,0,0.4), 0 0 24px rgba(52,211,153,0.06), inset 0 1px 0 rgba(255,255,255,0.04)",
          }}
        >
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: "rgba(52,211,153,0.14)", border: "1px solid rgba(52,211,153,0.28)" }}
            >
              <Salad className="h-3.5 w-3.5 text-emerald-400" />
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-400/60">
              Diet
            </span>
          </div>

          <div className="space-y-1.5 flex-1">
            {MACRO_TARGETS.map((m) => {
              const pct = Math.min((m.consumed / m.target) * 100, 100);
              return (
                <div key={m.label} className="flex items-center gap-2">
                  <span className="text-[9px] text-white/30 w-10 shrink-0">{m.label}</span>
                  <div className="flex-1 h-1 rounded-full bg-white/[0.07] overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
                      style={{ background: m.color, boxShadow: `0 0 4px ${m.color}60` }}
                    />
                  </div>
                  <span className="text-[9px] font-semibold tabular-nums" style={{ color: m.color, minWidth: "28px", textAlign: "right" }}>
                    {m.consumed}
                  </span>
                </div>
              );
            })}
          </div>

          <button
            onClick={onJumpToDiet}
            className="flex items-center justify-between w-full px-3 py-2 rounded-xl text-[10px] font-bold uppercase tracking-[0.1em] transition-all duration-200 min-h-[36px]"
            style={{
              background: "rgba(52,211,153,0.12)",
              border: "1px solid rgba(52,211,153,0.22)",
              color: "rgba(52,211,153,0.9)",
            }}
          >
            View Meal Plan
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
