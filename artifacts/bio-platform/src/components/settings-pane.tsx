import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, Zap, Check } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetUserProfileQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import type { UserProfile } from "@workspace/api-client-react";

// ── Constants ─────────────────────────────────────────────────────────────────

const GOALS = [
  { id: "HYPERTROPHY",  label: "Hypertrophy",  icon: "💪" },
  { id: "FAT_LOSS",     label: "Fat Loss",      icon: "🔥" },
  { id: "LONGEVITY",    label: "Longevity",     icon: "🧬" },
  { id: "CNS_RECOVERY", label: "CNS Recovery",  icon: "🧠" },
];

const ACTIVITY_LEVELS = [
  { id: "Sedentary",     label: "Sedentary",     desc: "< 5k steps" },
  { id: "Light",         label: "Light",         desc: "5-8k + gym" },
  { id: "Active",        label: "Active",        desc: "Daily training" },
  { id: "Elite Athlete", label: "Elite Athlete", desc: "2× day" },
];

const DIET_PREFS = ["Omnivore", "Paleo", "Keto", "Vegan", "Mediterranean"];

const RESTRICTIONS = [
  "Gluten-Free", "Dairy-Free", "Nut Allergy", "Soy-Free", "Egg-Free", "Low-FODMAP",
];

const FLEX_LABELS: Record<number, string> = {
  1: "Strict staples only", 2: "Mostly familiar", 3: "Occasional changes",
  4: "Moderate variety",    5: "Balanced",         6: "New cuisines welcome",
  7: "Adventurous",         8: "Global explorer",  9: "Near max curiosity",
  10: "Surprise me!",
};

// ── Section wrapper ───────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/30 whitespace-nowrap">
          {title}
        </span>
        <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
      </div>
      {children}
    </div>
  );
}

// ── Glass input ───────────────────────────────────────────────────────────────

