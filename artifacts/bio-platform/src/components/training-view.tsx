import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dumbbell, Target, Timer, BarChart3, ChevronRight, ChevronDown,
  Play, CheckCircle2, Trophy, Clock, X, Flag, Loader2, Brain,
} from "lucide-react";
import type { ViewMode } from "@/pages/home";

// ── Liquid Glass material ─────────────────────────────────────────────────────

const glass =
  "rounded-[32px] overflow-hidden" +
  " bg-white/[0.02] backdrop-blur-2xl" +
  " border border-white/[0.05] [border-top-color:rgba(255,255,255,0.15)]" +
  " shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]";

// ── Types ─────────────────────────────────────────────────────────────────────

type Exercise = {
  name:         string;
  sets:         number;
  reps:         string;
  rpe:          number;
  muscle:       string;
  targetMuscle: string;
  rest:         string;
  cues:         string[];
  thumbnailUrl: string;
};

// ── Data ──────────────────────────────────────────────────────────────────────

const EXERCISES: Exercise[] = [
  {
    name: "Romanian Deadlift",
    sets: 4, reps: "8–10", rpe: 7,
    muscle: "Posterior Chain", targetMuscle: "Hamstrings",
    rest: "2 min",
    thumbnailUrl: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=120&h=120&fit=crop&crop=center&q=80",
    cues: [
      "Hinge at the hips with a neutral spine — no rounding.",
      "Feel a deep hamstring stretch at the bottom before driving back up.",
      "Bar stays close to the body throughout the movement.",
      "Drive hips forward at the top — do not hyperextend.",
    ],
  },
  {
    name: "Bulgarian Split Squat",
    sets: 3, reps: "10–12", rpe: 8,
    muscle: "Quads / Glutes", targetMuscle: "Quads",
    rest: "90 sec",
    thumbnailUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=120&h=120&fit=crop&crop=center&q=80",
    cues: [
      "Rear foot elevated on bench — toes or top of foot.",
      "Keep torso upright — resist leaning forward.",
      "Front knee tracks over second toe, not collapsing in.",
      "Full range of motion — rear knee nearly touches floor.",
    ],
  },
  {
    name: "Cable Pull-Through",
    sets: 3, reps: "12–15", rpe: 6,
    muscle: "Glutes / Hips", targetMuscle: "Glutes",
    rest: "60 sec",
    thumbnailUrl: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=120&h=120&fit=crop&crop=center&q=80",
    cues: [
      "Hinge pattern — this is not a squat.",
      "Let the cable pull your hands back between your legs.",
      "Drive hips forward explosively to stand — glutes do the work.",
      "Pause and squeeze at the top for 1 second.",
    ],
  },
  {
    name: "Nordic Hamstring Curl",
    sets: 3, reps: "5–6", rpe: 9,
    muscle: "Hamstrings", targetMuscle: "CNS",
    rest: "3 min",
    thumbnailUrl: "https://images.unsplash.com/photo-1549060279-7e168fcee0c2?w=120&h=120&fit=crop&crop=center&q=80",
    cues: [
      "Anchor feet under a stable surface or have a partner hold.",
      "Lower yourself as slowly as possible under control.",
      "Use a small push-off from hands when you can no longer resist.",
      "This is brutal — full range is 3–4 second negatives.",
    ],
  },
  {
    name: "Hip Thrust",
    sets: 4, reps: "10–12", rpe: 7,
    muscle: "Glutes", targetMuscle: "Glutes",
    rest: "90 sec",
    thumbnailUrl: "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?w=120&h=120&fit=crop&crop=center&q=80",
    cues: [
      "Shoulders on bench edge, bar across hip crease with pad.",
      "Drive through heels — toes can be slightly elevated.",
      "Full hip extension at top — posterior pelvic tilt, squeeze hard.",
      "Control the descent — do not let hips crash to floor.",
    ],
  },
];

// ── Microcycle data ───────────────────────────────────────────────────────────

type DayStatus = "completed" | "today" | "pending" | "ai-adjusted";

type MicrocycleDay = {
  id:      string;
  dayName: string;
  date:    string;
  focus:   string;
  status:  DayStatus;
  isPast:  boolean;
};

const MICROCYCLE: MicrocycleDay[] = [
  { id: "day-1", dayName: "MON", date: "27", focus: "Lower Hypertrophy", status: "completed",   isPast: true  },
  { id: "day-2", dayName: "TUE", date: "28", focus: "Zone 2 Cardio",     status: "completed",   isPast: true  },
  { id: "day-3", dayName: "WED", date: "29", focus: "Upper Push",         status: "ai-adjusted", isPast: true  },
  { id: "day-4", dayName: "THU", date: "30", focus: "CNS Recovery",       status: "completed",   isPast: true  },
  { id: "day-5", dayName: "FRI", date: "01", focus: "Full Body Power",    status: "today",       isPast: false },
  { id: "day-6", dayName: "SAT", date: "02", focus: "Zone 2 / Tempo",     status: "pending",     isPast: false },
  { id: "day-7", dayName: "SUN", date: "03", focus: "Rest",               status: "pending",     isPast: false },
];

const TODAY_ID = "day-5";

// ── Semantic RPE colour system ────────────────────────────────────────────────

