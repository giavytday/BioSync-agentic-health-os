import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Loader2, Zap, Check } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetUserProfileQueryKey } from "@workspace/api-client-react";

// ── Types ─────────────────────────────────────────────────────────────────────

type FormData = {
  name:                string;
  age:                 string;
  sex:                 "Male" | "Female" | "Other" | "";
  weightLbs:           string;
  heightFt:            string;
  heightIn:            string;
  primaryGoal:         string;
  activityBaseline:    string;
  dietaryPreference:   string;
  dietaryRestrictions: string[];
  culinaryFlexibility: number;
};

// ── Constants ─────────────────────────────────────────────────────────────────

const GOALS = [
  { id: "HYPERTROPHY",  label: "Hypertrophy",  icon: "💪", desc: "Maximise muscle mass"    },
  { id: "FAT_LOSS",     label: "Fat Loss",      icon: "🔥", desc: "Body recomposition"     },
  { id: "LONGEVITY",    label: "Longevity",     icon: "🧬", desc: "Long-term health"       },
  { id: "CNS_RECOVERY", label: "CNS Recovery",  icon: "🧠", desc: "Nervous system reset"   },
];

const ACTIVITY_LEVELS = [
  { id: "Sedentary",     label: "Sedentary",  desc: "< 5k steps"     },
  { id: "Light",         label: "Light",      desc: "5-8k + gym"     },
  { id: "Active",        label: "Active",     desc: "Daily training" },
  { id: "Elite Athlete", label: "Elite",      desc: "2× day"         },
];

const DIET_PREFS = ["Omnivore", "Paleo", "Keto", "Vegan", "Mediterranean"];

const RESTRICTIONS = [
  "Gluten-Free", "Dairy-Free", "Nut Allergy", "Soy-Free", "Egg-Free", "Low-FODMAP",
];

const FLEX_LABELS: Record<number, string> = {
  1:  "Strictly familiar foods only",
  2:  "Mostly familiar, minimal deviation",
  3:  "Open to occasional small changes",
  4:  "Comfortable with moderate variety",
  5:  "Balanced — familiar + some novel",
  6:  "Enjoy trying new cuisines",
  7:  "Adventurous eater",
  8:  "Love exploring global cuisines",
  9:  "Near-maximum culinary curiosity",
  10: "Surprise me with optimal global cuisine",
};

// ── Shared glass input ─────────────────────────────────────────────────────────

