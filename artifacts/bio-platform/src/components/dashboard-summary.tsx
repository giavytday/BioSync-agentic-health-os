import { useGetDashboardSummary } from "@workspace/api-client-react";
import { Activity, Heart, Moon, Zap, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

const glassCard =
  "shrink-0 flex flex-col gap-1.5 px-4 py-3.5 min-w-[130px] rounded-2xl" +
  " bg-white/[0.05] backdrop-blur-xl border border-white/[0.08] shadow-xl";

function SkeletonPill() {
  return (
    <div
      className="shrink-0 min-w-[130px] h-[76px] rounded-2xl animate-pulse"
      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}
    />
  );
}

export function DashboardSummary() {
  const { data: summary, isLoading } = useGetDashboardSummary();

  if (isLoading) {
    return (
      <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none">
        {[...Array(5)].map((_, i) => <SkeletonPill key={i} />)}
      </div>
    );
  }

  if (!summary) return null;

  const trendColor =
    summary.trend === "improving"
      ? "text-emerald-400"
      : summary.trend === "stable"
      ? "text-amber-400"
      : "text-rose-400";

  const scoreColor =
    summary.nervousSystemScore >= 70
      ? "text-emerald-400"
      : summary.nervousSystemScore >= 50
      ? "text-cyan-400"
      : summary.nervousSystemScore >= 30
      ? "text-amber-400"
      : "text-rose-400";

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex gap-3 overflow-x-auto pb-1"
      style={{ scrollbarWidth: "none" }}
    >
      {/* System Score */}
      <div className={glassCard}>
        <div className="flex items-center gap-1.5">
          <Zap className="h-3 w-3 text-white/30" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/40">
            System
          </span>
        </div>
        <div className={`text-2xl font-semibold tracking-tight ${scoreColor}`}>
          {summary.nervousSystemScore}
          <span className="text-xs text-white/30 font-normal ml-1">/100</span>
        </div>
        <span className={`text-[10px] font-medium uppercase tracking-wider ${trendColor}`}>
          <TrendingUp className="inline h-2.5 w-2.5 mr-0.5" />
          {summary.trend}
        </span>
      </div>

      {/* NS State */}
      <div className={`${glassCard} min-w-[180px]`}>
        <div className="flex items-center gap-1.5">
          <Activity className="h-3 w-3 text-white/30" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/40">
            State
          </span>
        </div>
        <div className="text-sm font-medium text-cyan-400 leading-snug line-clamp-2">
          {summary.nervousSystemState}
        </div>
      </div>

      {/* HRV */}
      <div className={glassCard}>
        <div className="flex items-center gap-1.5">
          <Heart className="h-3 w-3 text-white/30" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/40">
            7D HRV
          </span>
        </div>
        <div className="text-2xl font-semibold text-white tracking-tight">
          {summary.avgHrv7Days}
          <span className="text-xs text-white/30 font-normal ml-1">ms</span>
        </div>
      </div>

      {/* Sleep */}
      <div className={glassCard}>
        <div className="flex items-center gap-1.5">
          <Moon className="h-3 w-3 text-white/30" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/40">
            7D Sleep
          </span>
        </div>
        <div className="text-2xl font-semibold text-white tracking-tight">
          {summary.avgSleep7Days}
          <span className="text-xs text-white/30 font-normal ml-1">/100</span>
        </div>
      </div>

      {/* Recovery */}
      <div className={glassCard}>
        <div className="flex items-center gap-1.5">
          <Activity className="h-3 w-3 text-white/30" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/40">
            7D Rec.
          </span>
        </div>
        <div className="text-2xl font-semibold text-white tracking-tight">
          {summary.avgRecovery7Days}
          <span className="text-xs text-white/30 font-normal ml-1">/100</span>
        </div>
      </div>
    </motion.div>
  );
}
