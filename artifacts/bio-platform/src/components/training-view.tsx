import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dumbbell, Flame, Target, Timer, BarChart3, ChevronRight, ChevronDown,
  Play, CheckCircle2, Circle, Trophy, RotateCcw, Clock,
} from "lucide-react";
import type { ViewMode } from "@/pages/home";

// ── Liquid Glass material (matches site-wide token) ───────────────────────────

const glass =
  "rounded-[32px] overflow-hidden" +
  " bg-white/[0.02] backdrop-blur-2xl" +
  " border border-white/[0.05] [border-top-color:rgba(255,255,255,0.15)]" +
  " shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]";

// ── Types ─────────────────────────────────────────────────────────────────────

type Exercise = {
  name:   string;
  sets:   number;
  reps:   string;
  rpe:    number;
  muscle: string;
  rest:   string;
  cues:   string[];
};

// ── Data ──────────────────────────────────────────────────────────────────────

const EXERCISES: Exercise[] = [
  {
    name: "Romanian Deadlift",
    sets: 4, reps: "8", rpe: 7,
    muscle: "Posterior Chain",
    rest: "2 min",
    cues: [
      "Hinge at the hips with a neutral spine — no rounding.",
      "Feel a deep hamstring stretch at the bottom before driving back up.",
      "Bar stays close to the body throughout the movement.",
      "Drive hips forward at the top — do not hyperextend.",
    ],
  },
  {
    name: "Bulgarian Split Squat",
    sets: 3, reps: "10", rpe: 8,
    muscle: "Quads / Glutes",
    rest: "90 sec",
    cues: [
      "Rear foot elevated on bench — toes or top of foot.",
      "Keep torso upright — resist leaning forward.",
      "Front knee tracks over second toe, not collapsing in.",
      "Full range of motion — rear knee nearly touches floor.",
    ],
  },
  {
    name: "Cable Pull-Through",
    sets: 3, reps: "12", rpe: 6,
    muscle: "Glutes / Hips",
    rest: "60 sec",
    cues: [
      "Hinge pattern — this is not a squat.",
      "Let the cable pull your hands back between your legs.",
      "Drive hips forward explosively to stand — glutes do the work.",
      "Pause and squeeze at the top for 1 second.",
    ],
  },
  {
    name: "Nordic Hamstring Curl",
    sets: 3, reps: "6", rpe: 9,
    muscle: "Hamstrings",
    rest: "3 min",
    cues: [
      "Anchor feet under a stable surface or have a partner hold.",
      "Lower yourself as slowly as possible under control.",
      "Use a small push-off from hands when you can no longer resist.",
      "This is brutal — full range is 3–4 second negatives.",
    ],
  },
  {
    name: "Hip Thrust",
    sets: 4, reps: "10", rpe: 7,
    muscle: "Glutes",
    rest: "90 sec",
    cues: [
      "Shoulders on bench edge, bar across hip crease with pad.",
      "Drive through heels — toes can be slightly elevated.",
      "Full hip extension at top — posterior pelvic tilt, squeeze hard.",
      "Control the descent — do not let hips crash to floor.",
    ],
  },
];

// ── Semantic RPE colour map ────────────────────────────────────────────────────
// ≤6 → cyan/emerald (easy-moderate)   7-8 → amber (hard)   ≥9 → rose (max effort)

