import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap } from "lucide-react";

// ── Pill toggle shared component ──────────────────────────────────────────────

type PillOption = { value: number; label: string };

function PillToggle({
  options,
  value,
  onChange,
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
              background: active
                ? "rgba(52,211,153,0.18)"
                : "rgba(255,255,255,0.04)",
              border: active
                ? "1px solid rgba(52,211,153,0.4)"
                : "1px solid rgba(255,255,255,0.08)",
              color: active ? "rgba(52,211,153,1)" : "rgba(255,255,255,0.35)",
              boxShadow: active
                ? "0 0 18px rgba(52,211,153,0.18), inset 0 1px 0 rgba(52,211,153,0.15)"
                : "none",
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
  { value: 1, label: "Exhausted"  },
  { value: 2, label: "Tired"      },
  { value: 3, label: "Okay"       },
  { value: 4, label: "Good"       },
  { value: 5, label: "Charged"    },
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
            width:  i < current ? 20 : 6,
            height: 6,
            background:
              i < current
                ? "rgba(52,211,153,0.85)"
                : "rgba(255,255,255,0.12)",
            boxShadow: i < current ? "0 0 8px rgba(52,211,153,0.4)" : "none",
          }}
        />
      ))}
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

export function GatekeeperOverlay({ onComplete }: { onComplete: () => void }) {
  const [recovery,  setRecovery]  = useState(3);
  const [bandwidth, setBandwidth] = useState(3);
  const [friction,  setFriction]  = useState("");
  const [unlocking, setUnlocking] = useState(false);

  const filledSteps =
    (recovery !== 3 ? 1 : 0) +
    (bandwidth !== 3 ? 1 : 0) +
    (friction.trim().length > 0 ? 1 : 0);

  function handleUnlock() {
    setUnlocking(true);
    setTimeout(() => onComplete(), 900);
  }

  return (
    <AnimatePresence>
      {!unlocking && (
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
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.35 }}
        >
          {/* Ambient orbs behind card */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-emerald-500/10 blur-[100px]" />
            <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-cyan-500/08 blur-[80px]" />
          </div>

          <motion.div
            className="relative w-full max-w-lg"
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0,  scale: 1    }}
            exit={{    opacity: 0, y: -20, scale: 0.97 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            style={{
              background:    "rgba(255,255,255,0.045)",
              border:        "1px solid rgba(255,255,255,0.1)",
              borderRadius:  "32px",
              padding:       "32px",
              boxShadow:     "0 40px 100px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.07)",
              backdropFilter:"blur(32px)",
            }}
          >
            {/* Header row */}
            <div className="flex items-start justify-between mb-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-400/70 mb-1">
                  Daily Calibration
                </p>
                <h1 className="text-2xl font-semibold text-white tracking-tight">
                  Morning Sync.
                </h1>
                <p className="text-sm text-white/40 mt-1 leading-relaxed max-w-xs">
                  Calibrate your subjective state before we reveal your telemetry.
                </p>
              </div>
              {/* BioSync badge */}
              <div
                className="shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center"
                style={{
                  background: "rgba(52,211,153,0.12)",
                  border:     "1px solid rgba(52,211,153,0.25)",
                }}
              >
                <Zap className="h-4.5 w-4.5 text-emerald-400" style={{ width: 18, height: 18 }} />
              </div>
            </div>

            {/* ── Input 1: Perceived Recovery ── */}
            <div className="mb-6">
              <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40 mb-3">
                Perceived Recovery
                <span className="ml-2 text-white/20 normal-case tracking-normal">How rested do you feel?</span>
              </label>
              <PillToggle
                options={RECOVERY_OPTIONS}
                value={recovery}
                onChange={setRecovery}
              />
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
              <PillToggle
                options={BANDWIDTH_OPTIONS}
                value={bandwidth}
                onChange={setBandwidth}
              />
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
                placeholder="Any specific friction today? (e.g., sore lower back, slept poorly)"
                className="w-full resize-none text-sm text-white/70 placeholder-white/20 outline-none transition-colors duration-200"
                style={{
                  background:    "rgba(0,0,0,0.28)",
                  border:        "1px solid rgba(255,255,255,0.09)",
                  borderRadius:  "16px",
                  padding:       "12px 14px",
                  lineHeight:    "1.6",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.border = "1px solid rgba(52,211,153,0.3)";
                  e.currentTarget.style.boxShadow = "0 0 0 3px rgba(52,211,153,0.08)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.border = "1px solid rgba(255,255,255,0.09)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              />
            </div>

            {/* Progress row + CTA */}
            <div className="flex items-center gap-4">
              <StepDots total={3} current={filledSteps} />
              <button
                onClick={handleUnlock}
                className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl text-sm font-bold tracking-wide transition-all duration-200 active:scale-[0.97]"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(52,211,153,0.85) 0%, rgba(34,211,238,0.75) 100%)",
                  boxShadow:
                    "0 8px 32px rgba(52,211,153,0.35), 0 2px 8px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.2)",
                  color: "rgba(7,9,18,0.92)",
                  border: "1px solid rgba(255,255,255,0.15)",
                }}
              >
                <Zap className="h-4 w-4" style={{ width: 16, height: 16 }} />
                Sync State &amp; Unlock OS
              </button>
            </div>

            {/* Fine print */}
            <p className="text-center text-[10px] text-white/18 mt-4 leading-relaxed">
              Your responses calibrate today's AI protocol · Data stays on-device
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
