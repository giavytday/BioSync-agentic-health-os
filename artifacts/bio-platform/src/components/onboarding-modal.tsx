import { useState } from "react";
import { useUpdateUserProfile, getGetUserProfileQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { User, Target, Cpu, Check, Loader2, ChevronRight } from "lucide-react";

type Goal = "PERFORMANCE" | "RECOVERY" | "LONGEVITY";
type Device = "OURA" | "APPLE_HEALTH" | "NONE";

const GOALS: { value: Goal; label: string; emoji: string; desc: string }[] = [
  { value: "PERFORMANCE", emoji: "⚡", label: "Performance", desc: "Push limits, optimize output" },
  { value: "RECOVERY", emoji: "🔄", label: "Recovery", desc: "Repair, restore, rebalance" },
  { value: "LONGEVITY", emoji: "🌿", label: "Longevity", desc: "Sustainable long-term health" },
];

const DEVICES: { value: Device; label: string; icon: string; desc: string }[] = [
  { value: "OURA", icon: "💍", label: "Oura Ring", desc: "Precision ECG-grade HRV tracking" },
  { value: "APPLE_HEALTH", icon: "🍎", label: "Apple Health", desc: "Readiness & recovery focus" },
];

interface OnboardingModalProps {
  onComplete: () => void;
}

export function OnboardingModal({ onComplete }: OnboardingModalProps) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [goal, setGoal] = useState<Goal>("PERFORMANCE");
  const [device, setDevice] = useState<Device>("NONE");
  const [connectingDevice, setConnectingDevice] = useState<Device | null>(null);
  const [connectedDevice, setConnectedDevice] = useState<Device | null>(null);

  const updateProfile = useUpdateUserProfile();
  const queryClient = useQueryClient();

  const handleConnectDevice = (d: Device) => {
    if (connectedDevice === d) return;
    setConnectingDevice(d);
    setTimeout(() => {
      setConnectingDevice(null);
      setConnectedDevice(d);
      setDevice(d);
    }, 1500);
  };

  const handleComplete = () => {
    updateProfile.mutate(
      {
        data: {
          name: name.trim() || "User",
          primaryGoal: goal,
          connectedDevice: device,
          onboardingCompleted: true,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetUserProfileQueryKey() });
          onComplete();
        },
      }
    );
  };

  const steps = [
    { icon: <User className="h-5 w-5" />, label: "Baseline" },
    { icon: <Target className="h-5 w-5" />, label: "Goal" },
    { icon: <Cpu className="h-5 w-5" />, label: "Sync" },
  ];

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-4"
      style={{
        zIndex: 50,
        background: "rgba(0,0,0,0.65)",
        backdropFilter: "blur(32px) saturate(1.2)",
        WebkitBackdropFilter: "blur(32px) saturate(1.2)",
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-sm"
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: "32px",
          boxShadow: "0 32px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div className="px-7 pt-7 pb-5" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center gap-2 mb-4">
            <div
              className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"
              style={{ boxShadow: "0 0 8px rgba(34,211,238,0.8)" }}
            />
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">
              First-Touch Calibration
            </span>
          </div>
          <h2 className="text-xl font-semibold text-white mb-1">Establish N=1 Baseline</h2>
          <p className="text-sm text-white/40 leading-relaxed">
            Personalize your bio-individuality protocol in 3 steps.
          </p>

          {/* Step indicators */}
          <div className="flex items-center gap-2 mt-5">
            {steps.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <div
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all duration-300"
                  style={{
                    background: i === step
                      ? "rgba(34,211,238,0.15)"
                      : i < step
                      ? "rgba(52,211,153,0.12)"
                      : "rgba(255,255,255,0.04)",
                    border: i === step
                      ? "1px solid rgba(34,211,238,0.35)"
                      : i < step
                      ? "1px solid rgba(52,211,153,0.25)"
                      : "1px solid rgba(255,255,255,0.08)",
                    color: i === step
                      ? "rgba(34,211,238,0.9)"
                      : i < step
                      ? "rgba(52,211,153,0.9)"
                      : "rgba(255,255,255,0.25)",
                  }}
                >
                  {i < step ? <Check className="h-3 w-3" /> : s.icon}
                  <span>{s.label}</span>
                </div>
                {i < steps.length - 1 && (
                  <div
                    className="h-px flex-1 transition-all duration-500"
                    style={{ background: i < step ? "rgba(52,211,153,0.3)" : "rgba(255,255,255,0.08)", width: "16px" }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step content */}
        <div className="px-7 py-6" style={{ minHeight: "240px" }}>
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div
                key="step0"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-4"
              >
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/40 block mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name…"
                    className="w-full px-4 py-3.5 text-sm text-white placeholder-white/25 rounded-2xl outline-none transition-all duration-200"
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(255,255,255,0.1)",
                    }}
                    onFocus={(e) => {
                      e.target.style.border = "1px solid rgba(34,211,238,0.4)";
                      e.target.style.boxShadow = "0 0 0 3px rgba(34,211,238,0.08)";
                    }}
                    onBlur={(e) => {
                      e.target.style.border = "1px solid rgba(255,255,255,0.1)";
                      e.target.style.boxShadow = "none";
                    }}
                    autoFocus
                  />
                </div>
                <p className="text-xs text-white/25 leading-relaxed">
                  This is used to personalize your AI supervisor's communication style.
                </p>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-3"
              >
                <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/40 block mb-3">
                  Select Optimization Goal
                </label>
                {GOALS.map((g) => {
                  const active = goal === g.value;
                  return (
                    <button
                      key={g.value}
                      onClick={() => setGoal(g.value)}
                      className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-left transition-all duration-200 min-h-[56px]"
                      style={{
                        background: active ? "rgba(34,211,238,0.1)" : "rgba(255,255,255,0.04)",
                        border: active ? "1px solid rgba(34,211,238,0.35)" : "1px solid rgba(255,255,255,0.08)",
                        boxShadow: active ? "0 0 20px rgba(34,211,238,0.1)" : "none",
                      }}
                    >
                      <span className="text-xl">{g.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white">{g.label}</p>
                        <p className="text-xs text-white/40">{g.desc}</p>
                      </div>
                      {active && <Check className="h-4 w-4 shrink-0 text-cyan-400" />}
                    </button>
                  );
                })}
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-3"
              >
                <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/40 block mb-3">
                  Sync Telemetry Source
                </label>
                {DEVICES.map((d) => {
                  const isConnecting = connectingDevice === d.value;
                  const isConnected = connectedDevice === d.value;
                  return (
                    <button
                      key={d.value}
                      onClick={() => handleConnectDevice(d.value)}
                      disabled={isConnecting}
                      className="w-full flex items-center gap-3 px-4 py-4 rounded-2xl text-left transition-all duration-300 min-h-[64px]"
                      style={{
                        background: isConnected
                          ? "rgba(52,211,153,0.1)"
                          : isConnecting
                          ? "rgba(34,211,238,0.06)"
                          : "rgba(255,255,255,0.04)",
                        border: isConnected
                          ? "1px solid rgba(52,211,153,0.4)"
                          : isConnecting
                          ? "1px solid rgba(34,211,238,0.25)"
                          : "1px solid rgba(255,255,255,0.08)",
                        boxShadow: isConnected ? "0 0 24px rgba(52,211,153,0.15)" : "none",
                      }}
                    >
                      <span className="text-2xl">{d.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white">{d.label}</p>
                        <p className="text-xs text-white/40">
                          {isConnecting
                            ? "Authenticating API…"
                            : isConnected
                            ? "Connected & syncing"
                            : d.desc}
                        </p>
                      </div>
                      <div className="shrink-0">
                        {isConnecting ? (
                          <Loader2 className="h-4 w-4 text-cyan-400 animate-spin" />
                        ) : isConnected ? (
                          <div className="flex items-center gap-1.5">
                            <div
                              className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"
                              style={{ boxShadow: "0 0 6px rgba(52,211,153,0.8)" }}
                            />
                            <Check className="h-4 w-4 text-emerald-400" />
                          </div>
                        ) : (
                          <ChevronRight className="h-4 w-4 text-white/25" />
                        )}
                      </div>
                    </button>
                  );
                })}
                <p className="text-xs text-white/25 leading-relaxed pt-1">
                  No device? You can still use manual simulation controls.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="px-7 pb-7 flex gap-3">
          {step > 0 && (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="px-5 py-3.5 rounded-2xl text-sm font-semibold text-white/50 min-h-[52px] transition-all duration-200"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
            >
              Back
            </button>
          )}

          {step < 2 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-semibold min-h-[52px] transition-all duration-200"
              style={{
                background: "rgba(34,211,238,0.15)",
                border: "1px solid rgba(34,211,238,0.35)",
                color: "rgb(34,211,238)",
                boxShadow: "0 0 20px rgba(34,211,238,0.12)",
              }}
            >
              Continue <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={handleComplete}
              disabled={updateProfile.isPending || !!connectingDevice}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-semibold min-h-[52px] transition-all duration-200 disabled:opacity-50"
              style={{
                background: "linear-gradient(135deg, rgba(34,211,238,0.2), rgba(52,211,153,0.15))",
                border: "1px solid rgba(34,211,238,0.35)",
                color: "rgb(34,211,238)",
                boxShadow: "0 0 24px rgba(34,211,238,0.15)",
              }}
            >
              {updateProfile.isPending ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</>
              ) : (
                <><Check className="h-4 w-4" /> Complete Setup</>
              )}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
