import { motion } from "framer-motion";
import { Dumbbell, Footprints, Flame, Target, ChevronRight, BarChart3, Timer } from "lucide-react";
import type { ViewMode } from "@/pages/home";

const glass =
  "rounded-3xl bg-white/[0.05] backdrop-blur-2xl border border-white/[0.08] shadow-2xl overflow-hidden";

type Exercise = {
  name: string;
  sets: number;
  reps: string;
  rpe: number;
  muscle: string;
  rest: string;
};

const EXERCISES: Exercise[] = [
  { name: "Romanian Deadlift",      sets: 4, reps: "8",   rpe: 7, muscle: "Posterior Chain", rest: "2 min" },
  { name: "Bulgarian Split Squat",  sets: 3, reps: "10",  rpe: 8, muscle: "Quads / Glutes",  rest: "90 sec" },
  { name: "Cable Pull-Through",     sets: 3, reps: "12",  rpe: 6, muscle: "Glutes / Hips",   rest: "60 sec" },
  { name: "Nordic Hamstring Curl",  sets: 3, reps: "6",   rpe: 9, muscle: "Hamstrings",      rest: "3 min" },
  { name: "Hip Thrust",             sets: 4, reps: "10",  rpe: 7, muscle: "Glutes",           rest: "90 sec" },
];

const RPE_COLORS: Record<number, { text: string; bg: string; border: string }> = {
  6: { text: "rgb(52,211,153)",   bg: "rgba(52,211,153,0.1)",   border: "rgba(52,211,153,0.3)"  },
  7: { text: "rgb(34,211,238)",   bg: "rgba(34,211,238,0.1)",   border: "rgba(34,211,238,0.3)"  },
  8: { text: "rgb(251,191,36)",   bg: "rgba(251,191,36,0.1)",   border: "rgba(251,191,36,0.25)" },
  9: { text: "rgb(248,113,113)",  bg: "rgba(248,113,113,0.12)", border: "rgba(248,113,113,0.3)" },
};

function RpeBadge({ rpe }: { rpe: number }) {
  const c = RPE_COLORS[rpe] ?? RPE_COLORS[7];
  return (
    <span
      className="text-[10px] font-bold px-2 py-1 rounded-full shrink-0"
      style={{ background: c.bg, border: `1px solid ${c.border}`, color: c.text }}
    >
      RPE {rpe}
    </span>
  );
}

function ExerciseRow({ ex, index }: { ex: Exercise; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: 0.05 * index }}
      className="flex items-center gap-3 py-3.5"
      style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
    >
      <div
        className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-[11px] font-bold text-white/40"
        style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
      >
        {index + 1}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white leading-tight">{ex.name}</p>
        <p className="text-[10px] text-white/35 mt-0.5">{ex.muscle}</p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="text-right">
          <p className="text-xs font-semibold text-white/80">{ex.sets} × {ex.reps}</p>
          <p className="text-[10px] text-white/30">{ex.rest} rest</p>
        </div>
        <RpeBadge rpe={ex.rpe} />
      </div>
    </motion.div>
  );
}