function GlassInput({
  label, value, onChange, type = "text", placeholder, suffix,
}: {
  label: string; value: string; onChange: (v: string) => void;
  type?: string; placeholder?: string; suffix?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/35">{label}</label>
      <div className="relative flex items-center">
        <input
          type={type}
          inputMode={type === "number" ? "decimal" : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full px-4 py-3.5 rounded-2xl text-sm font-semibold text-white placeholder:text-white/20 outline-none transition-all duration-200"
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = "rgba(34,211,238,0.45)";
            e.currentTarget.style.boxShadow   = "0 0 0 3px rgba(34,211,238,0.08)";
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
            e.currentTarget.style.boxShadow   = "none";
          }}
        />
        {suffix && (
          <span className="absolute right-4 text-xs text-white/30 font-semibold pointer-events-none">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

// ── Step progress bar ──────────────────────────────────────────────────────────

function StepProgress({ step, total }: { step: number; total: number }) {
  const labels = ["Biometric Foundation", "Objectives & Lifestyle", "Nutritional Blueprint"];
  return (
    <div className="space-y-2.5 mb-8">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/30">
          Step {step} of {total}
        </span>
        <span className="text-[10px] font-semibold text-white/25">{labels[step - 1]}</span>
      </div>
      <div className="h-[3px] rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.07)" }}>
        <motion.div
          className="h-full rounded-full"
          animate={{ width: `${(step / total) * 100}%` }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          style={{
            background: "linear-gradient(90deg, rgba(34,211,238,0.9), rgba(52,211,153,0.8))",
            boxShadow:  "0 0 12px rgba(34,211,238,0.5)",
          }}
        />
      </div>
      <div className="flex gap-2">
        {Array.from({ length: total }).map((_, i) => (
          <motion.div
            key={i}
            className="flex-1 h-1 rounded-full"
            animate={{
              background: i < step ? "rgba(34,211,238,0.7)" : "rgba(255,255,255,0.08)",
              boxShadow:  i < step ? "0 0 8px rgba(34,211,238,0.4)" : "none",
            }}
            transition={{ duration: 0.3, delay: i * 0.06 }}
          />
        ))}
      </div>
    </div>
  );
}

// ── Step 1 — Biometric Foundation ──────────────────────────────────────────────

function Step1({ data, setData }: { data: FormData; setData: (d: Partial<FormData>) => void }) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-semibold text-white mb-1">Establish Your Baseline</h2>
        <p className="text-sm text-white/40 leading-relaxed">
          These biometric anchors let the AI engine tailor every protocol to your exact physiology.
        </p>
      </div>

      <GlassInput
        label="Full Name (optional)"
        value={data.name}
        onChange={(v) => setData({ name: v })}
        placeholder="e.g. Alex Chen"
      />

      <div className="grid grid-cols-2 gap-4">
        <GlassInput
          label="Age"
          value={data.age}
          onChange={(v) => setData({ age: v })}
          type="number"
          placeholder="e.g. 28"
          suffix="yrs"
        />

        {/* Biological Sex toggle */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/35">
            Biological Sex
          </label>
          <div
            className="flex gap-1 p-1 rounded-2xl"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
          >
            {(["Male", "Female", "Other"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setData({ sex: s })}
                className="flex-1 py-2.5 rounded-xl text-xs font-bold transition-all duration-200"
                style={{
                  background: data.sex === s ? "rgba(34,211,238,0.18)" : "transparent",
                  color:      data.sex === s ? "rgba(34,211,238,0.95)" : "rgba(255,255,255,0.35)",
                  border:     data.sex === s ? "1px solid rgba(34,211,238,0.35)" : "1px solid transparent",
                  boxShadow:  data.sex === s ? "0 0 14px rgba(34,211,238,0.12)" : "none",
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <GlassInput
          label="Weight"
          value={data.weightLbs}
          onChange={(v) => setData({ weightLbs: v })}
          type="number"
          placeholder="e.g. 175"
          suffix="lbs"
        />

        {/* Height ft + in */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/35">Height</label>
          <div className="flex gap-2">
            {(["heightFt", "heightIn"] as const).map((field, idx) => (
              <div key={field} className="relative flex-1">
                <input
                  type="number"
                  inputMode="decimal"
                  value={data[field]}
                  onChange={(e) => setData({ [field]: e.target.value })}
                  placeholder={idx === 0 ? "5" : "10"}
                  className="w-full px-3 py-3.5 rounded-2xl text-sm font-semibold text-white placeholder:text-white/20 outline-none"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(34,211,238,0.45)"; }}
                  onBlur={(e)  => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; }}
                />
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-white/25 font-bold">
                  {idx === 0 ? "ft" : "in"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Step 2 — Target Vectors ───────────────────────────────────────────────────

function Step2({ data, setData }: { data: FormData; setData: (d: Partial<FormData>) => void }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-white mb-1">Target Vectors</h2>
        <p className="text-sm text-white/40 leading-relaxed">
          Define your primary training objective and daily activity baseline.
        </p>
      </div>

      {/* Primary Goal 2×2 grid */}
      <div className="space-y-3">
        <label className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/35">
          Primary Goal
        </label>
        <div className="grid grid-cols-2 gap-3">
          {GOALS.map((g) => {
            const active = data.primaryGoal === g.id;
            return (
              <motion.button
                key={g.id}
                onClick={() => setData({ primaryGoal: g.id })}
                whileTap={{ scale: 0.97 }}
                className="p-4 rounded-[22px] text-left transition-all duration-200"
                style={{
                  background: active
                    ? "linear-gradient(135deg, rgba(34,211,238,0.14), rgba(52,211,153,0.09))"
                    : "rgba(255,255,255,0.04)",
                  border:    active ? "1px solid rgba(34,211,238,0.4)"   : "1px solid rgba(255,255,255,0.08)",
                  boxShadow: active ? "0 0 28px rgba(34,211,238,0.14)"  : "0 4px 16px rgba(0,0,0,0.2)",
                }}
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="text-2xl">{g.icon}</span>
                  {active && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-5 h-5 rounded-full flex items-center justify-center"
                      style={{
                        background: "rgba(34,211,238,0.25)",
                        border:     "1px solid rgba(34,211,238,0.6)",
                      }}
                    >
                      <Check className="h-2.5 w-2.5 text-cyan-400" />
                    </motion.div>
                  )}
                </div>
                <p className="text-sm font-semibold text-white">{g.label}</p>
                <p className="text-[10px] text-white/35 mt-0.5">{g.desc}</p>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Activity Baseline segmented */}
      <div className="space-y-3">
        <label className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/35">
          Activity Baseline
        </label>
        <div className="grid grid-cols-4 gap-2">
          {ACTIVITY_LEVELS.map((a) => {
            const active = data.activityBaseline === a.id;
            return (
              <button
                key={a.id}
                onClick={() => setData({ activityBaseline: a.id })}
                className="flex flex-col items-center gap-1.5 py-3 px-1 rounded-2xl text-center transition-all duration-200"
                style={{
                  background: active ? "rgba(167,139,250,0.14)" : "rgba(255,255,255,0.04)",
                  border:     active ? "1px solid rgba(167,139,250,0.4)" : "1px solid rgba(255,255,255,0.07)",
                  boxShadow:  active ? "0 0 22px rgba(167,139,250,0.14)" : "none",
                }}
              >
                <div
                  className="w-1.5 h-1.5 rounded-full transition-all duration-200"
                  style={{
                    background: active ? "rgba(167,139,250,0.9)" : "rgba(255,255,255,0.2)",
                    boxShadow:  active ? "0 0 6px rgba(167,139,250,0.7)" : "none",
                  }}
                />
                <span
                  className="text-[11px] font-bold"
                  style={{ color: active ? "rgba(167,139,250,0.95)" : "rgba(255,255,255,0.45)" }}
                >
                  {a.label}
                </span>
                <span
                  className="text-[9px] leading-tight"
                  style={{ color: active ? "rgba(167,139,250,0.55)" : "rgba(255,255,255,0.2)" }}
                >
                  {a.desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Step 3 — Metabolic Inputs ─────────────────────────────────────────────────

function Step3({ data, setData }: { data: FormData; setData: (d: Partial<FormData>) => void }) {
  const toggleRestriction = (r: string) => {
    const cur = data.dietaryRestrictions;
    setData({
      dietaryRestrictions: cur.includes(r) ? cur.filter((x) => x !== r) : [...cur, r],
    });
  };

  const flex = data.culinaryFlexibility;
  const flexPct = ((flex - 1) / 9) * 100;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-white mb-1">Metabolic Inputs</h2>
        <p className="text-sm text-white/40 leading-relaxed">
          The AI will optimise every meal plan around your nutritional parameters.
        </p>
      </div>

      {/* Dietary Preference pills */}
      <div className="space-y-3">
        <label className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/35">
          Preferred Diet
        </label>
        <div className="flex flex-wrap gap-2">
          {DIET_PREFS.map((d) => {
            const active = data.dietaryPreference === d;
            return (
              <button
                key={d}
                onClick={() => setData({ dietaryPreference: d })}
                className="px-4 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200"
                style={{
                  background: active
                    ? "linear-gradient(135deg, rgba(52,211,153,0.18), rgba(34,211,238,0.12))"
                    : "rgba(255,255,255,0.05)",
                  border:    active ? "1px solid rgba(52,211,153,0.45)" : "1px solid rgba(255,255,255,0.08)",
                  color:     active ? "rgba(52,211,153,0.95)"           : "rgba(255,255,255,0.45)",
                  boxShadow: active ? "0 0 18px rgba(52,211,153,0.14)"  : "none",
                }}
              >
                {d}
              </button>
            );
          })}
        </div>
      </div>

      {/* Restrictions multi-select */}
      <div className="space-y-3">
        <label className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/35">
          Restrictions &amp; Allergies{" "}
          <span className="text-white/20 normal-case tracking-normal">(select all that apply)</span>
        </label>
        <div className="flex flex-wrap gap-2">
          {RESTRICTIONS.map((r) => {
            const active = data.dietaryRestrictions.includes(r);
            return (
              <button
                key={r}
                onClick={() => toggleRestriction(r)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-semibold transition-all duration-200"
                style={{
                  background: active ? "rgba(248,113,113,0.12)" : "rgba(255,255,255,0.04)",
                  border:     active ? "1px solid rgba(248,113,113,0.38)" : "1px solid rgba(255,255,255,0.07)",
                  color:      active ? "rgba(248,113,113,0.9)"  : "rgba(255,255,255,0.38)",
                }}
              >
                {active && <Check className="h-2.5 w-2.5" />}
                {r}
              </button>
            );
          })}
        </div>
      </div>

      {/* Culinary Flexibility slider */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/35">
            Culinary Exploration
          </label>
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl"
            style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
          >
            <span className="text-base font-semibold text-white">{flex}</span>
            <span className="text-xs text-white/30">/ 10</span>
          </div>
        </div>

        <input
          type="range"
          min={1} max={10} step={1}
          value={flex}
          onChange={(e) => setData({ culinaryFlexibility: Number(e.target.value) })}
          className="w-full h-2 rounded-full appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, rgba(34,211,238,0.7) 0%, rgba(52,211,153,0.7) ${flexPct}%, rgba(255,255,255,0.1) ${flexPct}%)`,
          }}
        />

        <div className="flex justify-between text-[9px] text-white/20 font-semibold">
          <span>Strict staples</span>
          <span>Surprise me</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.p
            key={flex}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="text-xs leading-relaxed text-center py-1"
            style={{
              color: flex <= 3
                ? "rgba(34,211,238,0.6)"
                : flex <= 7
                ? "rgba(52,211,153,0.6)"
                : "rgba(167,139,250,0.7)",
            }}
          >
            {FLEX_LABELS[flex]}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

// ── Boot animation ─────────────────────────────────────────────────────────────

function BootScreen() {
  return (
    <div className="flex flex-col items-center justify-center gap-8 py-8">
      {/* Pulsing orb */}
      <div className="relative w-28 h-28">
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(34,211,238,0.35) 0%, rgba(52,211,153,0.15) 55%, transparent 80%)",
          }}
        />
        <div
          className="absolute inset-4 rounded-full flex items-center justify-center"
          style={{
            background:    "rgba(255,255,255,0.06)",
            border:        "1px solid rgba(34,211,238,0.3)",
            backdropFilter: "blur(12px)",
          }}
        >
          <Zap
            className="h-7 w-7 text-cyan-400"
            style={{ filter: "drop-shadow(0 0 8px rgba(34,211,238,0.7))" }}
          />
        </div>

        {/* Orbiting particles */}
        {Array.from({ length: 8 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1.5 h-1.5 rounded-full"
            style={{
              top:        "50%",
              left:       "50%",
              marginTop:  "-3px",
              marginLeft: "-3px",
              background:
                i % 3 === 0
                  ? "rgba(34,211,238,0.8)"
                  : i % 3 === 1
                  ? "rgba(52,211,153,0.7)"
                  : "rgba(167,139,250,0.6)",
            }}
            animate={{
              x:       Math.cos((i / 8) * Math.PI * 2) * 50,
              y:       Math.sin((i / 8) * Math.PI * 2) * 50,
              opacity: [0.3, 1, 0.3],
              scale:   [0.6, 1.2, 0.6],
            }}
            transition={{
              duration: 2 + i * 0.12,
              repeat:   Infinity,
              delay:    i * 0.15,
              ease:     "easeInOut",
            }}
          />
        ))}
      </div>

      <div className="text-center space-y-2">
        <motion.p
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-sm font-semibold text-white"
        >
          Synthesising N=1 Profile
        </motion.p>
        <p className="text-xs text-white/35">Calibrating AI to your unique baseline…</p>
      </div>

      {/* Completion badges */}
      <div className="flex gap-2">
        {["Biometrics", "Goals", "Nutrition"].map((label, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.35, duration: 0.4 }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
            style={{
              background: "rgba(34,211,238,0.12)",
              border:     "1px solid rgba(34,211,238,0.25)",
            }}
          >
            <Check className="h-2.5 w-2.5 text-cyan-400" />
            <span className="text-[9px] font-bold text-cyan-400/80 uppercase tracking-wider">
              {label}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ── Main modal ─────────────────────────────────────────────────────────────────

export function OnboardingModal({ onComplete }: { onComplete: () => void }) {
  const queryClient = useQueryClient();

  const [step,       setStep]       = useState(1);
  const [booting,    setBooting]    = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setFormRaw] = useState<FormData>({
    name:                "",
    age:                 "",
    sex:                 "",
    weightLbs:           "",
    heightFt:            "",
    heightIn:            "",
    primaryGoal:         "",
    activityBaseline:    "",
    dietaryPreference:   "Omnivore",
    dietaryRestrictions: [],
    culinaryFlexibility: 5,
  });

  const setData = (patch: Partial<FormData>) =>
    setFormRaw((prev) => ({ ...prev, ...patch }));

  const canAdvance1 =
    form.age !== "" && form.sex !== "" && form.weightLbs !== "" && form.heightFt !== "";
  const canAdvance2 = form.primaryGoal !== "" && form.activityBaseline !== "";

  const handleNext = () => {
    if (step < 3) setStep((s) => s + 1);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setBooting(true);

    const heightInches =
      (parseFloat(form.heightFt) || 0) * 12 + (parseFloat(form.heightIn) || 0);

    try {
      await fetch("/api/user/profile", {
        method:  "PUT",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({
          ...(form.name.trim() && { name: form.name.trim() }),
          primaryGoal:         form.primaryGoal      || undefined,
          age:                 parseFloat(form.age)  || undefined,
          sex:                 form.sex              || undefined,
          weightLbs:           parseFloat(form.weightLbs) || undefined,
          heightInches:        heightInches > 0 ? heightInches : undefined,
          activityBaseline:    form.activityBaseline  || undefined,
          dietaryPreference:   form.dietaryPreference || undefined,
          dietaryRestrictions: form.dietaryRestrictions,
          culinaryFlexibility: form.culinaryFlexibility,
          onboardingCompleted: true,
        }),
      });
    } catch {
      // Fail silently — dashboard still loads
    }

    // Hold boot animation so it feels premium
    await new Promise((r) => setTimeout(r, 2400));

    await queryClient.invalidateQueries({ queryKey: getGetUserProfileQueryKey() });

    setSubmitting(false);
    onComplete();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 flex items-center justify-center px-4 py-8"
      style={{
        zIndex:              200,
        background:          "rgba(7,9,18,0.92)",
        backdropFilter:      "blur(48px) saturate(1.3)",
        WebkitBackdropFilter: "blur(48px) saturate(1.3)",
      }}
    >
      {/* Ambient glow */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(34,211,238,0.055) 0%, transparent 65%)",
        }}
      />

      {/* Card */}
      <motion.div
        initial={{ y: 32, scale: 0.97, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 16, opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-xl rounded-[32px] p-7 md:p-9 overflow-y-auto"
        style={{
          maxHeight:     "88dvh",
          background:    "rgba(255,255,255,0.03)",
          backdropFilter: "blur(40px) saturate(1.4)",
          borderTop:     "1px solid rgba(255,255,255,0.14)",
          borderLeft:    "1px solid rgba(255,255,255,0.06)",
          borderRight:   "1px solid rgba(255,255,255,0.06)",
          borderBottom:  "1px solid rgba(255,255,255,0.04)",
          boxShadow:
            "0 40px 120px rgba(0,0,0,0.6), 0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.07)",
        }}
      >
        {/* Badge */}
        <div className="flex items-center gap-2 mb-6">
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
            style={{
              background: "rgba(34,211,238,0.1)",
              border:     "1px solid rgba(34,211,238,0.25)",
            }}
          >
            <div
              className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"
              style={{ boxShadow: "0 0 6px rgba(34,211,238,0.9)" }}
            />
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-400/80">
              N=1 Baseline Assessment
            </span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {booting ? (
            <motion.div
              key="boot"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <BootScreen />
            </motion.div>
          ) : (
            <motion.div
              key={`step-${step}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <StepProgress step={step} total={3} />

              {step === 1 && <Step1 data={form} setData={setData} />}
              {step === 2 && <Step2 data={form} setData={setData} />}
              {step === 3 && <Step3 data={form} setData={setData} />}

              {/* Action button */}
              <div className="mt-8 space-y-3">
                {/* Back button row */}
                {step > 1 && (
                  <button
                    onClick={() => setStep((s) => s - 1)}
                    className="w-full py-3 rounded-2xl text-xs font-bold text-white/30 transition-colors hover:text-white/50"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
                  >
                    ← Back
                  </button>
                )}

                <motion.button
                  onClick={step < 3 ? handleNext : handleSubmit}
                  disabled={
                    submitting ||
                    (step === 1 && !canAdvance1) ||
                    (step === 2 && !canAdvance2)
                  }
                  whileTap={{ scale: 0.98 }}
                  className="w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl text-sm font-bold transition-all duration-300 min-h-[56px] disabled:cursor-not-allowed"
                  style={
                    (step === 1 && !canAdvance1) || (step === 2 && !canAdvance2)
                      ? {
                          background: "rgba(255,255,255,0.05)",
                          border:     "1px solid rgba(255,255,255,0.08)",
                          color:      "rgba(255,255,255,0.2)",
                        }
                      : step === 3
                      ? {
                          background: "linear-gradient(135deg, rgba(34,211,238,0.28), rgba(52,211,153,0.22))",
                          border:     "1px solid rgba(34,211,238,0.45)",
                          color:      "rgba(52,211,153,0.95)",
                          boxShadow:  "0 0 40px rgba(34,211,238,0.18)",
                        }
                      : {
                          background: "linear-gradient(135deg, rgba(34,211,238,0.2), rgba(167,139,250,0.15))",
                          border:     "1px solid rgba(34,211,238,0.3)",
                          color:      "rgba(34,211,238,0.9)",
                          boxShadow:  "0 0 28px rgba(34,211,238,0.12)",
                        }
                  }
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : step === 3 ? (
                    <>
                      <Zap className="h-4 w-4" />
                      Finalise N=1 Profile &amp; Boot OS
                    </>
                  ) : step === 1 ? (
                    <>Next: Define Objectives <ChevronRight className="h-4 w-4" /></>
                  ) : (
                    <>Next: Nutritional Blueprint <ChevronRight className="h-4 w-4" /></>
                  )}
                </motion.button>

                {/* Skip link on step 1 */}
                {step === 1 && (
                  <button
                    onClick={() => setStep(2)}
                    className="w-full py-2 text-xs text-white/18 hover:text-white/35 transition-colors"
                  >
                    Skip for now
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