function getRpeStyle(rpe: number): {
  text: string; bg: string; border: string; glow: string;
} {
  if (rpe <= 6) return {
    text:   "rgb(52,211,153)",
    bg:     "rgba(52,211,153,0.1)",
    border: "rgba(52,211,153,0.3)",
    glow:   "rgba(52,211,153,0.35)",
  };
  if (rpe <= 8) return {
    text:   "rgb(251,191,36)",
    bg:     "rgba(251,191,36,0.1)",
    border: "rgba(251,191,36,0.28)",
    glow:   "rgba(251,191,36,0.35)",
  };
  return {
    text:   "rgb(248,113,113)",
    bg:     "rgba(248,113,113,0.12)",
    border: "rgba(248,113,113,0.32)",
    glow:   "rgba(248,113,113,0.4)",
  };
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatTime(s: number) {
  const h   = Math.floor(s / 3600);
  const m   = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

// ── RpeBadge ──────────────────────────────────────────────────────────────────

function RpeBadge({ rpe }: { rpe: number }) {
  const c = getRpeStyle(rpe);
  return (
    <span
      className="text-[10px] font-bold px-2.5 py-1.5 rounded-full shrink-0"
      style={{
        background:  c.bg,
        border:      `1px solid ${c.border}`,
        color:       c.text,
        textShadow:  `0 0 8px ${c.glow}`,
        boxShadow:   `0 0 10px ${c.bg}, inset 0 1px 0 rgba(255,255,255,0.06)`,
      }}
    >
      RPE {rpe}
    </span>
  );
}

// ── ExerciseRow — interactive with expand/collapse form cues ──────────────────

function ExerciseRow({ ex, index }: { ex: Exercise; index: number }) {
  const [open, setOpen] = useState(false);
  const rpeStyle = getRpeStyle(ex.rpe);

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: 0.04 * index }}
      style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
    >
      {/* ── Tappable row ── */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-3 py-4 text-left transition-all duration-200 active:bg-white/[0.02]"
      >
        {/* Index pill */}
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-[11px] font-bold"
          style={{
            background: open ? `${rpeStyle.bg}` : "rgba(255,255,255,0.05)",
            border:     open ? `1px solid ${rpeStyle.border}` : "1px solid rgba(255,255,255,0.08)",
            color:      open ? rpeStyle.text : "rgba(255,255,255,0.4)",
            transition: "all 0.25s ease",
          }}
        >
          {index + 1}
        </div>

        {/* Name + muscle */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white leading-tight">{ex.name}</p>
          <p className="text-[11px] text-white/70 mt-0.5">{ex.muscle}</p>
        </div>

        {/* Sets × reps + rest */}
        <div className="text-right shrink-0 mr-1.5">
          <p className="text-xs font-semibold text-white/80">{ex.sets} × {ex.reps}</p>
          <p className="text-[10px] text-white/70">{ex.rest} rest</p>
        </div>

        {/* RPE badge */}
        <RpeBadge rpe={ex.rpe} />

        {/* Chevron */}
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="shrink-0 ml-1"
        >
          <ChevronDown className="h-4 w-4 text-white/30" />
        </motion.div>
      </button>

      {/* ── Form Cues panel — slides open ── */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="cues"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{   opacity: 0, height: 0      }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div
              className="mb-3 mx-0.5 rounded-[20px] px-4 py-4 space-y-2.5"
              style={{
                background:    `linear-gradient(135deg, ${rpeStyle.bg}, rgba(255,255,255,0.015))`,
                borderTop:     `1px solid ${rpeStyle.border}`,
                borderLeft:    `1px solid rgba(255,255,255,0.05)`,
                borderRight:   `1px solid rgba(255,255,255,0.05)`,
                borderBottom:  `1px solid rgba(255,255,255,0.04)`,
                backdropFilter: "blur(16px)",
                boxShadow:     `inset 0 1px 0 rgba(255,255,255,0.04), 0 4px 16px rgba(0,0,0,0.3)`,
              }}
            >
              <p
                className="text-[9px] font-bold uppercase tracking-[0.18em] mb-3"
                style={{ color: rpeStyle.text, textShadow: `0 0 8px ${rpeStyle.glow}` }}
              >
                Form Cues
              </p>
              {ex.cues.map((cue, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span
                    className="text-[9px] font-bold w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                    style={{
                      background: `${rpeStyle.bg}`,
                      border:     `1px solid ${rpeStyle.border}`,
                      color:      rpeStyle.text,
                    }}
                  >
                    {i + 1}
                  </span>
                  <p className="text-xs text-white/75 leading-relaxed">{cue}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ── ACTIVE SESSION VIEW ───────────────────────────────────────────────────────

function ActiveSession({ onEnd }: { onEnd: () => void }) {
  const [exIdx, setExIdx] = useState(0);
  const [completedSets, setCompletedSets] = useState<boolean[][]>(
    EXERCISES.map((ex) => Array(ex.sets).fill(false))
  );
  const [timer, setTimer] = useState(0);
  const [done, setDone] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => setTimer((t) => t + 1), 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  const ex             = EXERCISES[exIdx];
  const setsForCurrent = completedSets[exIdx];
  const setsCompleted  = setsForCurrent.filter(Boolean).length;
  const allSetsComplete = setsCompleted === ex.sets;
  const rpeStyle        = getRpeStyle(ex.rpe);

  const toggleSet = (setIndex: number) => {
    setCompletedSets((prev) =>
      prev.map((arr, i) =>
        i === exIdx ? arr.map((v, j) => (j === setIndex ? !v : v)) : arr
      )
    );
  };

  const handleNext = () => {
    if (exIdx < EXERCISES.length - 1) {
      setExIdx((i) => i + 1);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setDone(true);
    }
  };

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="px-4 md:px-8 pb-32 flex flex-col items-center gap-6 pt-8"
      >
        <div
          className="w-24 h-24 rounded-3xl flex items-center justify-center"
          style={{
            background: "linear-gradient(135deg, rgba(52,211,153,0.2), rgba(34,211,238,0.15))",
            border:     "1px solid rgba(52,211,153,0.35)",
            boxShadow:  "0 0 48px rgba(52,211,153,0.25)",
          }}
        >
          <Trophy className="h-12 w-12 text-emerald-400" />
        </div>
        <div className="text-center">
          <h2 className="text-3xl font-semibold text-white mb-2">Session Complete</h2>
          <p className="text-white/60 text-sm">
            Total time: <span className="text-cyan-400 font-semibold">{formatTime(timer)}</span>
          </p>
          <p className="text-white/50 text-xs mt-1">
            {EXERCISES.reduce((a, e) => a + e.sets, 0)} sets · {EXERCISES.length} exercises
          </p>
        </div>
        <button
          onClick={onEnd}
          className="flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold min-h-[52px]"
          style={{
            background: "rgba(255,255,255,0.08)",
            border:     "1px solid rgba(255,255,255,0.15)",
            color:      "rgba(255,255,255,0.8)",
          }}
        >
          <RotateCcw className="h-4 w-4" /> Back to Overview
        </button>
      </motion.div>
    );
  }

  return (
    <div className="px-4 md:px-8 pb-36">
      {/* Progress bar */}
      <div className="flex items-center gap-3 mb-5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
          Exercise {exIdx + 1} of {EXERCISES.length}
        </span>
        <div className="flex-1 flex gap-1.5">
          {EXERCISES.map((_, i) => (
            <div
              key={i}
              className="flex-1 h-1 rounded-full transition-all duration-500"
              style={{
                background:
                  i < exIdx   ? "rgba(52,211,153,0.8)"  :
                  i === exIdx ? "rgba(34,211,238,0.7)"  :
                  "rgba(255,255,255,0.1)",
              }}
            />
          ))}
        </div>
        <span className="text-[11px] font-bold tabular-nums" style={{ color: "rgba(34,211,238,0.8)" }}>
          {formatTime(timer)}
        </span>
      </div>

      {/* Main exercise card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={exIdx}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className={`${glass} p-6 mb-4`}
        >
          {/* Exercise name & muscle */}
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70 mb-1">
                {ex.muscle}
              </p>
              <h2 className="text-2xl font-semibold text-white leading-tight">{ex.name}</h2>
            </div>
            <RpeBadge rpe={ex.rpe} />
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3 mb-5">
            {[
              { icon: <BarChart3 className="h-3.5 w-3.5" />, label: "Sets", value: `${setsCompleted} / ${ex.sets}` },
              { icon: <Target    className="h-3.5 w-3.5" />, label: "Reps", value: ex.reps                         },
              { icon: <Timer     className="h-3.5 w-3.5" />, label: "Rest", value: ex.rest                         },
            ].map((s) => (
              <div
                key={s.label}
                className="flex flex-col items-center gap-1.5 py-3 rounded-2xl"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
              >
                <span className="text-white/35">{s.icon}</span>
                <span className="text-base font-semibold text-white">{s.value}</span>
                <span className="text-[9px] text-white/60 uppercase tracking-[0.1em]">{s.label}</span>
              </div>
            ))}
          </div>

          {/* Set logging */}
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/40 mb-3">
            Log Sets
          </p>
          <div className="flex gap-2 flex-wrap mb-5">
            {setsForCurrent.map((done, i) => (
              <button
                key={i}
                onClick={() => toggleSet(i)}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold min-h-[44px] transition-all duration-200"
                style={{
                  background: done ? "rgba(52,211,153,0.12)" : "rgba(255,255,255,0.05)",
                  border:     done ? "1px solid rgba(52,211,153,0.35)" : "1px solid rgba(255,255,255,0.09)",
                  color:      done ? "rgba(52,211,153,0.95)" : "rgba(255,255,255,0.5)",
                  boxShadow:  done ? "0 0 12px rgba(52,211,153,0.18)" : "none",
                }}
              >
                {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
                Set {i + 1}
              </button>
            ))}
          </div>

          {/* Coaching cues */}
          <div
            className="rounded-2xl p-4 space-y-2.5"
            style={{
              background:  `linear-gradient(135deg, ${rpeStyle.bg}, rgba(255,255,255,0.015))`,
              borderTop:   `1px solid ${rpeStyle.border}`,
              borderLeft:  "1px solid rgba(255,255,255,0.05)",
              borderRight: "1px solid rgba(255,255,255,0.05)",
              borderBottom:"1px solid rgba(255,255,255,0.04)",
            }}
          >
            <p
              className="text-[9px] font-bold uppercase tracking-[0.18em] mb-3"
              style={{ color: rpeStyle.text, textShadow: `0 0 8px ${rpeStyle.glow}` }}
            >
              Coaching Cues
            </p>
            {ex.cues.map((cue, i) => (
              <div key={i} className="flex items-start gap-3">
                <span
                  className="text-[9px] font-bold w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                  style={{
                    background: rpeStyle.bg,
                    border:     `1px solid ${rpeStyle.border}`,
                    color:      rpeStyle.text,
                  }}
                >
                  {i + 1}
                </span>
                <p className="text-xs text-white/75 leading-relaxed">{cue}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Fixed Next button */}
      <div
        className="fixed bottom-0 left-0 right-0 px-4 pb-6 pt-4"
        style={{
          zIndex:         25,
          background:     "rgba(7,9,18,0.85)",
          backdropFilter: "blur(24px)",
          borderTop:      "1px solid rgba(255,255,255,0.07)",
        }}
      >
        <button
          onClick={handleNext}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-sm font-bold min-h-[56px] transition-all duration-300"
          style={{
            background: allSetsComplete
              ? "linear-gradient(135deg, rgba(52,211,153,0.22), rgba(34,211,238,0.15))"
              : "rgba(255,255,255,0.07)",
            border:     allSetsComplete ? "1px solid rgba(52,211,153,0.4)" : "1px solid rgba(255,255,255,0.1)",
            color:      allSetsComplete ? "rgba(52,211,153,1)" : "rgba(255,255,255,0.4)",
            boxShadow:  allSetsComplete ? "0 0 32px rgba(52,211,153,0.2)" : "none",
          }}
        >
          {exIdx < EXERCISES.length - 1 ? (
            <>{allSetsComplete ? "✓ " : ""}Next Exercise <ChevronRight className="h-4 w-4" /></>
          ) : (
            <><Trophy className="h-4 w-4" /> Finish Session</>
          )}
        </button>
      </div>
    </div>
  );
}

// ── MAIN EXPORT ───────────────────────────────────────────────────────────────

export function TrainingView({ viewMode }: { viewMode: ViewMode }) {
  const [isActive, setIsActive]     = useState(false);
  const [flowChecked, setFlowChecked] = useState<Set<string>>(new Set());

  const toggleFlow = (name: string) =>
    setFlowChecked((s) => { const n = new Set(s); n.has(name) ? n.delete(name) : n.add(name); return n; });

  // ── FLOW mode ──────────────────────────────────────────────────────────────
  if (viewMode === "FLOW") {
    const allDone = flowChecked.size === EXERCISES.length;
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="px-4 md:px-8 pb-36 space-y-4"
      >
        {/* Session header */}
        <div
          className="rounded-[28px] px-5 py-5 backdrop-blur-2xl"
          style={{
            background:    "linear-gradient(135deg, rgba(167,139,250,0.07), rgba(34,211,238,0.04))",
            borderTop:     "1px solid rgba(167,139,250,0.3)",
            borderLeft:    "1px solid rgba(167,139,250,0.12)",
            borderRight:   "1px solid rgba(167,139,250,0.12)",
            borderBottom:  "1px solid rgba(167,139,250,0.07)",
            boxShadow:     "0 8px 32px rgba(0,0,0,0.4)",
          }}
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-purple-300/70 mb-1.5">
            Today's Session
          </p>
          <h2 className="text-2xl font-light text-white tracking-tight">
            Functional Hypertrophy
          </h2>
          <p className="text-sm text-white/60 mt-1">
            {EXERCISES.length} movements · ~45 min · Week 3 of 4
          </p>
          <div className="flex items-center gap-2 mt-4">
            {EXERCISES.map((ex) => (
              <div
                key={ex.name}
                className="flex-1 h-1 rounded-full transition-all duration-400"
                style={{
                  background: flowChecked.has(ex.name) ? "rgba(52,211,153,0.85)" : "rgba(255,255,255,0.1)",
                  boxShadow:  flowChecked.has(ex.name) ? "0 0 6px rgba(52,211,153,0.5)" : "none",
                }}
              />
            ))}
          </div>
        </div>

        {/* Exercise checklist */}
        <div className={glass}>
          {EXERCISES.map((ex, i) => {
            const checked = flowChecked.has(ex.name);
            return (
              <motion.button
                key={ex.name}
                onClick={() => toggleFlow(ex.name)}
                whileTap={{ scale: 0.985 }}
                className="w-full flex items-center gap-4 px-5 text-left min-h-[68px] transition-all duration-200"
                style={{
                  borderBottom: i < EXERCISES.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none",
                  opacity: checked ? 0.5 : 1,
                }}
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-300"
                  style={{
                    background: checked ? "rgba(52,211,153,0.18)" : "transparent",
                    border:     checked ? "2px solid rgba(52,211,153,0.75)" : "2px solid rgba(255,255,255,0.2)",
                    boxShadow:  checked ? "0 0 14px rgba(52,211,153,0.35)" : "none",
                  }}
                >
                  {checked && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                </div>

                <div className="flex-1 py-4">
                  <p
                    className="text-base font-semibold text-white leading-tight transition-all duration-200"
                    style={{ textDecoration: checked ? "line-through" : "none" }}
                  >
                    {ex.name}
                  </p>
                  <p className="text-xs text-white/70 mt-0.5">{ex.muscle}</p>
                </div>

                <span className="text-[11px] font-semibold text-white/25 tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Completion message */}
        <AnimatePresence>
          {allDone && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-2xl px-5 py-4 flex items-center gap-3"
              style={{ background: "rgba(52,211,153,0.09)", border: "1px solid rgba(52,211,153,0.25)" }}
            >
              <Trophy className="h-5 w-5 text-emerald-400 shrink-0" />
              <p className="text-sm font-semibold text-emerald-400/90">
                All movements complete — great session.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Fixed Start button */}
        <div
          className="fixed bottom-0 left-0 right-0 px-4 pb-6 pt-4"
          style={{
            zIndex:         25,
            background:     "rgba(7,9,18,0.85)",
            backdropFilter: "blur(24px)",
            borderTop:      "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <button
            onClick={() => setIsActive(true)}
            className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl text-base font-bold min-h-[60px] transition-all duration-300"
            style={{
              background: "linear-gradient(135deg, rgba(34,211,238,0.15), rgba(167,139,250,0.12))",
              border:     "1px solid rgba(34,211,238,0.3)",
              color:      "rgba(34,211,238,0.9)",
              boxShadow:  "0 0 36px rgba(34,211,238,0.15)",
            }}
          >
            <Play className="h-5 w-5 fill-current" /> Begin Session
          </button>
        </div>
      </motion.div>
    );
  }

  // ── PRO: Active session ────────────────────────────────────────────────────
  if (isActive) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
        <ActiveSession onEnd={() => setIsActive(false)} />
      </motion.div>
    );
  }

  // ── PRO: Static overview ───────────────────────────────────────────────────
  const totalSets = EXERCISES.reduce((s, e) => s + e.sets, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="px-4 md:px-8 pb-36 space-y-4"
    >
      {/* Agentic persona header */}
      <div
        className="rounded-[28px] p-5 backdrop-blur-2xl"
        style={{
          background:   "linear-gradient(135deg, rgba(167,139,250,0.08), rgba(34,211,238,0.05))",
          borderTop:    "1px solid rgba(167,139,250,0.3)",
          borderLeft:   "1px solid rgba(167,139,250,0.12)",
          borderRight:  "1px solid rgba(167,139,250,0.12)",
          borderBottom: "1px solid rgba(167,139,250,0.06)",
          boxShadow:    "0 8px 32px rgba(0,0,0,0.4), 0 0 32px rgba(167,139,250,0.06)",
        }}
      >
        <div className="flex items-center gap-2 mb-3">
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center"
            style={{ background: "rgba(167,139,250,0.25)", border: "1px solid rgba(167,139,250,0.4)" }}
          >
            <span className="text-xs">🤖</span>
          </div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-purple-300/70">
            AI Coach · Session Generated
          </p>
        </div>
        <p className="text-sm text-white/65 leading-relaxed">
          Session built for{" "}
          <span className="text-white/90 font-semibold">32M · 185 lbs · Hypertrophy Goal</span>.
          Intensity adjusted for today's{" "}
          <span className="text-cyan-400 font-semibold">87.5 HRV recovery score</span> — RPE
          targets kept below ceiling to protect training adaptation.
        </p>
      </div>

      {/* Phase banner */}
      <div
        className="rounded-[28px] px-5 py-4 flex items-center justify-between backdrop-blur-2xl"
        style={{
          background:   "rgba(255,255,255,0.02)",
          borderTop:    "1px solid rgba(255,255,255,0.14)",
          borderLeft:   "1px solid rgba(255,255,255,0.05)",
          borderRight:  "1px solid rgba(255,255,255,0.05)",
          borderBottom: "1px solid rgba(255,255,255,0.04)",
          boxShadow:    "0 8px 32px rgba(0,0,0,0.4)",
        }}
      >
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/50 mb-1">
            Macrocycle Phase
          </p>
          <p className="text-lg font-semibold text-white">Functional Hypertrophy</p>
          <p className="text-xs text-white/60 mt-0.5">Week 3 of 4 · Deload next week</p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <div className="flex gap-1.5">
            {[1, 2, 3, 4].map((w) => (
              <div
                key={w}
                className="w-5 h-2 rounded-full"
                style={{ background: w <= 3 ? "rgba(167,139,250,0.7)" : "rgba(255,255,255,0.12)" }}
              />
            ))}
          </div>
          <p className="text-[10px] text-white/40">Phase Progress</p>
        </div>
      </div>

      {/* Stats row — Volume replaced with Est. Duration */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Exercises",     value: EXERCISES.length.toString(), icon: <Dumbbell className="h-4 w-4" /> },
          { label: "Total Sets",    value: totalSets.toString(),         icon: <BarChart3 className="h-4 w-4" /> },
          { label: "Est. Duration", value: "~45 Mins",                  icon: <Clock     className="h-4 w-4" /> },
        ].map((s) => (
          <div
            key={s.label}
            className="flex flex-col items-center gap-1.5 py-4 rounded-[20px] backdrop-blur-2xl"
            style={{
              background:   "rgba(255,255,255,0.02)",
              borderTop:    "1px solid rgba(255,255,255,0.13)",
              borderLeft:   "1px solid rgba(255,255,255,0.05)",
              borderRight:  "1px solid rgba(255,255,255,0.05)",
              borderBottom: "1px solid rgba(255,255,255,0.04)",
              boxShadow:    "0 4px 16px rgba(0,0,0,0.3)",
            }}
          >
            <span className="text-white/35">{s.icon}</span>
            <span className="text-xl font-semibold text-white"
              style={{ textShadow: "0 0 12px rgba(255,255,255,0.15)" }}>{s.value}</span>
            <span className="text-[9px] text-white/60 uppercase tracking-[0.1em] text-center leading-tight px-1">
              {s.label}
            </span>
          </div>
        ))}
      </div>

      {/* Exercise list */}
      <div className={glass}>
        <div
          className="px-5 py-3.5 flex items-center gap-2"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
        >
          <Dumbbell className="h-3.5 w-3.5 text-white/40" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">
            Session Prescription
          </span>
          <span className="ml-auto text-[10px] text-white/30">Tap row for form cues</span>
        </div>
        <div className="px-5">
          {EXERCISES.map((ex, i) => (
            <ExerciseRow key={ex.name} ex={ex} index={i} />
          ))}
        </div>
        <div className="px-5 py-4">
          <div
            className="rounded-[18px] px-4 py-3 flex items-center gap-3"
            style={{
              background:   "rgba(251,191,36,0.06)",
              borderTop:    "1px solid rgba(251,191,36,0.28)",
              borderLeft:   "1px solid rgba(251,191,36,0.12)",
              borderRight:  "1px solid rgba(251,191,36,0.12)",
              borderBottom: "1px solid rgba(251,191,36,0.08)",
            }}
          >
            <span>⚠️</span>
            <p className="text-xs text-amber-300/75 leading-relaxed">
              RPE targets account for your current recovery score of{" "}
              <span className="text-amber-300 font-semibold">87.5/100</span>. Stay within prescribed ranges.
            </p>
          </div>
        </div>
      </div>

      {/* Fixed Start button */}
      <div
        className="fixed bottom-0 left-0 right-0 px-4 pb-6 pt-4"
        style={{
          zIndex:         25,
          background:     "rgba(7,9,18,0.85)",
          backdropFilter: "blur(24px)",
          borderTop:      "1px solid rgba(255,255,255,0.07)",
        }}
      >
        <button
          onClick={() => setIsActive(true)}
          className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl text-base font-bold min-h-[60px] transition-all duration-300"
          style={{
            background: "linear-gradient(135deg, rgba(34,211,238,0.18), rgba(167,139,250,0.14))",
            border:     "1px solid rgba(34,211,238,0.35)",
            color:      "rgb(34,211,238)",
            boxShadow:  "0 0 40px rgba(34,211,238,0.2), inset 0 1px 0 rgba(255,255,255,0.08)",
          }}
        >
          <Play className="h-5 w-5 fill-current" /> Start Session
        </button>
      </div>
    </motion.div>
  );
}