function GlassInput({
  label, value, onChange, type = "text", placeholder, suffix,
}: {
  label: string; value: string; onChange: (v: string) => void;
  type?: string; placeholder?: string; suffix?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/30">
        {label}
      </label>
      <div className="relative">
        <input
          type={type}
          inputMode={type === "number" ? "decimal" : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full px-4 py-3 rounded-2xl text-sm font-medium text-white placeholder:text-white/20 outline-none transition-all duration-200"
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)" }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = "rgba(34,211,238,0.4)";
            e.currentTarget.style.boxShadow   = "0 0 0 3px rgba(34,211,238,0.07)";
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)";
            e.currentTarget.style.boxShadow   = "none";
          }}
        />
        {suffix && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-white/25 font-semibold pointer-events-none">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

interface SettingsPaneProps {
  isOpen:   boolean;
  onClose:  () => void;
  profile?: UserProfile;
}

type FormState = {
  name:                string;
  age:                 string;
  sex:                 string;
  weightLbs:           string;
  heightFt:            string;
  heightIn:            string;
  primaryGoal:         string;
  activityBaseline:    string;
  dietaryPreference:   string;
  dietaryRestrictions: string[];
  culinaryFlexibility: number;
};

export function SettingsPane({ isOpen, onClose, profile }: SettingsPaneProps) {
  const queryClient = useQueryClient();
  const { toast }   = useToast();
  const [isSaving,  setIsSaving]  = useState(false);

  const [form, setFormRaw] = useState<FormState>({
    name: "", age: "", sex: "", weightLbs: "",
    heightFt: "", heightIn: "",
    primaryGoal: "", activityBaseline: "",
    dietaryPreference: "Omnivore",
    dietaryRestrictions: [],
    culinaryFlexibility: 5,
  });

  // Pre-populate from profile whenever pane opens
  useEffect(() => {
    if (!isOpen || !profile) return;
    setFormRaw({
      name:              profile.name ?? "",
      age:               profile.age       != null ? String(profile.age)       : "",
      sex:               profile.sex       ?? "",
      weightLbs:         profile.weightLbs != null ? String(profile.weightLbs) : "",
      heightFt:          profile.heightInches != null
        ? String(Math.floor(profile.heightInches / 12)) : "",
      heightIn:          profile.heightInches != null
        ? String(Math.round(profile.heightInches % 12))  : "",
      primaryGoal:       profile.primaryGoal      ?? "",
      activityBaseline:  profile.activityBaseline ?? "",
      dietaryPreference: profile.dietaryPreference ?? "Omnivore",
      dietaryRestrictions: (profile.dietaryRestrictions as string[] | null) ?? [],
      culinaryFlexibility: profile.culinaryFlexibility ?? 5,
    });
  }, [isOpen, profile]);

  const patchForm = (patch: Partial<FormState>) =>
    setFormRaw((prev) => ({ ...prev, ...patch }));

  const toggleRestriction = (r: string) => {
    const cur = form.dietaryRestrictions;
    patchForm({
      dietaryRestrictions: cur.includes(r) ? cur.filter((x) => x !== r) : [...cur, r],
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    const heightInches =
      (parseFloat(form.heightFt) || 0) * 12 + (parseFloat(form.heightIn) || 0);

    try {
      await fetch("/api/user/profile", {
        method:  "PUT",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({
          ...(form.name.trim() && { name: form.name.trim() }),
          ...(form.primaryGoal      && { primaryGoal:      form.primaryGoal }),
          ...(form.age              && { age:               parseFloat(form.age) }),
          ...(form.sex              && { sex:               form.sex }),
          ...(form.weightLbs        && { weightLbs:         parseFloat(form.weightLbs) }),
          ...(heightInches > 0      && { heightInches }),
          ...(form.activityBaseline && { activityBaseline:  form.activityBaseline }),
          ...(form.dietaryPreference && { dietaryPreference: form.dietaryPreference }),
          dietaryRestrictions:  form.dietaryRestrictions,
          culinaryFlexibility:  form.culinaryFlexibility,
        }),
      });

      await queryClient.invalidateQueries({ queryKey: getGetUserProfileQueryKey() });

      toast({
        title:       "Baseline recalibrated.",
        description: "AI protocols updated.",
      });

      onClose();
    } catch {
      toast({
        title:       "Save failed",
        description: "Please try again.",
        variant:     "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const flex    = form.culinaryFlexibility;
  const flexPct = ((flex - 1) / 9) * 100;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Scrim */}
          <motion.div
            key="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0"
            style={{ zIndex: 150, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)", WebkitBackdropFilter: "blur(4px)" }}
            onClick={onClose}
          />

          {/* Slide-over panel */}
          <motion.div
            key="panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300, mass: 0.75 }}
            className="fixed inset-y-0 right-0 w-full max-w-md flex flex-col"
            style={{
              zIndex:              200,
              background:          "rgba(12,14,26,0.92)",
              backdropFilter:      "blur(48px) saturate(1.6)",
              WebkitBackdropFilter: "blur(48px) saturate(1.6)",
              borderLeft:          "1px solid rgba(255,255,255,0.1)",
              boxShadow:           "-24px 0 80px rgba(0,0,0,0.55)",
            }}
          >
            {/* Ambient top accent */}
            <div
              className="absolute top-0 left-0 right-0 h-[200px] pointer-events-none"
              style={{
                background: "linear-gradient(180deg, rgba(34,211,238,0.05) 0%, transparent 100%)",
              }}
            />

            {/* ── Header ── */}
            <div
              className="relative flex items-center justify-between px-6 pt-7 pb-5 shrink-0"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{
                    background: "rgba(34,211,238,0.9)",
                    boxShadow:  "0 0 8px rgba(34,211,238,0.8)",
                  }}
                />
                <div>
                  <h2 className="text-base font-semibold text-white leading-tight">
                    N=1 Baseline Settings
                  </h2>
                  <p className="text-[10px] text-white/30 mt-0.5">
                    Recalibrate your AI health protocols
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.12)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
              >
                <X className="h-3.5 w-3.5 text-white/60" />
              </button>
            </div>

            {/* ── Scrollable body ── */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">

              {/* ── Section 1: Biometrics ── */}
              <Section title="Biometrics">
                <GlassInput
                  label="Display Name"
                  value={form.name}
                  onChange={(v) => patchForm({ name: v })}
                  placeholder="e.g. Alex Chen"
                />

                <div className="grid grid-cols-2 gap-3">
                  <GlassInput
                    label="Age"
                    value={form.age}
                    onChange={(v) => patchForm({ age: v })}
                    type="number"
                    placeholder="28"
                    suffix="yrs"
                  />

                  {/* Sex toggle */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/30">
                      Biological Sex
                    </label>
                    <div
                      className="flex gap-1 p-1 rounded-2xl"
                      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
                    >
                      {["Male", "Female", "Other"].map((s) => (
                        <button
                          key={s}
                          onClick={() => patchForm({ sex: s })}
                          className="flex-1 py-2 rounded-xl text-[10px] font-bold transition-all duration-200"
                          style={{
                            background: form.sex === s ? "rgba(34,211,238,0.18)" : "transparent",
                            color:      form.sex === s ? "rgba(34,211,238,0.95)" : "rgba(255,255,255,0.3)",
                            border:     form.sex === s ? "1px solid rgba(34,211,238,0.35)" : "1px solid transparent",
                          }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <GlassInput
                    label="Weight"
                    value={form.weightLbs}
                    onChange={(v) => patchForm({ weightLbs: v })}
                    type="number"
                    placeholder="175"
                    suffix="lbs"
                  />

                  {/* Height ft + in */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/30">
                      Height
                    </label>
                    <div className="flex gap-2">
                      {(["heightFt", "heightIn"] as const).map((field, idx) => (
                        <div key={field} className="relative flex-1">
                          <input
                            type="number"
                            inputMode="decimal"
                            value={form[field]}
                            onChange={(e) => patchForm({ [field]: e.target.value })}
                            placeholder={idx === 0 ? "5" : "10"}
                            className="w-full px-2.5 py-3 rounded-2xl text-sm font-medium text-white placeholder:text-white/20 outline-none"
                            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)" }}
                            onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(34,211,238,0.4)"; }}
                            onBlur={(e)  => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)"; }}
                          />
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-white/25 font-bold">
                            {idx === 0 ? "ft" : "in"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Section>

              {/* ── Section 2: Target Vectors ── */}
              <Section title="Target Vectors">
                {/* Primary Goal */}
                <div className="space-y-2">
                  <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/30">
                    Primary Goal
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {GOALS.map((g) => {
                      const active = form.primaryGoal === g.id;
                      return (
                        <button
                          key={g.id}
                          onClick={() => patchForm({ primaryGoal: g.id })}
                          className="flex items-center gap-2.5 px-3.5 py-3 rounded-2xl text-left transition-all duration-200"
                          style={{
                            background: active
                              ? "linear-gradient(135deg, rgba(34,211,238,0.14), rgba(52,211,153,0.09))"
                              : "rgba(255,255,255,0.04)",
                            border:    active ? "1px solid rgba(34,211,238,0.38)" : "1px solid rgba(255,255,255,0.07)",
                            boxShadow: active ? "0 0 20px rgba(34,211,238,0.1)"  : "none",
                          }}
                        >
                          <span className="text-lg">{g.icon}</span>
                          <div className="flex-1 min-w-0">
                            <p
                              className="text-xs font-semibold truncate"
                              style={{ color: active ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.5)" }}
                            >
                              {g.label}
                            </p>
                          </div>
                          {active && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="w-4 h-4 rounded-full shrink-0 flex items-center justify-center"
                              style={{ background: "rgba(34,211,238,0.25)", border: "1px solid rgba(34,211,238,0.6)" }}
                            >
                              <Check className="h-2 w-2 text-cyan-400" />
                            </motion.div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Activity Baseline */}
                <div className="space-y-2">
                  <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/30">
                    Activity Baseline
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {ACTIVITY_LEVELS.map((a) => {
                      const active = form.activityBaseline === a.id;
                      return (
                        <button
                          key={a.id}
                          onClick={() => patchForm({ activityBaseline: a.id })}
                          className="flex items-center gap-2 px-3.5 py-3 rounded-2xl text-left transition-all duration-200"
                          style={{
                            background: active ? "rgba(167,139,250,0.14)" : "rgba(255,255,255,0.04)",
                            border:     active ? "1px solid rgba(167,139,250,0.38)" : "1px solid rgba(255,255,255,0.07)",
                            boxShadow:  active ? "0 0 18px rgba(167,139,250,0.1)" : "none",
                          }}
                        >
                          <div
                            className="w-1.5 h-1.5 rounded-full shrink-0 transition-all"
                            style={{
                              background: active ? "rgba(167,139,250,0.9)" : "rgba(255,255,255,0.2)",
                              boxShadow:  active ? "0 0 5px rgba(167,139,250,0.7)" : "none",
                            }}
                          />
                          <div className="min-w-0">
                            <p
                              className="text-xs font-semibold truncate"
                              style={{ color: active ? "rgba(167,139,250,0.95)" : "rgba(255,255,255,0.5)" }}
                            >
                              {a.label}
                            </p>
                            <p className="text-[9px] text-white/25 truncate">{a.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </Section>

              {/* ── Section 3: Metabolic Inputs ── */}
              <Section title="Metabolic Inputs">
                {/* Dietary Preference */}
                <div className="space-y-2">
                  <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/30">
                    Preferred Diet
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {DIET_PREFS.map((d) => {
                      const active = form.dietaryPreference === d;
                      return (
                        <button
                          key={d}
                          onClick={() => patchForm({ dietaryPreference: d })}
                          className="px-3.5 py-2 rounded-2xl text-xs font-bold transition-all duration-200"
                          style={{
                            background: active
                              ? "linear-gradient(135deg, rgba(52,211,153,0.18), rgba(34,211,238,0.12))"
                              : "rgba(255,255,255,0.05)",
                            border: active ? "1px solid rgba(52,211,153,0.42)" : "1px solid rgba(255,255,255,0.07)",
                            color:  active ? "rgba(52,211,153,0.95)"           : "rgba(255,255,255,0.4)",
                          }}
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Dietary Restrictions */}
                <div className="space-y-2">
                  <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/30">
                    Restrictions &amp; Allergies
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {RESTRICTIONS.map((r) => {
                      const active = form.dietaryRestrictions.includes(r);
                      return (
                        <button
                          key={r}
                          onClick={() => toggleRestriction(r)}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-semibold transition-all duration-200"
                          style={{
                            background: active ? "rgba(248,113,113,0.12)" : "rgba(255,255,255,0.04)",
                            border:     active ? "1px solid rgba(248,113,113,0.35)" : "1px solid rgba(255,255,255,0.07)",
                            color:      active ? "rgba(248,113,113,0.9)"  : "rgba(255,255,255,0.35)",
                          }}
                        >
                          {active && <Check className="h-2.5 w-2.5 shrink-0" />}
                          {r}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Culinary Flexibility slider */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/30">
                      Culinary Exploration
                    </label>
                    <div
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl"
                      style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
                    >
                      <span className="text-sm font-semibold text-white">{flex}</span>
                      <span className="text-[10px] text-white/30">/ 10</span>
                    </div>
                  </div>

                  <input
                    type="range"
                    min={1} max={10} step={1}
                    value={flex}
                    onChange={(e) => patchForm({ culinaryFlexibility: Number(e.target.value) })}
                    className="w-full h-2 rounded-full appearance-none cursor-pointer"
                    style={{
                      background: `linear-gradient(to right, rgba(34,211,238,0.7) 0%, rgba(52,211,153,0.7) ${flexPct}%, rgba(255,255,255,0.1) ${flexPct}%)`,
                    }}
                  />

                  <div className="flex justify-between">
                    <span className="text-[9px] text-white/20">Strict staples</span>
                    <span
                      className="text-[10px] font-medium text-center flex-1 mx-3"
                      style={{
                        color: flex <= 3
                          ? "rgba(34,211,238,0.6)"
                          : flex <= 7
                          ? "rgba(52,211,153,0.6)"
                          : "rgba(167,139,250,0.7)",
                      }}
                    >
                      {FLEX_LABELS[flex]}
                    </span>
                    <span className="text-[9px] text-white/20">Surprise me</span>
                  </div>
                </div>
              </Section>

              {/* Bottom padding so content clears the sticky button */}
              <div className="h-4" />
            </div>

            {/* ── Sticky footer — Save & Recalibrate ── */}
            <div
              className="relative shrink-0 px-6 pb-8 pt-4"
              style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}
            >
              {/* Subtle top fade */}
              <div
                className="absolute -top-8 left-0 right-0 h-8 pointer-events-none"
                style={{ background: "linear-gradient(to top, rgba(12,14,26,0.8), transparent)" }}
              />

              <motion.button
                onClick={handleSave}
                disabled={isSaving}
                whileTap={{ scale: 0.98 }}
                className="w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl text-sm font-bold transition-all duration-300 min-h-[56px] disabled:cursor-not-allowed"
                style={{
                  background: isSaving
                    ? "rgba(255,255,255,0.05)"
                    : "linear-gradient(135deg, rgba(34,211,238,0.25), rgba(52,211,153,0.18))",
                  border:    isSaving
                    ? "1px solid rgba(255,255,255,0.08)"
                    : "1px solid rgba(34,211,238,0.45)",
                  color: isSaving ? "rgba(255,255,255,0.3)" : "rgba(52,211,153,0.95)",
                  boxShadow: isSaving ? "none" : "0 0 40px rgba(34,211,238,0.18)",
                }}
              >
                {isSaving ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Recalibrating…</>
                ) : (
                  <><Zap className="h-4 w-4" style={{ filter: "drop-shadow(0 0 6px rgba(52,211,153,0.7))" }} /> Save &amp; Recalibrate OS</>
                )}
              </motion.button>

              <p className="text-center text-[10px] text-white/18 mt-2.5">
                Your AI supervisor will immediately adopt the updated baseline
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
