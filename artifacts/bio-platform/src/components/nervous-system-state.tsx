import { useState } from "react";
import {
  useGetLatestBiometrics,
  useListBiometrics,
  useSimulateBiometrics,
  getGetLatestBiometricsQueryKey,
  getListBiometricsQueryKey,
  getGetDashboardSummaryQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Play, Activity, Thermometer, Brain, HeartPulse,
  BatteryCharging, Plus, Check, X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { LineChart, Line, ResponsiveContainer, YAxis } from "recharts";
import type { ViewMode } from "@/pages/home";

const glass =
  "rounded-[32px] overflow-hidden" +
  " bg-white/[0.02] backdrop-blur-2xl" +
  " border border-white/[0.05] [border-top-color:rgba(255,255,255,0.15)]" +
  " shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]";

// ── Device registry ───────────────────────────────────────────────────────────

type DeviceId = "APPLE_HEALTH" | "OURA" | "WHOOP" | "FITBIT" | "GARMIN";

type DeviceDef = {
  id: DeviceId;
  name: string;
  subtitle: string;
  emoji: string;
  badgeLabel: string;
  color: string;
  border: string;
  glow: string;
};

const DEVICES: DeviceDef[] = [
  {
    id: "APPLE_HEALTH",
    name: "Apple Health",
    subtitle: "HRV, Sleep, Activity, Heart Rate",
    emoji: "🍎",
    badgeLabel: "Apple Health Synced",
    color: "rgba(52,211,153,0.95)",
    border: "rgba(52,211,153,0.3)",
    glow: "rgba(52,211,153,0.12)",
  },
  {
    id: "OURA",
    name: "Oura Ring",
    subtitle: "HRV, Sleep, Temperature",
    emoji: "💍",
    badgeLabel: "Oura Ring Active",
    color: "rgba(167,139,250,0.95)",
    border: "rgba(167,139,250,0.3)",
    glow: "rgba(167,139,250,0.12)",
  },
  {
    id: "WHOOP",
    name: "Whoop 4.0",
    subtitle: "Strain, Recovery, Sleep",
    emoji: "⌚",
    badgeLabel: "Whoop 4.0 Active",
    color: "rgba(248,113,113,0.95)",
    border: "rgba(248,113,113,0.3)",
    glow: "rgba(248,113,113,0.12)",
  },
  {
    id: "FITBIT",
    name: "Fitbit",
    subtitle: "Steps, Heart Rate, Sleep Stages",
    emoji: "📱",
    badgeLabel: "Fitbit Synced",
    color: "rgba(34,211,238,0.95)",
    border: "rgba(34,211,238,0.3)",
    glow: "rgba(34,211,238,0.12)",
  },
  {
    id: "GARMIN",
    name: "Garmin",
    subtitle: "Body Battery, VO₂ Max",
    emoji: "🏃",
    badgeLabel: "Garmin Connected",
    color: "rgba(251,191,36,0.95)",
    border: "rgba(251,191,36,0.3)",
    glow: "rgba(251,191,36,0.12)",
  },
];

const deviceById = (id: string): DeviceDef =>
  DEVICES.find((d) => d.id === id) ?? DEVICES[0];

// ── Device integration modal ──────────────────────────────────────────────────

function DeviceModal({
  activeId,
  onConnect,
  onClose,
}: {
  activeId: DeviceId;
  onConnect: (id: DeviceId) => void;
  onClose: () => void;
}) {
  const [authenticating, setAuthenticating] = useState<DeviceId | null>(null);

  const handleSelect = (device: DeviceDef) => {
    if (device.id === activeId || authenticating) return;
    setAuthenticating(device.id);
    setTimeout(() => {
      onConnect(device.id);
      onClose();
      setAuthenticating(null);
    }, 1100);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="fixed inset-0 flex items-center justify-center px-4"
      style={{ zIndex: 80, background: "rgba(0,0,0,0.82)", backdropFilter: "blur(40px) saturate(1.4)", WebkitBackdropFilter: "blur(40px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-sm"
        style={{
          background: "rgba(255,255,255,0.05)",
          backdropFilter: "blur(48px) saturate(1.3)",
          WebkitBackdropFilter: "blur(48px)",
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: "32px",
          boxShadow: "0 32px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)",
          padding: "28px",
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-white tracking-tight">
              Connect Integrations
            </h2>
            <p className="text-sm text-white/40 mt-1">
              Select your primary biometric source.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 hover:bg-white/15 mt-0.5"
            style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)" }}
          >
            <X className="h-4 w-4 text-white/60" />
          </button>
        </div>

        {/* Device list */}
        <div className="space-y-2.5">
          {DEVICES.map((device) => {
            const isActive = device.id === activeId;
            const isAuthing = authenticating === device.id;

            return (
              <motion.button
                key={device.id}
                onClick={() => handleSelect(device)}
                whileTap={!isActive && !authenticating ? { scale: 0.98 } : {}}
                className="w-full flex items-center justify-between gap-4 p-4 rounded-2xl text-left transition-all duration-200"
                style={{
                  background: isActive
                    ? `${device.glow}`
                    : isAuthing
                    ? "rgba(255,255,255,0.08)"
                    : "rgba(255,255,255,0.04)",
                  border: isActive
                    ? `1px solid ${device.border}`
                    : isAuthing
                    ? "1px solid rgba(255,255,255,0.15)"
                    : "1px solid rgba(255,255,255,0.07)",
                  boxShadow: isActive ? `0 0 24px ${device.glow}` : "none",
                  cursor: isActive ? "default" : "pointer",
                }}
              >
                <div className="flex items-center gap-3.5">
                  {/* Device icon */}
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-lg"
                    style={{
                      background: isActive
                        ? `color-mix(in srgb, ${device.color} 18%, transparent)`
                        : "rgba(255,255,255,0.07)",
                      border: isActive
                        ? `1px solid ${device.border}`
                        : "1px solid rgba(255,255,255,0.1)",
                    }}
                  >
                    {device.emoji}
                  </div>
                  <div>
                    <p
                      className="text-sm font-semibold leading-tight"
                      style={{ color: isActive ? device.color : "rgba(255,255,255,0.88)" }}
                    >
                      {device.name}
                    </p>
                    <p className="text-[11px] text-white/35 mt-0.5">
                      {device.subtitle}
                    </p>
                  </div>
                </div>

                {/* Status indicator */}
                <div className="shrink-0">
                  {isActive ? (
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center"
                      style={{ background: device.border, boxShadow: `0 0 10px ${device.glow}` }}
                    >
                      <Check className="h-3.5 w-3.5" style={{ color: device.color }} />
                    </div>
                  ) : isAuthing ? (
                    <div className="flex items-center gap-1.5">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                        className="w-4 h-4 rounded-full border-2 border-white/15 border-t-white/60"
                      />
                      <span className="text-[10px] text-white/45 font-semibold">
                        Auth…
                      </span>
                    </div>
                  ) : (
                    <span
                      className="text-[10px] font-semibold px-2.5 py-1 rounded-full"
                      style={{
                        background: "rgba(255,255,255,0.07)",
                        border: "1px solid rgba(255,255,255,0.12)",
                        color: "rgba(255,255,255,0.45)",
                      }}
                    >
                      Connect
                    </span>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Footer note */}
        <p className="text-[10px] text-white/20 text-center mt-5 leading-relaxed">
          Switching devices re-syncs all biometric data sources.
        </p>
      </motion.div>
    </motion.div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function VitalChip({
  icon, label, value, unit, barValue, barColor,
}: {
  icon: React.ReactNode; label: string; value: string | number;
  unit?: string; barValue?: number; barColor?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1.5">
        <span className="text-white/40">{icon}</span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/60">{label}</span>
      </div>
      <div className="text-xl font-semibold text-white tracking-tight"
        style={{ textShadow: barColor ? `0 0 12px ${barColor}55` : "0 0 10px rgba(255,255,255,0.15)" }}>
        {value}
        {unit && <span className="text-xs text-white/30 font-normal ml-1">{unit}</span>}
      </div>
      {barValue !== undefined && (
        <div className="h-0.5 rounded-full bg-white/10 overflow-hidden">
          <div className="h-full rounded-full transition-all duration-700"
            style={{ width: `${Math.min(barValue, 100)}%`, background: barColor }} />
        </div>
      )}
    </div>
  );
}

function BodyBattery({ hrv, sleep, recovery, stress }: {
  hrv: number; sleep: number; recovery: number; stress: number;
}) {
  const score = Math.round(
    (hrv / 150) * 100 * 0.3 + sleep * 0.3 + recovery * 0.25 + ((10 - stress) / 10) * 100 * 0.15
  );
  const capped = Math.min(Math.max(score, 0), 100);

  const { color, glow, label, message } =
    capped >= 75 ? {
      color: "rgba(52,211,153,1)", glow: "rgba(52,211,153,0.4)",
      label: "Fully Charged",
      message: "You're at peak readiness today. Now is the time to push hard.",
    } : capped >= 55 ? {
      color: "rgba(34,211,238,1)", glow: "rgba(34,211,238,0.35)",
      label: "Good to Go",
      message: "Solid energy levels. Stay on track with your routine today.",
    } : capped >= 35 ? {
      color: "rgba(251,191,36,1)", glow: "rgba(251,191,36,0.35)",
      label: "Take it Easy",
      message: "Your body is asking for a break today. We've lightened your schedule.",
    } : {
      color: "rgba(248,113,113,1)", glow: "rgba(248,113,113,0.35)",
      label: "Prioritize Recovery",
      message: "Rest is your highest priority. We've cleared your day for recovery.",
    };

  // Larger ring for FLOW's hero display
  const R = 68;
  const SIZE = 200;
  const CX = SIZE / 2;
  const circumference = 2 * Math.PI * R;
  const offset = circumference - (capped / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-6 py-6">
      {/* Ring */}
      <div className="relative flex items-center justify-center" style={{ width: SIZE, height: SIZE }}>
        {/* Ambient glow behind ring */}
        <div className="absolute inset-0 rounded-full"
          style={{ background: `radial-gradient(circle, ${glow} 0%, transparent 70%)`, opacity: 0.5 }} />
        <svg className="absolute inset-0 -rotate-90" width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
          {/* Track */}
          <circle cx={CX} cy={CX} r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="11" />
          {/* Fill */}
          <circle cx={CX} cy={CX} r={R} fill="none"
            stroke={color} strokeWidth="11" strokeLinecap="round"
            strokeDasharray={circumference} strokeDashoffset={offset}
            style={{ filter: `drop-shadow(0 0 14px ${glow})`, transition: "stroke-dashoffset 1s cubic-bezier(0.16,1,0.3,1)" }}
          />
        </svg>
        {/* Inner text */}
        <div className="flex flex-col items-center gap-1 z-10">
          <span className="text-5xl font-semibold tracking-tight leading-none"
            style={{ color, textShadow: `0 0 28px ${glow}` }}>
            {capped}<span className="text-2xl font-light" style={{ color: `${color}aa` }}>%</span>
          </span>
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/30">
            readiness
          </span>
        </div>
      </div>

      {/* Message */}
      <div className="text-center px-6 space-y-3 max-w-xs">
        <p className="text-xl font-semibold leading-tight" style={{ color }}>{label}</p>
        <p className="text-base font-light text-white/55 leading-relaxed">{message}</p>
      </div>
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

export function NervousSystemState({
  viewMode,
  connectedDevice = "APPLE_HEALTH",
}: {
  viewMode: ViewMode;
  connectedDevice?: string;
}) {
  const { data: latest, isLoading } = useGetLatestBiometrics();
  const { data: history } = useListBiometrics({ limit: 10 });
  const queryClient = useQueryClient();
  const simulate = useSimulateBiometrics();

  // Internal device state (seeded from prop / server profile)
  const initialId: DeviceId =
    (DEVICES.find((d) => d.id === connectedDevice)?.id as DeviceId) ?? "APPLE_HEALTH";
  const [activeDeviceId, setActiveDeviceId] = useState<DeviceId>(initialId);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const activeDevice = deviceById(activeDeviceId);

  const handleSimulate = (
    scenario: "bad_sleep_high_stress" | "high_recovery" | "moderate" | "random"
  ) => {
    simulate.mutate(
      { data: { scenario } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetLatestBiometricsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListBiometricsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="h-72 rounded-3xl animate-pulse"
        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }} />
    );
  }

  if (!latest) {
    return (
      <div className={`${glass} p-8 flex flex-col items-center text-center gap-5`}>
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
          style={{ background: "rgba(34,211,238,0.1)", border: "1px solid rgba(34,211,238,0.2)" }}>
          <Activity className="h-8 w-8 text-cyan-400" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white mb-1">No Biometric Data</h3>
          <p className="text-sm text-white/40 max-w-xs leading-relaxed">Simulate a data stream to begin.</p>
        </div>
        <button onClick={() => handleSimulate("random")}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 min-h-[44px]"
          style={{ background: "rgba(34,211,238,0.12)", border: "1px solid rgba(34,211,238,0.3)", color: "rgb(34,211,238)" }}
          data-testid="button-simulate-initial">
          <Play className="h-4 w-4" /> Initialize Telemetry
        </button>
      </div>
    );
  }

  const hrvData = history?.map((h) => ({ value: h.hrvScore })).reverse() || [];
  const hrvGlowColor =
    latest.hrvScore >= 60 ? "rgba(52,211,153,0.9)"
    : latest.hrvScore >= 40 ? "rgba(251,191,36,0.9)"
    : "rgba(248,113,113,0.9)";

  const simButtons = [
    { label: "High Stress", scenario: "bad_sleep_high_stress" as const, color: "rgba(248,113,113,0.15)", border: "rgba(248,113,113,0.3)", text: "rgb(248,113,113)" },
    { label: "Recovery",    scenario: "high_recovery" as const,         color: "rgba(52,211,153,0.12)", border: "rgba(52,211,153,0.3)",  text: "rgb(52,211,153)"  },
    { label: "Moderate",    scenario: "moderate" as const,              color: "rgba(251,191,36,0.1)",  border: "rgba(251,191,36,0.25)", text: "rgb(251,191,36)"  },
    { label: "Random",      scenario: "random" as const,                color: "rgba(255,255,255,0.06)",border: "rgba(255,255,255,0.12)",text: "rgba(255,255,255,0.7)" },
  ];

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className={glass}
      >
        {/* ── Header ── */}
        <div className="px-5 py-4 flex items-center justify-between"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_6px_rgba(34,211,238,0.8)]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
              {viewMode === "FLOW" ? "Daily Readiness" : "Live Telemetry"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Dynamic device badge */}
            <motion.div
              key={activeDeviceId}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full"
              style={{
                background: `color-mix(in srgb, ${activeDevice.glow} 80%, rgba(255,255,255,0.08))`,
                backdropFilter: "blur(16px) saturate(1.3)",
                WebkitBackdropFilter: "blur(16px)",
                border: `1px solid ${activeDevice.border}`,
                boxShadow: `inset 0 1px 0 rgba(255,255,255,0.1), 0 0 16px ${activeDevice.glow}`,
              }}
            >
              <div className="w-1.5 h-1.5 rounded-full animate-pulse"
                style={{ background: activeDevice.color, boxShadow: `0 0 5px ${activeDevice.color}` }} />
              <span className="text-[10px] font-semibold" style={{ color: activeDevice.color }}>
                {activeDevice.emoji} {activeDevice.badgeLabel}
              </span>
            </motion.div>

            {/* + connect button */}
            <motion.button
              onClick={() => setIsModalOpen(true)}
              whileTap={{ scale: 0.9 }}
              className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.14)",
              }}
              title="Connect a device"
            >
              <Plus className="h-3.5 w-3.5 text-white/60" />
            </motion.button>

            <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full animate-pulse"
              style={{ background: "rgba(34,211,238,0.08)", border: "1px solid rgba(34,211,238,0.2)", color: "rgba(34,211,238,0.7)" }}>
              ACTIVE
            </span>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="p-5 space-y-6">
          {viewMode === "FLOW" ? (
            <BodyBattery
              hrv={latest.hrvScore} sleep={latest.sleepScore}
              recovery={latest.recoveryScore} stress={latest.stressIndex}
            />
          ) : (
            <>
              {/* HRV Hero */}
              <div className="flex items-end justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-1.5 mb-2">
                    <HeartPulse className="h-3.5 w-3.5 text-white/30" />
                    <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/35">
                      Heart Rate Variability
                    </span>
                  </div>
                  <div className="text-[56px] leading-none font-semibold tracking-tight"
                    style={{ color: hrvGlowColor, textShadow: `0 0 24px ${hrvGlowColor}40` }}>
                    {latest.hrvScore}
                    <span className="text-xl text-white/25 font-normal ml-2">ms</span>
                  </div>
                  <div className="h-0.5 rounded-full bg-white/10 mt-3 overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${Math.min((latest.hrvScore / 150) * 100, 100)}%`, background: hrvGlowColor, boxShadow: `0 0 8px ${hrvGlowColor}60` }} />
                  </div>
                </div>
                <div className="h-16 w-28 opacity-60 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={hrvData}>
                      <YAxis domain={["dataMin - 10", "dataMax + 10"]} hide />
                      <Line type="monotone" dataKey="value" stroke={hrvGlowColor}
                        strokeWidth={2} dot={false} isAnimationActive={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Vitals grid */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                <VitalChip icon={<BatteryCharging className="h-3.5 w-3.5" />} label="Recovery"
                  value={latest.recoveryScore} unit="/100" barValue={latest.recoveryScore} barColor="rgba(52,211,153,0.8)" />
                <VitalChip icon={<Brain className="h-3.5 w-3.5" />} label="Stress Index"
                  value={latest.stressIndex} unit="/10" barValue={(latest.stressIndex / 10) * 100} barColor="rgba(248,113,113,0.8)" />
                <VitalChip icon={<Activity className="h-3.5 w-3.5" />} label="Resting HR"
                  value={latest.restingHeartRate} unit="bpm" />
                <VitalChip icon={<Thermometer className="h-3.5 w-3.5" />} label="Glucose"
                  value={latest.glucoseLevel} unit="mg/dL" />
              </div>
            </>
          )}

          {/* Simulation controls */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/25 mb-3">
              Simulation Controls
            </p>
            <div className="flex flex-wrap gap-2">
              {simButtons.map((btn) => (
                <button key={btn.scenario} onClick={() => handleSimulate(btn.scenario)}
                  disabled={simulate.isPending}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold min-h-[44px] transition-all duration-200 disabled:opacity-50"
                  style={{ background: btn.color, border: `1px solid ${btn.border}`, color: btn.text }}
                  data-testid={`button-sim-${btn.scenario}`}>
                  {simulate.isPending ? "…" : btn.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Device Integration Modal ── */}
      <AnimatePresence>
        {isModalOpen && (
          <DeviceModal
            activeId={activeDeviceId}
            onConnect={(id) => setActiveDeviceId(id)}
            onClose={() => setIsModalOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
