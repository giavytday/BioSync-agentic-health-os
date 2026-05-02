import {
  useGetLatestBiometrics,
  useListBiometrics,
  useSimulateBiometrics,
  getGetLatestBiometricsQueryKey,
  getListBiometricsQueryKey,
  getGetDashboardSummaryQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Play, Activity, Thermometer, Brain, HeartPulse, BatteryCharging } from "lucide-react";
import { motion } from "framer-motion";
import { LineChart, Line, ResponsiveContainer, YAxis } from "recharts";
import type { ViewMode } from "@/pages/home";

const glass =
  "rounded-3xl bg-white/[0.05] backdrop-blur-2xl border border-white/[0.08] shadow-2xl overflow-hidden";

type DeviceKey = "OURA" | "APPLE_HEALTH" | "NONE";

const DEVICE_BADGES: Record<
  DeviceKey,
  { label: string; color: string; border: string; glow: string } | null
> = {
  OURA: {
    label: "💍 Oura Ring Active",
    color: "rgba(167,139,250,0.9)",
    border: "rgba(167,139,250,0.3)",
    glow: "rgba(167,139,250,0.15)",
  },
  APPLE_HEALTH: {
    label: "🍎 Apple Health Synced",
    color: "rgba(52,211,153,0.9)",
    border: "rgba(52,211,153,0.3)",
    glow: "rgba(52,211,153,0.12)",
  },
  NONE: null,
};

function VitalChip({
  icon,
  label,
  value,
  unit,
  barValue,
  barColor,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  unit?: string;
  barValue?: number;
  barColor?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1.5">
        <span className="text-white/25">{icon}</span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/35">
          {label}
        </span>
      </div>
      <div className="text-xl font-semibold text-white tracking-tight">
        {value}
        {unit && <span className="text-xs text-white/30 font-normal ml-1">{unit}</span>}
      </div>
      {barValue !== undefined && (
        <div className="h-0.5 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${Math.min(barValue, 100)}%`, background: barColor }}
          />
        </div>
      )}
    </div>
  );
}

function BodyBattery({
  hrv,
  sleep,
  recovery,
  stress,
}: {
  hrv: number;
  sleep: number;
  recovery: number;
  stress: number;
}) {
  const score = Math.round(
    (hrv / 150) * 100 * 0.3 + sleep * 0.3 + recovery * 0.25 + ((10 - stress) / 10) * 100 * 0.15
  );
  const capped = Math.min(Math.max(score, 0), 100);

  const { color, glow, label, message } =
    capped >= 75
      ? {
          color: "rgba(52,211,153,1)",
          glow: "rgba(52,211,153,0.35)",
          label: "Fully Charged",
          message: "You're performing at your peak. Push hard and don't hold back.",
        }
      : capped >= 55
      ? {
          color: "rgba(34,211,238,1)",
          glow: "rgba(34,211,238,0.3)",
          label: "Good to Go",
          message: "Solid energy levels. Stay consistent with your routine today.",
        }
      : capped >= 35
      ? {
          color: "rgba(251,191,36,1)",
          glow: "rgba(251,191,36,0.3)",
          label: "Take it Easy",
          message: "Your system is under stress today. Lighter activity is a smart choice.",
        }
      : {
          color: "rgba(248,113,113,1)",
          glow: "rgba(248,113,113,0.3)",
          label: "Prioritize Recovery",
          message: "Low battery detected. Rest, nutrition, and sleep are your highest priority.",
        };

  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (capped / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-5 py-4">
      <div className="relative w-40 h-40 flex items-center justify-center">
        <svg className="absolute inset-0 -rotate-90" width="160" height="160" viewBox="0 0 160 160">
          <circle cx="80" cy="80" r="54" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="10" />
          <circle
            cx="80" cy="80" r="54" fill="none"
            stroke={color} strokeWidth="10" strokeLinecap="round"
            strokeDasharray={circumference} strokeDashoffset={offset}
            style={{ filter: `drop-shadow(0 0 10px ${glow})`, transition: "stroke-dashoffset 0.8s ease" }}
          />
        </svg>
        <div className="flex flex-col items-center gap-0.5">
          <span
            className="text-4xl font-semibold tracking-tight"
            style={{ color, textShadow: `0 0 20px ${glow}` }}
          >
            {capped}
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-white/35">
            readiness
          </span>
        </div>
      </div>
      <div className="text-center px-4 space-y-2">
        <p className="text-lg font-semibold" style={{ color }}>{label}</p>
        <p className="text-sm text-white/50 leading-relaxed max-w-xs">{message}</p>
      </div>
    </div>
  );
}