export function TrainingView({ viewMode }: { viewMode: ViewMode }) {
  if (viewMode === "FLOW") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="px-4 md:px-8 pb-8 space-y-4"
      >
        {/* Flow recovery card */}
        <div className={`${glass} p-6`}>
          <div className="flex items-start gap-4">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ background: "rgba(52,211,153,0.12)", border: "1px solid rgba(52,211,153,0.25)" }}
            >
              <Footprints className="h-6 w-6 text-emerald-400" />
            </div>
            <div className="flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-400/70 mb-1">
                Today's Movement Focus
              </p>
              <h3 className="text-xl font-semibold text-white leading-snug">
                30-Minute Outdoor Recovery Walk
              </h3>
              <p className="text-sm text-white/50 mt-2 leading-relaxed">
                Keep your heart rate below 120 bpm. This will lower your stress index
                and boost parasympathetic tone without adding recovery debt.
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            {[
              { label: "Duration", value: "30 min", icon: <Timer className="h-3.5 w-3.5" /> },
              { label: "Intensity", value: "Zone 1–2", icon: <Flame className="h-3.5 w-3.5" /> },
              { label: "Target HR", value: "< 120 bpm", icon: <Target className="h-3.5 w-3.5" /> },
            ].map((s) => (
              <div
                key={s.label}
                className="flex flex-col items-center gap-1.5 py-3 rounded-2xl"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
              >
                <span className="text-white/25">{s.icon}</span>
                <span className="text-sm font-semibold text-white">{s.value}</span>
                <span className="text-[10px] text-white/35 uppercase tracking-[0.1em]">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Gentle reminder */}
        <div
          className="rounded-2xl px-5 py-4 flex items-center gap-3"
          style={{
            background: "rgba(34,211,238,0.06)",
            border: "1px solid rgba(34,211,238,0.15)",
          }}
        >
          <span className="text-xl">🧠</span>
          <p className="text-sm text-white/55 leading-relaxed">
            Your HRV is solid today. Light movement will compound recovery — don't push harder than Zone 2.
          </p>
        </div>
      </motion.div>
    );
  }

  // PRO MODE
  const totalSets = EXERCISES.reduce((s, e) => s + e.sets, 0);
  const totalVolume = EXERCISES.reduce((s, e) => s + e.sets * parseInt(e.reps), 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="px-4 md:px-8 pb-8 space-y-4"
    >
      {/* Phase banner */}
      <div
        className="rounded-3xl px-5 py-4 flex items-center justify-between"
        style={{
          background: "linear-gradient(135deg, rgba(167,139,250,0.12), rgba(34,211,238,0.08))",
          border: "1px solid rgba(167,139,250,0.2)",
          boxShadow: "0 0 40px rgba(167,139,250,0.08)",
        }}
      >
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-purple-300/60 mb-1">
            Macrocycle Phase
          </p>
          <p className="text-lg font-semibold text-white">Functional Hypertrophy</p>
          <p className="text-xs text-white/40 mt-0.5">Week 3 of 4 · Deload next week</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="flex gap-1.5">
            {[1, 2, 3, 4].map((w) => (
              <div
                key={w}
                className="w-5 h-2 rounded-full"
                style={{
                  background: w <= 3 ? "rgba(167,139,250,0.7)" : "rgba(255,255,255,0.12)",
                }}
              />
            ))}
          </div>
          <p className="text-[10px] text-white/30">Phase Progress</p>
        </div>
      </div>

      {/* Volume summary */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Exercises", value: EXERCISES.length.toString(), icon: <Dumbbell className="h-4 w-4" /> },
          { label: "Total Sets", value: totalSets.toString(), icon: <BarChart3 className="h-4 w-4" /> },
          { label: "Total Reps", value: `~${totalVolume}`, icon: <ChevronRight className="h-4 w-4" /> },
        ].map((s) => (
          <div
            key={s.label}
            className="flex flex-col items-center gap-1.5 py-4 rounded-2xl"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
          >
            <span className="text-white/25">{s.icon}</span>
            <span className="text-xl font-semibold text-white">{s.value}</span>
            <span className="text-[10px] text-white/35 uppercase tracking-[0.1em]">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Exercise list */}
      <div className={glass}>
        <div
          className="px-5 py-3.5 flex items-center gap-2"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
        >
          <Dumbbell className="h-3.5 w-3.5 text-white/30" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">
            Session Prescription
          </span>
        </div>
        <div className="px-5">
          {EXERCISES.map((ex, i) => (
            <ExerciseRow key={ex.name} ex={ex} index={i} />
          ))}
        </div>
        <div className="px-5 py-4">
          <div
            className="rounded-2xl px-4 py-3 flex items-center gap-3"
            style={{
              background: "rgba(251,191,36,0.07)",
              border: "1px solid rgba(251,191,36,0.18)",
            }}
          >
            <span className="text-base">⚠️</span>
            <p className="text-xs text-amber-300/60 leading-relaxed">
              RPE targets account for your current recovery score of{" "}
              <span className="text-amber-300/90 font-semibold">87.5/100</span>. Stay within prescribed ranges.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