function getRpeStyle(rpe: number): {
  text: string; bg: string; border: string; glow: string; orb: string;
} {
  if (rpe <= 6) return {
    text:   "rgb(52,211,153)",
    bg:     "rgba(52,211,153,0.1)",
    border: "rgba(52,211,153,0.3)",
    glow:   "rgba(52,211,153,0.35)",
    orb:    "rgba(52,211,153,0.07)",
  };
  if (rpe <= 8) return {
    text:   "rgb(251,191,36)",
    bg:     "rgba(251,191,36,0.1)",
    border: "rgba(251,191,36,0.28)",
    glow:   "rgba(251,191,36,0.35)",
    orb:    "rgba(251,191,36,0.06)",
  };
  return {
    text:   "rgb(248,113,113)",
    bg:     "rgba(248,113,113,0.12)",
    border: "rgba(248,113,113,0.32)",
    glow:   "rgba(248,113,113,0.4)",
    orb:    "rgba(248,113,113,0.08)",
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

function RpeBadge({ rpe, large = false }: { rpe: number; large?: boolean }) {
  const c = getRpeStyle(rpe);
  return (
    <span
      className={`font-bold rounded-full shrink-0 ${large ? "text-sm px-4 py-2" : "text-[10px] px-2.5 py-1.5"}`}
      style={{
        background:  c.bg,
        border:      `1px solid ${c.border}`,
        color:       c.text,
        textShadow:  `0 0 10px ${c.glow}`,
        boxShadow:   `0 0 14px ${c.orb}, inset 0 1px 0 rgba(255,255,255,0.06)`,
      }}
    >
      RPE {rpe}
    </span>
  );
}

// ── MicrocycleRibbon ─────────────────────────────────────────────────────────

function MicrocycleRibbon({
  selectedId,
  onSelect,
}: {
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide px-4 md:px-8">
      {MICROCYCLE.map((day) => {
        const selected = day.id === selectedId;

        return (
          <motion.button
            key={day.id}
            onClick={() => onSelect(day.id)}
            whileTap={{ scale: 0.96 }}
            className="flex-none min-w-[88px] p-3 rounded-[20px] flex flex-col gap-1.5 text-left transition-all duration-250 border"
            animate={selected ? {
              background:   "rgba(255,255,255,0.13)",
              borderColor:  "rgba(255,255,255,0.28)",
              opacity: 1,
            } : {
              background:   "rgba(255,255,255,0.04)",
              borderColor:  "rgba(255,255,255,0.08)",
              opacity: day.isPast ? 0.65 : 0.7,
            }}
            style={{
              backdropFilter:       "blur(20px) saturate(1.3)",
              WebkitBackdropFilter: "blur(20px) saturate(1.3)",
              boxShadow: selected
                ? "0 0 18px rgba(255,255,255,0.08), 0 4px 24px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.12)"
                : "0 2px 8px rgba(0,0,0,0.25)",
            }}
            whileHover={{ opacity: 1 }}
          >
            {/* Top row: day + date */}
            <div className="flex items-baseline justify-between gap-1">
              <span className="text-[10px] font-semibold tracking-[0.12em] text-white/45">{day.dayName}</span>
              <span
                className="text-base font-bold leading-none"
                style={{
                  color:      selected ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.75)",
                  textShadow: selected ? "0 0 12px rgba(255,255,255,0.25)" : "none",
                }}
              >
                {day.date}
              </span>
            </div>

            {/* Focus label */}
            <p className="text-[11px] font-medium text-white/75 leading-tight truncate w-full">
              {day.focus}
            </p>

            {/* Status indicator */}
            <div className="flex items-center gap-1.5 mt-0.5 h-4">
              {day.status === "completed" && (
                <span
                  className="text-[13px] font-bold"
                  style={{ color: "rgb(52,211,153)", textShadow: "0 0 10px rgba(52,211,153,0.7)" }}
                >✓</span>
              )}
              {day.status === "ai-adjusted" && (
                <span
                  className="text-[13px]"
                  style={{ filter: "drop-shadow(0 0 5px rgba(34,211,238,0.8))" }}
                >✨</span>
              )}
              {day.status === "today" && (
                <motion.div
                  className="w-2 h-2 rounded-full"
                  style={{ background: "rgb(34,211,238)", boxShadow: "0 0 8px rgba(34,211,238,0.8)" }}
                  animate={{ scale: [1, 1.35, 1], opacity: [1, 0.6, 1] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                />
              )}
              {day.status === "pending" && (
                <div className="w-2 h-2 rounded-full" style={{ background: "rgba(255,255,255,0.18)" }} />
              )}
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}

// ── ExerciseRow — 3-column premium layout with thumbnail ─────────────────────

function ExerciseRow({ ex, index }: { ex: Exercise; index: number }) {
  const [open, setOpen] = useState(false);
  const rpeStyle = getRpeStyle(ex.rpe);

  // Colour the muscle micro-badge by group
  const muscleColor =
    ex.targetMuscle === "CNS"      ? { text: "rgba(248,113,113,0.9)",  glow: "rgba(248,113,113,0.5)"  } :
    ex.targetMuscle === "Quads"    ? { text: "rgba(167,139,250,0.9)",  glow: "rgba(167,139,250,0.5)"  } :
    ex.targetMuscle === "Glutes"   ? { text: "rgba(251,191,36,0.9)",   glow: "rgba(251,191,36,0.4)"   } :
                                     { text: "rgba(52,211,153,0.9)",   glow: "rgba(52,211,153,0.5)"   };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay: 0.05 * index, ease: [0.16, 1, 0.3, 1] }}
      className="mb-2.5 last:mb-0"
    >
      {/* ── Row touch-target ── */}
      <motion.button
        onClick={() => setOpen((v) => !v)}
        whileTap={{ scale: 0.985 }}
        className="w-full flex items-center gap-3 p-3 rounded-[20px] text-left transition-colors duration-200 border"
        animate={open ? {
          background:  `linear-gradient(135deg, ${rpeStyle.bg}, rgba(255,255,255,0.015))`,
          borderColor: rpeStyle.border,
        } : {
          background:  "rgba(255,255,255,0.02)",
          borderColor: "rgba(255,255,255,0.05)",
        }}
        style={{
          backdropFilter:       "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          boxShadow: open
            ? `0 4px 20px rgba(0,0,0,0.35), 0 0 20px ${rpeStyle.orb}`
            : "0 2px 8px rgba(0,0,0,0.2)",
        }}
        onMouseEnter={(e) => {
          if (!open) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
        }}
        onMouseLeave={(e) => {
          if (!open) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.02)";
        }}
      >
        {/* ── Column 1: Thumbnail ── */}
        <div
          className="w-14 h-14 flex-shrink-0 rounded-xl overflow-hidden relative"
          style={{ border: "1px solid rgba(255,255,255,0.1)" }}
        >
          <img
            src={ex.thumbnailUrl}
            alt={ex.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
          {/* Dark gradient overlay to blend into glass UI */}
          <div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(135deg, rgba(4,6,14,0.35) 0%, rgba(4,6,14,0.1) 50%, rgba(4,6,14,0.5) 100%)",
            }}
          />
          {/* RPE tint wash — subtle colour cast from intensity */}
          <div
            className="absolute inset-0"
            style={{ background: `${rpeStyle.orb}`, mixBlendMode: "overlay" }}
          />
        </div>

        {/* ── Column 2: Data core ── */}
        <div className="flex-1 min-w-0 flex flex-col justify-center pl-1">
          {/* Muscle micro-badge */}
          <span
            className="text-[9px] font-bold uppercase tracking-[0.18em] mb-1 leading-none"
            style={{ color: muscleColor.text, textShadow: `0 0 8px ${muscleColor.glow}` }}
          >
            {ex.targetMuscle}
          </span>
          {/* Exercise name */}
          <p className="text-[15px] font-bold text-white/90 leading-tight truncate">
            {ex.name}
          </p>
          {/* Prescription metrics */}
          <p className="text-[12px] text-white/55 font-medium mt-1 leading-none">
            {ex.sets} sets · {ex.reps} reps · {ex.rest} rest
          </p>
        </div>

        {/* ── Column 3: Intensity + chevron ── */}
        <div className="flex flex-col items-end justify-center gap-2 shrink-0 pl-1">
          <RpeBadge rpe={ex.rpe} />
          <motion.div
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <ChevronDown className="h-4 w-4 text-white/25" />
          </motion.div>
        </div>
      </motion.button>

      {/* ── Expandable Form Cues ── */}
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
              className="mt-1.5 mx-0.5 rounded-[20px] px-4 py-4 space-y-2.5"
              style={{
                background:     `linear-gradient(135deg, ${rpeStyle.bg}, rgba(255,255,255,0.01))`,
                borderTop:      `1px solid ${rpeStyle.border}`,
                borderLeft:     "1px solid rgba(255,255,255,0.05)",
                borderRight:    "1px solid rgba(255,255,255,0.05)",
                borderBottom:   "1px solid rgba(255,255,255,0.04)",
                backdropFilter: "blur(16px)",
                boxShadow:      "inset 0 1px 0 rgba(255,255,255,0.04), 0 4px 16px rgba(0,0,0,0.3)",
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
                    style={{ background: rpeStyle.bg, border: `1px solid ${rpeStyle.border}`, color: rpeStyle.text }}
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

// ── POST-WORKOUT DEBRIEF MODAL ────────────────────────────────────────────────

type CnsState = "under" | "perfect" | "over";

function getRpeHelperText(rpe: number): { label: string; color: string } {
  if (rpe <= 4) return { label: "Light Recovery — minimal systemic load.",        color: "rgba(52,211,153,0.8)"  };
  if (rpe <= 7) return { label: "Moderate / Target Zone — productive stimulus.",  color: "rgba(34,211,238,0.8)"  };
  return            { label: "Maximal / CNS Taxing — prioritise recovery today.", color: "rgba(248,113,113,0.85)" };
}

function DebriefModal({
  sessionTime,
  onSubmit,
}: {
  sessionTime: number;
  onSubmit: () => void;
}) {
  const [actualRpe, setActualRpe]     = useState(7);
  const [cnsState,  setCnsState]      = useState<CnsState>("perfect");
  const [friction,  setFriction]      = useState("");
  const [submitting, setSubmitting]   = useState(false);

  const helper    = getRpeHelperText(actualRpe);
  const rpeStyle  = getRpeStyle(actualRpe);

  const CNS_OPTIONS: { id: CnsState; label: string }[] = [
    { id: "under",   label: "Under-Stimulated" },
    { id: "perfect", label: "Perfectly Stimulated" },
    { id: "over",    label: "Over-Taxed" },
  ];

  const handleSubmit = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      onSubmit();
    }, 1100);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{   opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[100] flex items-end md:items-center justify-center"
      style={{ backdropFilter: "blur(32px) saturate(1.3)", WebkitBackdropFilter: "blur(32px) saturate(1.3)", background: "rgba(4,6,14,0.82)" }}
    >
      {/* Ambient orb behind card */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-[120px]"
          style={{ background: "radial-gradient(circle, rgba(52,211,153,0.09) 0%, transparent 70%)" }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0,  scale: 1    }}
        exit={{   opacity: 0, y: 24,  scale: 0.97 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-lg mx-4 mb-4 md:mb-0 overflow-y-auto max-h-[92dvh]"
        style={{
          background:           "rgba(255,255,255,0.02)",
          borderTop:            "1px solid rgba(255,255,255,0.18)",
          borderLeft:           "1px solid rgba(255,255,255,0.06)",
          borderRight:          "1px solid rgba(255,255,255,0.06)",
          borderBottom:         "1px solid rgba(255,255,255,0.04)",
          borderRadius:         "32px",
          padding:              "32px",
          backdropFilter:       "blur(48px) saturate(1.4)",
          WebkitBackdropFilter: "blur(48px) saturate(1.4)",
          boxShadow:            "0 40px 100px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,255,255,0.06)",
        }}
      >
        {/* ── Header ── */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: "rgba(52,211,153,0.12)", border: "1px solid rgba(52,211,153,0.3)", boxShadow: "0 0 20px rgba(52,211,153,0.15)" }}>
              <Trophy className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white leading-tight"
                style={{ textShadow: "0 0 20px rgba(255,255,255,0.1)" }}>
                Session Complete.
              </h2>
              <p className="text-[11px] text-cyan-400/80 font-semibold mt-0.5">
                {formatTime(sessionTime)} total · {EXERCISES.reduce((a, e) => a + e.sets, 0)} sets
              </p>
            </div>
          </div>
          <p className="text-sm text-white/55 leading-relaxed">
            Calibrate the AI by logging your actual exertion. This trains your{" "}
            <span className="text-white/80 font-semibold">N=1 actuarial model</span>.
          </p>
        </div>

        {/* ── Divider ── */}
        <div className="mb-6" style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }} />

        {/* ── Input 1: Actual RPE Slider ── */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/60">
              Avg Perceived Exertion
            </p>
            <span
              className="text-lg font-bold tabular-nums px-2.5 py-0.5 rounded-lg"
              style={{
                color:      rpeStyle.text,
                background: rpeStyle.bg,
                border:     `1px solid ${rpeStyle.border}`,
                textShadow: `0 0 10px ${rpeStyle.glow}`,
              }}
            >
              RPE {actualRpe}
            </span>
          </div>

          {/* Gradient track slider */}
          <div className="relative mb-3">
            <input
              type="range"
              min={1} max={10} step={1}
              value={actualRpe}
              onChange={(e) => setActualRpe(Number(e.target.value))}
              className="w-full h-2 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right,
                  rgba(52,211,153,0.9) 0%,
                  rgba(34,211,238,0.9) 30%,
                  rgba(251,191,36,0.9) 60%,
                  rgba(248,113,113,0.9) 100%)`,
                WebkitAppearance: "none",
                outline: "none",
              }}
            />
            {/* Tick marks */}
            <div className="flex justify-between px-0.5 mt-1.5">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <span key={n} className="text-[9px] text-white/25 tabular-nums">{n}</span>
              ))}
            </div>
          </div>

          {/* Dynamic helper */}
          <motion.p
            key={helper.label}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="text-xs font-medium"
            style={{ color: helper.color }}
          >
            {helper.label}
          </motion.p>
        </div>

        {/* ── Input 2: CNS State ── */}
        <div className="mb-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/60 mb-3 flex items-center gap-1.5">
            <Brain className="h-3.5 w-3.5" /> CNS Response
          </p>
          <div className="flex gap-2">
            {CNS_OPTIONS.map(({ id, label }) => {
              const active = cnsState === id;
              const activeColor =
                id === "under"   ? { text: "rgba(34,211,238,0.9)",  bg: "rgba(34,211,238,0.1)",  border: "rgba(34,211,238,0.35)"  } :
                id === "perfect" ? { text: "rgba(52,211,153,0.9)",  bg: "rgba(52,211,153,0.12)", border: "rgba(52,211,153,0.4)"   } :
                                   { text: "rgba(248,113,113,0.9)", bg: "rgba(248,113,113,0.12)",border: "rgba(248,113,113,0.4)"  };
              return (
                <motion.button
                  key={id}
                  onClick={() => setCnsState(id)}
                  whileTap={{ scale: 0.96 }}
                  className="flex-1 py-2.5 px-2 rounded-2xl text-[11px] font-semibold text-center transition-all duration-200 leading-tight"
                  animate={active ? {
                    background: activeColor.bg,
                    borderColor: activeColor.border,
                    color: activeColor.text,
                  } : {
                    background: "rgba(255,255,255,0.04)",
                    borderColor: "rgba(255,255,255,0.08)",
                    color: "rgba(255,255,255,0.4)",
                  }}
                  style={{ border: "1px solid" }}
                  transition={{ duration: 0.18 }}
                >
                  {label}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* ── Input 3: Joint / Tissue Friction ── */}
        <div className="mb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/60 mb-3">
            Joint & Tissue Friction
          </p>
          <textarea
            value={friction}
            onChange={(e) => setFriction(e.target.value)}
            rows={3}
            placeholder="Any joint pain, tweaks, or excessive soreness to note?"
            className="w-full resize-none rounded-[20px] text-sm text-white/75 placeholder:text-white/25 leading-relaxed outline-none transition-all duration-200"
            style={{
              background:     "rgba(0,0,0,0.25)",
              border:         "1px solid rgba(255,255,255,0.08)",
              padding:        "14px 16px",
              backdropFilter: "blur(8px)",
            }}
            onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.18)"; }}
            onBlur={(e)  => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; }}
          />
        </div>

        {/* ── Submit ── */}
        <motion.button
          onClick={handleSubmit}
          disabled={submitting}
          whileTap={{ scale: 0.98 }}
          className="w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl text-sm font-bold min-h-[56px] transition-all duration-300"
          style={{
            background: submitting
              ? "rgba(52,211,153,0.08)"
              : "linear-gradient(135deg, rgba(52,211,153,0.22), rgba(34,211,238,0.15))",
            border:     "1px solid rgba(52,211,153,0.4)",
            color:      submitting ? "rgba(52,211,153,0.6)" : "rgb(52,211,153)",
            boxShadow:  submitting ? "none" : "0 0 40px rgba(52,211,153,0.22), inset 0 1px 0 rgba(255,255,255,0.08)",
            textShadow: "0 0 12px rgba(52,211,153,0.5)",
          }}
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Recalibrating baseline…
            </>
          ) : (
            <>
              <Brain className="h-4 w-4" />
              Log Session &amp; Update Genie
            </>
          )}
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

// ── ACTIVE SESSION (Focus Mode) ───────────────────────────────────────────────

function ActiveSession({ onEnd }: { onEnd: () => void }) {
  const [exIdx, setExIdx]               = useState(0);
  const [completedSets, setCompletedSets] = useState<boolean[]>(
    Array(EXERCISES[0].sets).fill(false)
  );
  const [timer, setTimer]     = useState(0);
  const [isDebriefOpen, setIsDebriefOpen] = useState(false);
  const intervalRef            = useRef<ReturnType<typeof setInterval> | null>(null);
  const finalTimerRef          = useRef(0);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setTimer((t) => { finalTimerRef.current = t + 1; return t + 1; });
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  const ex         = EXERCISES[exIdx];
  const rpeStyle   = getRpeStyle(ex.rpe);
  const isLast     = exIdx === EXERCISES.length - 1;
  const allDone    = completedSets.every(Boolean);
  const doneSets   = completedSets.filter(Boolean).length;

  const toggleSet = (i: number) =>
    setCompletedSets((prev) => prev.map((v, j) => (j === i ? !v : v)));

  const handleNext = () => {
    if (!isLast) {
      setExIdx((i) => i + 1);
      setCompletedSets(Array(EXERCISES[exIdx + 1].sets).fill(false));
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setIsDebriefOpen(true);
    }
  };

  const handleDebriefSubmit = () => {
    setIsDebriefOpen(false);
    onEnd();
  };

  // ── Focus Mode UI ──────────────────────────────────────────────────────────
  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.03 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-screen flex flex-col pb-40"
      style={{
        background: `radial-gradient(ellipse at 50% 0%, ${rpeStyle.orb} 0%, transparent 65%)`,
        transition: "background 0.6s ease",
      }}
    >
      {/* ── Top bar: Live indicator + progress + timer ── */}
      <div className="px-4 pt-4 pb-3">
        {/* Live indicator row */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500 z-10" style={{ boxShadow: "0 0 6px rgba(239,68,68,0.8)" }} />
              <motion.div
                className="absolute w-2.5 h-2.5 rounded-full bg-red-500/40"
                animate={{ scale: [1, 2.2, 1], opacity: [0.6, 0, 0.6] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
              />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/70">
              Session in Progress
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-bold tabular-nums text-cyan-400"
              style={{ textShadow: "0 0 10px rgba(34,211,238,0.5)" }}>
              {formatTime(timer)}
            </span>
            <button
              onClick={() => { if (intervalRef.current) clearInterval(intervalRef.current); onEnd(); }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-all duration-200"
              style={{
                background: "rgba(255,255,255,0.06)",
                border:     "1px solid rgba(255,255,255,0.1)",
                color:      "rgba(255,255,255,0.5)",
              }}
            >
              <X className="h-3.5 w-3.5" /> End Early
            </button>
          </div>
        </div>

        {/* Exercise progress bar */}
        <div className="flex items-center gap-1.5">
          {EXERCISES.map((_, i) => (
            <motion.div
              key={i}
              className="flex-1 h-1 rounded-full"
              animate={{
                background: i < exIdx
                  ? "rgba(52,211,153,0.8)"
                  : i === exIdx
                  ? rpeStyle.text
                  : "rgba(255,255,255,0.1)",
                boxShadow: i === exIdx ? `0 0 8px ${rpeStyle.glow}` : "none",
              }}
              transition={{ duration: 0.4 }}
            />
          ))}
        </div>
        <p className="text-[10px] text-white/40 mt-1.5 text-right tracking-[0.08em]">
          Exercise {exIdx + 1} of {EXERCISES.length}
        </p>
      </div>

      {/* ── Main exercise card ── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={exIdx}
          initial={{ opacity: 0, x: 60, scale: 0.97 }}
          animate={{ opacity: 1, x: 0,  scale: 1    }}
          exit={{   opacity: 0, x: -60, scale: 0.97 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="mx-4 flex flex-col gap-4"
        >
          {/* Exercise identity */}
          <div
            className="rounded-[28px] p-6 backdrop-blur-2xl"
            style={{
              background:   "rgba(255,255,255,0.02)",
              borderTop:    `1px solid ${rpeStyle.border}`,
              borderLeft:   "1px solid rgba(255,255,255,0.05)",
              borderRight:  "1px solid rgba(255,255,255,0.05)",
              borderBottom: "1px solid rgba(255,255,255,0.04)",
              boxShadow:    `0 8px 32px rgba(0,0,0,0.5), 0 0 40px ${rpeStyle.orb}`,
            }}
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/70">
                {ex.muscle}
              </p>
              <RpeBadge rpe={ex.rpe} large />
            </div>

            <h2
              className="text-4xl font-bold text-white leading-tight mb-4"
              style={{ textShadow: "0 0 32px rgba(255,255,255,0.12)" }}
            >
              {ex.name}
            </h2>

            {/* Compact meta row */}
            <div className="flex items-center gap-3">
              {[
                { icon: <BarChart3 className="h-3.5 w-3.5" />, val: `${doneSets}/${ex.sets}`, label: "Sets" },
                { icon: <Target    className="h-3.5 w-3.5" />, val: ex.reps,                  label: "Reps" },
                { icon: <Timer     className="h-3.5 w-3.5" />, val: ex.rest,                  label: "Rest" },
              ].map((m) => (
                <div key={m.label}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.07)" }}
                >
                  <span className="text-white/40">{m.icon}</span>
                  <span className="text-white/85">{m.val}</span>
                  <span className="text-white/40">{m.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Sets Checklist — iOS Reminders style ── */}
          <div
            className="rounded-[28px] overflow-hidden backdrop-blur-2xl"
            style={{
              background:   "rgba(255,255,255,0.02)",
              borderTop:    "1px solid rgba(255,255,255,0.13)",
              borderLeft:   "1px solid rgba(255,255,255,0.05)",
              borderRight:  "1px solid rgba(255,255,255,0.05)",
              borderBottom: "1px solid rgba(255,255,255,0.04)",
              boxShadow:    "0 8px 32px rgba(0,0,0,0.4)",
            }}
          >
            <div className="px-5 py-3.5 flex items-center gap-2"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/50">Log Sets</span>
              <span className="ml-auto text-[10px] text-white/30">{doneSets} of {ex.sets} done</span>
            </div>

            {completedSets.map((done, i) => (
              <motion.button
                key={i}
                onClick={() => toggleSet(i)}
                whileTap={{ scale: 0.98 }}
                className="w-full flex items-center gap-4 px-5 min-h-[58px] text-left transition-colors duration-150 active:bg-white/[0.02]"
                style={{
                  borderBottom: i < completedSets.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none",
                }}
              >
                {/* iOS-style circle toggle */}
                <motion.div
                  animate={done ? {
                    background: "rgba(52,211,153,0.18)",
                    borderColor: "rgba(52,211,153,0.8)",
                    boxShadow: "0 0 14px rgba(52,211,153,0.4)",
                  } : {
                    background: "transparent",
                    borderColor: "rgba(255,255,255,0.25)",
                    boxShadow: "none",
                  }}
                  transition={{ duration: 0.2 }}
                  className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                  style={{ border: "2px solid" }}
                >
                  <AnimatePresence>
                    {done && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{   scale: 0, opacity: 0 }}
                        transition={{ duration: 0.15, type: "spring", stiffness: 300 }}
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                {/* Set label */}
                <div className="flex-1">
                  <motion.p
                    animate={{
                      opacity: done ? 0.35 : 1,
                      textDecoration: done ? "line-through" : "none",
                    }}
                    className="text-base font-semibold text-white"
                  >
                    Set {i + 1}
                  </motion.p>
                  <motion.p
                    animate={{ opacity: done ? 0.25 : 0.6 }}
                    className="text-xs text-white/60 mt-0.5"
                  >
                    {ex.reps} reps · {ex.rest} rest
                  </motion.p>
                </div>

                {/* Completion indicator */}
                <AnimatePresence>
                  {done && (
                    <motion.span
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{   opacity: 0, x: 8 }}
                      className="text-[10px] font-bold text-emerald-400 tracking-wider"
                      style={{ textShadow: "0 0 8px rgba(52,211,153,0.5)" }}
                    >
                      DONE
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            ))}
          </div>

          {/* ── Form Cues — glassmorphic coaching panel ── */}
          <div
            className="rounded-[28px] p-5 backdrop-blur-2xl"
            style={{
              background:   `linear-gradient(135deg, ${rpeStyle.bg}, rgba(255,255,255,0.01))`,
              borderTop:    `1px solid ${rpeStyle.border}`,
              borderLeft:   "1px solid rgba(255,255,255,0.05)",
              borderRight:  "1px solid rgba(255,255,255,0.05)",
              borderBottom: "1px solid rgba(255,255,255,0.04)",
              boxShadow:    `0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04)`,
            }}
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] mb-4"
              style={{ color: rpeStyle.text, textShadow: `0 0 10px ${rpeStyle.glow}` }}>
              Form Cues
            </p>
            <div className="space-y-3">
              {ex.cues.map((cue, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span
                    className="text-[9px] font-bold w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                    style={{ background: rpeStyle.bg, border: `1px solid ${rpeStyle.border}`, color: rpeStyle.text }}
                  >
                    {i + 1}
                  </span>
                  <p className="text-sm text-white/75 leading-relaxed">{cue}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* ── Fixed navigation footer ── */}
      <div
        className="fixed bottom-0 left-0 right-0 px-4 pb-6 pt-4"
        style={{
          zIndex:         25,
          background:     "rgba(7,9,18,0.9)",
          backdropFilter: "blur(32px)",
          borderTop:      "1px solid rgba(255,255,255,0.07)",
        }}
      >
        <motion.button
          onClick={handleNext}
          whileTap={{ scale: 0.98 }}
          className="w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl text-base font-bold min-h-[60px] transition-all duration-400"
          animate={allDone ? {
            background: isLast
              ? "linear-gradient(135deg, rgba(52,211,153,0.25), rgba(34,211,238,0.18))"
              : `linear-gradient(135deg, ${rpeStyle.bg}, rgba(255,255,255,0.05))`,
            borderColor: isLast ? "rgba(52,211,153,0.5)" : rpeStyle.border,
            color:       isLast ? "rgb(52,211,153)" : rpeStyle.text,
            boxShadow:   isLast ? "0 0 40px rgba(52,211,153,0.25)" : `0 0 32px ${rpeStyle.orb}`,
          } : {
            background:  "rgba(255,255,255,0.06)",
            borderColor: "rgba(255,255,255,0.1)",
            color:       "rgba(255,255,255,0.35)",
            boxShadow:   "none",
          }}
          style={{ border: "1px solid" }}
          transition={{ duration: 0.35 }}
        >
          {isLast ? (
            <><Flag className="h-5 w-5" /> Finish Workout</>
          ) : (
            <>Next Exercise <ChevronRight className="h-5 w-5" /></>
          )}
        </motion.button>
      </div>

      {/* ── Post-Workout Debrief — portal overlay rendered inside root div ── */}
      <AnimatePresence>
        {isDebriefOpen && (
          <DebriefModal
            sessionTime={finalTimerRef.current}
            onSubmit={handleDebriefSubmit}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ── MAIN EXPORT ───────────────────────────────────────────────────────────────

export function TrainingView({ viewMode }: { viewMode: ViewMode }) {
  const [isActive, setIsActive]         = useState(false);
  const [flowChecked, setFlowChecked]   = useState<Set<string>>(new Set());
  const [selectedDayId, setSelectedDayId] = useState(TODAY_ID);

  const selectedDay = MICROCYCLE.find((d) => d.id === selectedDayId)!;
  const isTodaySelected   = selectedDay.status === "today";
  const isFutureSelected  = !selectedDay.isPast && selectedDay.status !== "today";
  const isPastSelected    = selectedDay.isPast;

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
        className="pb-36 space-y-4"
      >
        {/* Microcycle Ribbon */}
        <MicrocycleRibbon selectedId={selectedDayId} onSelect={setSelectedDayId} />

        <div className="px-4 md:px-8 space-y-4">
        <div
          className="rounded-[28px] px-5 py-5 backdrop-blur-2xl"
          style={{
            background:   "linear-gradient(135deg, rgba(167,139,250,0.07), rgba(34,211,238,0.04))",
            borderTop:    "1px solid rgba(167,139,250,0.3)",
            borderLeft:   "1px solid rgba(167,139,250,0.12)",
            borderRight:  "1px solid rgba(167,139,250,0.12)",
            borderBottom: "1px solid rgba(167,139,250,0.07)",
            boxShadow:    "0 8px 32px rgba(0,0,0,0.4)",
          }}
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-purple-300/70 mb-1.5">
            Today's Session
          </p>
          <h2 className="text-2xl font-light text-white tracking-tight">Functional Hypertrophy</h2>
          <p className="text-sm text-white/60 mt-1">{EXERCISES.length} movements · ~45 min · Week 3 of 4</p>
          <div className="flex items-center gap-2 mt-4">
            {EXERCISES.map((ex) => (
              <div key={ex.name} className="flex-1 h-1 rounded-full transition-all duration-400"
                style={{
                  background: flowChecked.has(ex.name) ? "rgba(52,211,153,0.85)" : "rgba(255,255,255,0.1)",
                  boxShadow:  flowChecked.has(ex.name) ? "0 0 6px rgba(52,211,153,0.5)" : "none",
                }}
              />
            ))}
          </div>
        </div>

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
                <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-300"
                  style={{
                    background: checked ? "rgba(52,211,153,0.18)" : "transparent",
                    border:     checked ? "2px solid rgba(52,211,153,0.75)" : "2px solid rgba(255,255,255,0.2)",
                    boxShadow:  checked ? "0 0 14px rgba(52,211,153,0.35)" : "none",
                  }}
                >
                  {checked && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                </div>
                <div className="flex-1 py-4">
                  <p className="text-base font-semibold text-white leading-tight transition-all duration-200"
                    style={{ textDecoration: checked ? "line-through" : "none" }}>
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
              <p className="text-sm font-semibold text-emerald-400/90">All movements complete — great session.</p>
            </motion.div>
          )}
        </AnimatePresence>

        {!isPastSelected && (
          <div className="fixed bottom-0 left-0 right-0 px-4 pb-6 pt-4"
            style={{ zIndex: 25, background: "rgba(7,9,18,0.85)", backdropFilter: "blur(24px)", borderTop: "1px solid rgba(255,255,255,0.07)" }}>
            <button
              onClick={() => setIsActive(true)}
              disabled={isFutureSelected}
              className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl text-base font-bold min-h-[60px] transition-all duration-300"
              style={{
                background: isFutureSelected
                  ? "rgba(255,255,255,0.04)"
                  : "linear-gradient(135deg, rgba(34,211,238,0.15), rgba(167,139,250,0.12))",
                border:     isFutureSelected ? "1px solid rgba(255,255,255,0.1)" : "1px solid rgba(34,211,238,0.3)",
                color:      isFutureSelected ? "rgba(255,255,255,0.25)" : "rgba(34,211,238,0.9)",
                boxShadow:  isFutureSelected ? "none" : "0 0 36px rgba(34,211,238,0.15)",
                cursor:     isFutureSelected ? "not-allowed" : "pointer",
              }}
            >
              <Play className="h-5 w-5 fill-current" />
              {isFutureSelected ? "Scheduled — Not Yet Available" : "Begin Session"}
            </button>
          </div>
        )}
        </div>
      </motion.div>
    );
  }

  // ── PRO: Active session (Focus Mode takeover) ──────────────────────────────
  if (isActive) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="focus"
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{   opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          <ActiveSession onEnd={() => setIsActive(false)} />
        </motion.div>
      </AnimatePresence>
    );
  }

  // ── PRO: Static overview ───────────────────────────────────────────────────
  const totalSets = EXERCISES.reduce((s, e) => s + e.sets, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="pb-36 space-y-4"
    >
      {/* ── Microcycle Ribbon ── */}
      <MicrocycleRibbon selectedId={selectedDayId} onSelect={setSelectedDayId} />

      <div className="px-4 md:px-8 space-y-4">

      {/* ── Past day: Session Debrief block ── */}
      <AnimatePresence mode="wait">
        {isPastSelected && (
          <motion.div
            key="debrief"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-[24px] px-5 py-4 flex items-start gap-4 backdrop-blur-2xl"
            style={{
              background:   "linear-gradient(135deg, rgba(52,211,153,0.07), rgba(34,211,238,0.04))",
              borderTop:    "1px solid rgba(52,211,153,0.35)",
              borderLeft:   "1px solid rgba(52,211,153,0.12)",
              borderRight:  "1px solid rgba(52,211,153,0.12)",
              borderBottom: "1px solid rgba(52,211,153,0.07)",
              boxShadow:    "0 4px 24px rgba(0,0,0,0.3), 0 0 24px rgba(52,211,153,0.06)",
            }}
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
              style={{ background: "rgba(52,211,153,0.14)", border: "1px solid rgba(52,211,153,0.35)", boxShadow: "0 0 16px rgba(52,211,153,0.2)" }}>
              <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" style={{ width: 18, height: 18 }} />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-400/80 mb-1">
                Session Debrief · {selectedDay.dayName} {selectedDay.date}
              </p>
              <p className="text-sm font-semibold text-white/85 leading-snug">
                Completed. Actual RPE logged: 8.5/10.
              </p>
              <p className="text-xs text-white/50 mt-1 leading-relaxed">
                Genie updated baseline — training load recalibrated for the rest of this microcycle.
              </p>
            </div>
          </motion.div>
        )}

        {/* ── Future day: Agentic Forecast banner ── */}
        {isFutureSelected && (
          <motion.div
            key="forecast"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-[24px] px-5 py-4 flex items-start gap-4 backdrop-blur-2xl"
            style={{
              background:   "linear-gradient(135deg, rgba(167,139,250,0.07), rgba(34,211,238,0.04))",
              borderTop:    "1px solid rgba(167,139,250,0.35)",
              borderLeft:   "1px solid rgba(167,139,250,0.12)",
              borderRight:  "1px solid rgba(167,139,250,0.12)",
              borderBottom: "1px solid rgba(167,139,250,0.07)",
              boxShadow:    "0 4px 24px rgba(0,0,0,0.3), 0 0 24px rgba(167,139,250,0.06)",
            }}
          >
            <span className="text-2xl leading-none mt-0.5">🔮</span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-purple-300/80 mb-1">
                Genie Forecast · {selectedDay.dayName} {selectedDay.date}
              </p>
              <p className="text-sm font-semibold text-white/85 leading-snug">
                Forecasted Protocol
              </p>
              <p className="text-xs text-white/55 mt-1 leading-relaxed">
                This session may dynamically down-regulate based on your morning HRV. Protocol is locked 30 min before your scheduled start time.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Coach header */}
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
          <div className="w-6 h-6 rounded-full flex items-center justify-center"
            style={{ background: "rgba(167,139,250,0.25)", border: "1px solid rgba(167,139,250,0.4)" }}>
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
          <span className="text-cyan-400 font-semibold">87.5 HRV recovery score</span> — RPE targets kept below ceiling to protect adaptation.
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
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/50 mb-1">Macrocycle Phase</p>
          <p className="text-lg font-semibold text-white">Functional Hypertrophy</p>
          <p className="text-xs text-white/60 mt-0.5">Week 3 of 4 · Deload next week</p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <div className="flex gap-1.5">
            {[1, 2, 3, 4].map((w) => (
              <div key={w} className="w-5 h-2 rounded-full"
                style={{ background: w <= 3 ? "rgba(167,139,250,0.7)" : "rgba(255,255,255,0.12)" }} />
            ))}
          </div>
          <p className="text-[10px] text-white/40">Phase Progress</p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Exercises",     value: EXERCISES.length.toString(), icon: <Dumbbell className="h-4 w-4" /> },
          { label: "Total Sets",    value: totalSets.toString(),         icon: <BarChart3 className="h-4 w-4" /> },
          { label: "Est. Duration", value: "~45 Mins",                  icon: <Clock     className="h-4 w-4" /> },
        ].map((s) => (
          <div key={s.label}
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
        <div className="px-5 py-3.5 flex items-center gap-2"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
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
          <div className="rounded-[18px] px-4 py-3 flex items-center gap-3"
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

      </div>{/* close px-4 md:px-8 wrapper */}

      {/* Fixed Start button — hidden for past days */}
      {!isPastSelected && (
        <div className="fixed bottom-0 left-0 right-0 px-4 pb-6 pt-4"
          style={{ zIndex: 25, background: "rgba(7,9,18,0.85)", backdropFilter: "blur(24px)", borderTop: "1px solid rgba(255,255,255,0.07)" }}>
          <button
            onClick={() => { if (!isFutureSelected) setIsActive(true); }}
            disabled={isFutureSelected}
            className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl text-base font-bold min-h-[60px] transition-all duration-300"
            style={{
              background: isFutureSelected
                ? "rgba(255,255,255,0.04)"
                : "linear-gradient(135deg, rgba(34,211,238,0.18), rgba(167,139,250,0.14))",
              border:    isFutureSelected ? "1px solid rgba(255,255,255,0.1)"  : "1px solid rgba(34,211,238,0.35)",
              color:     isFutureSelected ? "rgba(255,255,255,0.25)"           : "rgb(34,211,238)",
              boxShadow: isFutureSelected ? "none"                             : "0 0 40px rgba(34,211,238,0.2), inset 0 1px 0 rgba(255,255,255,0.08)",
              cursor:    isFutureSelected ? "not-allowed"                      : "pointer",
            }}
          >
            <Play className="h-5 w-5 fill-current" />
            {isFutureSelected ? "Scheduled — Not Yet Available" : "Start Session"}
          </button>
        </div>
      )}
    </motion.div>
  );
}