export function NervousSystemState({
  viewMode,
  connectedDevice = "NONE",
}: {
  viewMode: ViewMode;
  connectedDevice?: string;
}) {
  const { data: latest, isLoading } = useGetLatestBiometrics();
  const { data: history } = useListBiometrics({ limit: 10 });
  const queryClient = useQueryClient();
  const simulate = useSimulateBiometrics();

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
      <div
        className="h-72 rounded-3xl animate-pulse"
        style={{
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      />
    );
  }

  if (!latest) {
    return (
      <div className={`${glass} p-8 flex flex-col items-center text-center gap-5`}>
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center"
          style={{ background: "rgba(34,211,238,0.1)", border: "1px solid rgba(34,211,238,0.2)" }}
        >
          <Activity className="h-8 w-8 text-cyan-400" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white mb-1">No Biometric Data</h3>
          <p className="text-sm text-white/40 max-w-xs leading-relaxed">
            Simulate a data stream to begin.
          </p>
        </div>
        <button
          onClick={() => handleSimulate("random")}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 min-h-[44px]"
          style={{
            background: "rgba(34,211,238,0.12)",
            border: "1px solid rgba(34,211,238,0.3)",
            color: "rgb(34,211,238)",
          }}
          data-testid="button-simulate-initial"
        >
          <Play className="h-4 w-4" /> Initialize Telemetry
        </button>
      </div>
    );
  }

  const hrvData = history?.map((h) => ({ value: h.hrvScore })).reverse() || [];
  const hrvGlowColor =
    latest.hrvScore >= 60
      ? "rgba(52,211,153,0.9)"
      : latest.hrvScore >= 40
      ? "rgba(251,191,36,0.9)"
      : "rgba(248,113,113,0.9)";

  const deviceKey = (connectedDevice as DeviceKey) in DEVICE_BADGES ? (connectedDevice as DeviceKey) : "NONE";
  const badge = DEVICE_BADGES[deviceKey];

  const simButtons = [
    { label: "High Stress", scenario: "bad_sleep_high_stress" as const, color: "rgba(248,113,113,0.15)", border: "rgba(248,113,113,0.3)", text: "rgb(248,113,113)" },
    { label: "Recovery", scenario: "high_recovery" as const, color: "rgba(52,211,153,0.12)", border: "rgba(52,211,153,0.3)", text: "rgb(52,211,153)" },
    { label: "Moderate", scenario: "moderate" as const, color: "rgba(251,191,36,0.1)", border: "rgba(251,191,36,0.25)", text: "rgb(251,191,36)" },
    { label: "Random", scenario: "random" as const, color: "rgba(255,255,255,0.06)", border: "rgba(255,255,255,0.12)", text: "rgba(255,255,255,0.7)" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className={glass}
    >
      {/* Header */}
      <div
        className="px-5 py-4 flex items-center justify-between"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_6px_rgba(34,211,238,0.8)]" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
            {viewMode === "FLOW" ? "Daily Readiness" : "Live Telemetry"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Device status badge */}
          {badge && (
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full"
              style={{
                background: badge.glow,
                border: `1px solid ${badge.border}`,
              }}
            >
              <div
                className="w-1.5 h-1.5 rounded-full animate-pulse"
                style={{ background: badge.color, boxShadow: `0 0 5px ${badge.color}` }}
              />
              <span
                className="text-[10px] font-semibold"
                style={{ color: badge.color }}
              >
                {badge.label}
              </span>
            </div>
          )}

          <span
            className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full animate-pulse"
            style={{
              background: "rgba(34,211,238,0.08)",
              border: "1px solid rgba(34,211,238,0.2)",
              color: "rgba(34,211,238,0.7)",
            }}
          >
            ACTIVE
          </span>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {viewMode === "FLOW" ? (
          <BodyBattery
            hrv={latest.hrvScore}
            sleep={latest.sleepScore}
            recovery={latest.recoveryScore}
            stress={latest.stressIndex}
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
                <div
                  className="text-[56px] leading-none font-semibold tracking-tight"
                  style={{ color: hrvGlowColor, textShadow: `0 0 24px ${hrvGlowColor}40` }}
                >
                  {latest.hrvScore}
                  <span className="text-xl text-white/25 font-normal ml-2">ms</span>
                </div>
                <div className="h-0.5 rounded-full bg-white/10 mt-3 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min((latest.hrvScore / 150) * 100, 100)}%`,
                      background: hrvGlowColor,
                      boxShadow: `0 0 8px ${hrvGlowColor}60`,
                    }}
                  />
                </div>
              </div>
              <div className="h-16 w-28 opacity-60 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={hrvData}>
                    <YAxis domain={["dataMin - 10", "dataMax + 10"]} hide />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke={hrvGlowColor}
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Vitals grid */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-5">
              <VitalChip
                icon={<BatteryCharging className="h-3.5 w-3.5" />}
                label="Recovery"
                value={latest.recoveryScore}
                unit="/100"
                barValue={latest.recoveryScore}
                barColor="rgba(52,211,153,0.8)"
              />
              <VitalChip
                icon={<Brain className="h-3.5 w-3.5" />}
                label="Stress Index"
                value={latest.stressIndex}
                unit="/10"
                barValue={(latest.stressIndex / 10) * 100}
                barColor="rgba(248,113,113,0.8)"
              />
              <VitalChip
                icon={<Activity className="h-3.5 w-3.5" />}
                label="Resting HR"
                value={latest.restingHeartRate}
                unit="bpm"
              />
              <VitalChip
                icon={<Thermometer className="h-3.5 w-3.5" />}
                label="Glucose"
                value={latest.glucoseLevel}
                unit="mg/dL"
              />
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
              <button
                key={btn.scenario}
                onClick={() => handleSimulate(btn.scenario)}
                disabled={simulate.isPending}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold min-h-[44px] transition-all duration-200 disabled:opacity-50"
                style={{
                  background: btn.color,
                  border: `1px solid ${btn.border}`,
                  color: btn.text,
                }}
                data-testid={`button-sim-${btn.scenario}`}
              >
                {simulate.isPending ? "…" : btn.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
