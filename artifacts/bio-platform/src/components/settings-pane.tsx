import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, Zap, Check, ChevronDown, Cpu, Link2, Link2Off } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetUserProfileQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import type { UserProfile } from "@workspace/api-client-react";

// ── Constants: Profile ────────────────────────────────────────────────────────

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

// ── Constants: Integrations ───────────────────────────────────────────────────

type DeviceAction = { dir: "read" | "write"; label: string };

type EcosystemDevice = {
  id:          string;
  name:        string;
  subtitle:    string;
  icon:        string;
  defaultConn: boolean;
  actions:     DeviceAction[];
};

const DEVICES: EcosystemDevice[] = [
  {
    id: "oura",
    name: "Oura Ring",
    subtitle: "HRV & Sleep Architecture",
    icon: "💍",
    defaultConn: false,
    actions: [
      { dir: "read",  label: "Pulled latest N=1 telemetry (4 mins ago)." },
      { dir: "read",  label: "HRV baseline: 68 ms — within optimal range." },
    ],
  },
  {
    id: "apple",
    name: "Apple Health",
    subtitle: "Activity & Vitals Bridge",
    icon: "🍎",
    defaultConn: true,
    actions: [
      { dir: "read",  label: "Steps, VO₂ max & heart rate synced." },
      { dir: "read",  label: "Resting HR: 52 bpm — last updated 9 mins ago." },
    ],
  },
  {
    id: "eightsleep",
    name: "Eight Sleep",
    subtitle: "Thermoregulation Control",
    icon: "🛏️",
    defaultConn: false,
    actions: [
      { dir: "write", label: "Temperature down-regulated -2° for CNS recovery (Last Night)." },
      { dir: "read",  label: "Sleep score: 84 — REM duration above baseline." },
    ],
  },
  {
    id: "dexcom",
    name: "Dexcom CGM",
    subtitle: "Continuous Glucose Monitor",
    icon: "📡",
    defaultConn: false,
    actions: [
      { dir: "read",  label: "Continuous glucose baseline monitored." },
      { dir: "read",  label: "Post-workout glucose: 98 mg/dL — stable." },
    ],
  },
];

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

// ── EcosystemCard ─────────────────────────────────────────────────────────────

function EcosystemCard({ device }: { device: EcosystemDevice }) {
  const [connected,     setConnected]     = useState(device.defaultConn);
  const [expanded,      setExpanded]      = useState(device.defaultConn);
  const [token,         setToken]         = useState("");
  const [authenticating, setAuthenticating] = useState(false);

  const handleExpand = () => {
    if (connected) {
      setExpanded((v) => !v);
    } else {
      setExpanded((v) => !v);
    }
  };

  const handleAuth = () => {
    if (!token.trim()) return;
    setAuthenticating(true);
    setTimeout(() => {
      setAuthenticating(false);
      setConnected(true);
    }, 1500);
  };

  const handleRevoke = () => {
    setConnected(false);
    setToken("");
    setExpanded(false);
  };

  return (
    <motion.div
      layout
      className="rounded-2xl overflow-hidden border transition-colors duration-300"
      style={{
        background:           connected
          ? "linear-gradient(135deg, rgba(52,211,153,0.05), rgba(34,211,238,0.03))"
          : "rgba(255,255,255,0.03)",
        borderColor:          connected ? "rgba(52,211,153,0.2)" : "rgba(255,255,255,0.07)",
        backdropFilter:       "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        boxShadow:            connected ? "0 4px 24px rgba(52,211,153,0.06)" : "none",
      }}
    >
      {/* Card header row */}
      <button
        onClick={handleExpand}
        className="w-full flex items-center gap-3.5 px-4 py-4 text-left"
      >
        {/* Device icon */}
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-xl"
          style={{
            background: connected ? "rgba(52,211,153,0.1)" : "rgba(255,255,255,0.05)",
            border:     connected ? "1px solid rgba(52,211,153,0.25)" : "1px solid rgba(255,255,255,0.08)",
            boxShadow:  connected ? "0 0 14px rgba(52,211,153,0.15)" : "none",
          }}
        >
          {device.icon}
        </div>

        {/* Name + subtitle */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white/90 leading-tight">{device.name}</p>
          <p className="text-[10px] text-white/35 mt-0.5 font-medium tracking-wide">
            {device.subtitle}
          </p>
        </div>

        {/* Status badge + chevron */}
        <div className="flex items-center gap-2.5 shrink-0">
          {connected ? (
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl"
              style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.3)" }}
            >
              <div
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: "rgb(52,211,153)", boxShadow: "0 0 6px rgba(52,211,153,0.8)" }}
              />
              <span className="text-[10px] font-bold text-emerald-400">Synced</span>
            </div>
          ) : (
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
            >
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.25)" }} />
              <span className="text-[10px] font-bold text-white/30">Not Connected</span>
            </div>
          )}

          <motion.div
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <ChevronDown className="h-3.5 w-3.5 text-white/20" />
          </motion.div>
        </div>
      </button>

      {/* Expandable content */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="body"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{   opacity: 0, height: 0      }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div
              className="px-4 pb-4"
              style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
            >
              {!connected ? (
                /* ── Auth panel ── */
                <div className="pt-4 space-y-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/30 flex items-center gap-1.5">
                    <Link2 className="h-3 w-3" /> API Authentication
                  </p>

                  <div className="relative">
                    <input
                      type="password"
                      value={token}
                      onChange={(e) => setToken(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") handleAuth(); }}
                      placeholder="Paste Personal Access Token (API Key)"
                      className="w-full px-4 py-2.5 rounded-xl text-sm text-white/80 placeholder:text-white/20 outline-none transition-all duration-200"
                      style={{
                        background:    "rgba(0,0,0,0.25)",
                        border:        "1px solid rgba(255,255,255,0.1)",
                        backdropFilter: "blur(8px)",
                        fontFamily:    token ? "monospace" : "inherit",
                        letterSpacing: token ? "0.08em"    : "inherit",
                      }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(34,211,238,0.35)"; e.currentTarget.style.boxShadow = "0 0 0 2px rgba(34,211,238,0.06)"; }}
                      onBlur={(e)  => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";  e.currentTarget.style.boxShadow = "none"; }}
                    />
                  </div>

                  <motion.button
                    onClick={handleAuth}
                    disabled={authenticating || !token.trim()}
                    whileTap={{ scale: 0.97 }}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold transition-all duration-300 min-h-[44px] disabled:cursor-not-allowed"
                    style={{
                      background: authenticating
                        ? "rgba(34,211,238,0.05)"
                        : !token.trim()
                        ? "rgba(255,255,255,0.04)"
                        : "linear-gradient(135deg, rgba(34,211,238,0.18), rgba(52,211,153,0.12))",
                      border: authenticating || !token.trim()
                        ? "1px solid rgba(255,255,255,0.08)"
                        : "1px solid rgba(34,211,238,0.38)",
                      color: authenticating
                        ? "rgba(34,211,238,0.5)"
                        : !token.trim()
                        ? "rgba(255,255,255,0.2)"
                        : "rgba(34,211,238,0.95)",
                      boxShadow: !authenticating && token.trim()
                        ? "0 0 24px rgba(34,211,238,0.14)"
                        : "none",
                    }}
                  >
                    {authenticating ? (
                      <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Validating Token…</>
                    ) : (
                      <>Authenticate <span className="text-base leading-none">→</span></>
                    )}
                  </motion.button>
                </div>
              ) : (
                /* ── Active Ecosystem Actions ── */
                <div className="pt-4 space-y-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/30 flex items-center gap-1.5">
                    <Cpu className="h-3 w-3" /> Active Ecosystem Actions
                  </p>

                  <div
                    className="rounded-xl p-3 space-y-2.5"
                    style={{ background: "rgba(0,0,0,0.15)", border: "1px solid rgba(255,255,255,0.06)" }}
                  >
                    {device.actions.map((action, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <span
                          className="text-[10px] font-bold px-1.5 py-0.5 rounded-md shrink-0 mt-0.5"
                          style={
                            action.dir === "write"
                              ? { background: "rgba(167,139,250,0.12)", color: "rgba(167,139,250,0.85)", border: "1px solid rgba(167,139,250,0.2)" }
                              : { background: "rgba(34,211,238,0.08)",  color: "rgba(34,211,238,0.7)",   border: "1px solid rgba(34,211,238,0.15)" }
                          }
                        >
                          {action.dir === "write" ? "⬆ WRITE" : "⬇ READ"}
                        </span>
                        <p className="text-xs text-white/55 leading-relaxed">{action.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Revoke access */}
                  <button
                    onClick={handleRevoke}
                    className="flex items-center gap-1.5 text-[10px] font-semibold text-white/25 hover:text-red-400/70 transition-colors duration-200"
                  >
                    <Link2Off className="h-3 w-3" /> Revoke Access
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ── IntegrationsHub ───────────────────────────────────────────────────────────

function IntegrationsHub() {
  return (
    <div className="space-y-8">
      {/* Ambient description */}
      <div
        className="rounded-2xl px-4 py-4 flex items-start gap-3.5"
        style={{
          background:   "linear-gradient(135deg, rgba(167,139,250,0.06), rgba(34,211,238,0.03))",
          borderTop:    "1px solid rgba(167,139,250,0.25)",
          borderLeft:   "1px solid rgba(167,139,250,0.08)",
          borderRight:  "1px solid rgba(167,139,250,0.08)",
          borderBottom: "1px solid rgba(167,139,250,0.05)",
          boxShadow:    "0 4px 20px rgba(0,0,0,0.25)",
        }}
      >
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
          style={{ background: "rgba(167,139,250,0.14)", border: "1px solid rgba(167,139,250,0.3)" }}
        >
          <Cpu className="h-4 w-4 text-purple-300" />
        </div>
        <div>
          <p className="text-xs font-semibold text-white/75 leading-snug">Ecosystem Integrations</p>
          <p className="text-[10px] text-white/35 mt-0.5 leading-relaxed">
            Connect hardware via API keys. BioSync reads telemetry and issues agentic
            write commands to close the adaptation loop.
          </p>
        </div>
      </div>

      {/* Device stack */}
      <Section title="Connected Hardware">
        <div className="space-y-2.5">
          {DEVICES.map((device) => (
            <EcosystemCard key={device.id} device={device} />
          ))}
        </div>
      </Section>

      {/* Security note */}
      <p className="text-center text-[9px] text-white/18 leading-relaxed pb-2">
        Tokens are stored locally and never transmitted to BioSync servers.
        <br />All API calls originate from your device only.
      </p>
    </div>
  );
}

// ── Types ─────────────────────────────────────────────────────────────────────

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

type SettingsTab = "profile" | "integrations";

// ── Main component ─────────────────────────────────────────────────────────────

export function SettingsPane({ isOpen, onClose, profile }: SettingsPaneProps) {
  const queryClient = useQueryClient();
  const { toast }   = useToast();
  const [isSaving,        setIsSaving]        = useState(false);
  const [activeSettingsTab, setActiveSettingsTab] = useState<SettingsTab>("profile");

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

  const TABS: { id: SettingsTab; label: string }[] = [
    { id: "profile",      label: "N=1 Profile"  },
    { id: "integrations", label: "Integrations" },
  ];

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
              zIndex:               200,
              background:           "rgba(12,14,26,0.92)",
              backdropFilter:       "blur(48px) saturate(1.6)",
              WebkitBackdropFilter: "blur(48px) saturate(1.6)",
              borderLeft:           "1px solid rgba(255,255,255,0.1)",
              boxShadow:            "-24px 0 80px rgba(0,0,0,0.55)",
            }}
          >
            {/* Ambient top accent — shifts colour by tab */}
            <div
              className="absolute top-0 left-0 right-0 h-[200px] pointer-events-none transition-all duration-500"
              style={{
                background: activeSettingsTab === "profile"
                  ? "linear-gradient(180deg, rgba(34,211,238,0.05) 0%, transparent 100%)"
                  : "linear-gradient(180deg, rgba(167,139,250,0.07) 0%, transparent 100%)",
              }}
            />

            {/* ── Header ── */}
            <div
              className="relative flex items-center justify-between px-6 pt-7 pb-5 shrink-0"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-2 h-2 rounded-full transition-all duration-400"
                  style={
                    activeSettingsTab === "profile"
                      ? { background: "rgba(34,211,238,0.9)",   boxShadow: "0 0 8px rgba(34,211,238,0.8)"   }
                      : { background: "rgba(167,139,250,0.9)",  boxShadow: "0 0 8px rgba(167,139,250,0.8)" }
                  }
                />
                <div>
                  <h2 className="text-base font-semibold text-white leading-tight">
                    Command Center
                  </h2>
                  <p className="text-[10px] text-white/30 mt-0.5">
                    {activeSettingsTab === "profile"
                      ? "Recalibrate your AI health protocols"
                      : "Manage hardware integrations"}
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

            {/* ── Tab segmented control ── */}
            <div className="relative px-6 pt-4 pb-0 shrink-0">
              <div
                className="flex p-1 rounded-2xl gap-1"
                style={{
                  background:    "rgba(255,255,255,0.04)",
                  border:        "1px solid rgba(255,255,255,0.08)",
                  backdropFilter: "blur(12px)",
                }}
              >
                {TABS.map((tab) => {
                  const active = activeSettingsTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveSettingsTab(tab.id)}
                      className="relative flex-1 py-2.5 rounded-xl text-xs font-bold transition-all duration-250"
                      style={{
                        color: active
                          ? tab.id === "profile" ? "rgba(34,211,238,0.95)" : "rgba(167,139,250,0.95)"
                          : "rgba(255,255,255,0.3)",
                      }}
                    >
                      {active && (
                        <motion.div
                          layoutId="tab-pill"
                          className="absolute inset-0 rounded-xl"
                          style={{
                            background: tab.id === "profile"
                              ? "linear-gradient(135deg, rgba(34,211,238,0.16), rgba(52,211,153,0.1))"
                              : "linear-gradient(135deg, rgba(167,139,250,0.18), rgba(34,211,238,0.08))",
                            border: tab.id === "profile"
                              ? "1px solid rgba(34,211,238,0.3)"
                              : "1px solid rgba(167,139,250,0.35)",
                            boxShadow: tab.id === "profile"
                              ? "0 0 16px rgba(34,211,238,0.1), inset 0 1px 0 rgba(255,255,255,0.06)"
                              : "0 0 16px rgba(167,139,250,0.12), inset 0 1px 0 rgba(255,255,255,0.06)",
                          }}
                          transition={{ type: "spring", damping: 28, stiffness: 320, mass: 0.6 }}
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ── Scrollable body ── */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSettingsTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{   opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="flex-1 overflow-y-auto px-6 py-6 space-y-8"
              >
                {activeSettingsTab === "integrations" ? (
                  <IntegrationsHub />
                ) : (
                  <>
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
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            {/* ── Sticky footer — only shown on Profile tab ── */}
            <AnimatePresence>
              {activeSettingsTab === "profile" && (
                <motion.div
                  key="save-footer"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 16 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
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
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
