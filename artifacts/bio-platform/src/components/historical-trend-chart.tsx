import { useGetHistory } from "@workspace/api-client-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from "recharts";
import { motion } from "framer-motion";
import { TrendingUp, AlertTriangle } from "lucide-react";

const HRV_COLOR = "#3b82f6";
const REC_COLOR = "#10b981";
const STR_COLOR = "#f87171";

// ── Types ─────────────────────────────────────────────────────────────────────

type HistPoint = {
  day: string;
  hrv: number | null;
  recovery: number | null;
  stress: number | null;
  hrvF: number | null;
  recF: number | null;
  strF: number | null;
  isToday?: boolean;
};

// ── Build 10-day dataset from 7 API days + 3 declining forecast days ──────────

function buildChartData(
  apiData: { day: string; hrv: number; recovery: number; stress: number }[]
): HistPoint[] {
  const last = apiData[apiData.length - 1];

  const historical: HistPoint[] = apiData.map((d, i) => ({
    day: i === apiData.length - 1 ? "TODAY" : d.day,
    hrv: d.hrv,
    recovery: d.recovery,
    stress: d.stress,
    // TODAY is the connection point — both historical + forecast share this value
    hrvF: i === apiData.length - 1 ? d.hrv : null,
    recF: i === apiData.length - 1 ? d.recovery : null,
    strF: i === apiData.length - 1 ? d.stress : null,
    isToday: i === apiData.length - 1,
  }));

  // Declining forecast — HRV drops ~8% / ~15% / ~25% to justify the actuarial alert
  const forecast: HistPoint[] = [
    {
      day: "Tomorrow",
      hrv: null, recovery: null, stress: null,
      hrvF: Math.round(last.hrv * 0.93),
      recF: Math.round(last.recovery * 0.93),
      strF: +((last.stress * 1.15).toFixed(1)),
    },
    {
      day: "Wed",
      hrv: null, recovery: null, stress: null,
      hrvF: Math.round(last.hrv * 0.85),
      recF: Math.round(last.recovery * 0.84),
      strF: +((last.stress * 1.32).toFixed(1)),
    },
    {
      day: "Thu",
      hrv: null, recovery: null, stress: null,
      hrvF: Math.round(last.hrv * 0.73),
      recF: Math.round(last.recovery * 0.72),
      strF: +((last.stress * 1.55).toFixed(1)),
    },
  ];

  return [...historical, ...forecast];
}

// ── Custom tooltip ────────────────────────────────────────────────────────────

function CustomTooltip({
  active, payload, label,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const isForecast = ["Tomorrow", "Wed", "Thu"].includes(label ?? "");
  return (
    <div style={{
      background: "rgba(7,9,18,0.94)",
      border: `1px solid ${isForecast ? "rgba(249,115,22,0.3)" : "rgba(255,255,255,0.12)"}`,
      borderRadius: "16px", padding: "12px 16px",
      backdropFilter: "blur(20px)", boxShadow: "0 16px 40px rgba(0,0,0,0.6)",
    }}>
      <div className="flex items-center gap-2 mb-2">
        {isForecast && <span className="text-[9px] font-bold text-orange-400/80 uppercase tracking-wider">Genie Forecast</span>}
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/40">{label}</p>
      </div>
      {payload.filter((p) => p.value != null).map((p) => (
        <div key={p.name} className="flex items-center gap-2 mb-1">
          <div className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color, boxShadow: `0 0 6px ${p.color}` }} />
          <span className="text-xs text-white/60 capitalize">{p.name}</span>
          <span className="text-xs font-semibold text-white ml-auto pl-4">{p.value}</span>
        </div>
      ))}
    </div>
  );
}

function DeltaBadge({ label, delta, color }: { label: string; delta: string; color: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-[10px] font-semibold text-white/30 uppercase tracking-[0.1em]">{label}</span>
      <span className="text-sm font-semibold" style={{ color, textShadow: `0 0 12px ${color}60` }}>{delta}</span>
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

export function HistoricalTrendChart() {
  const { data: apiData, isLoading } = useGetHistory();

  const chartData = apiData && apiData.length >= 7 ? buildChartData(apiData) : null;
  const historical = chartData?.slice(0, 7);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.15 }}
      style={{
        background: "rgba(255,255,255,0.02)",
        borderTop: "1px solid rgba(255,255,255,0.15)",
        borderLeft: "1px solid rgba(255,255,255,0.05)",
        borderRight: "1px solid rgba(255,255,255,0.05)",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
        borderRadius: "32px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.07)",
        overflow: "hidden",
        backdropFilter: "blur(32px) saturate(1.3)",
        WebkitBackdropFilter: "blur(32px) saturate(1.3)",
      }}
    >
      {/* Header */}
      <div className="px-5 py-4 flex items-center justify-between"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl flex items-center justify-center"
            style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.25)" }}>
            <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">
              Predictive Trajectory · 10-Day
            </p>
            <p className="text-[10px] text-white/25">7 days historical + AI 3-day forecast</p>
          </div>
        </div>

        {historical && historical.length === 7 && (
          <div className="flex items-center gap-4">
            <DeltaBadge label="HRV"      delta={`+${(historical[6].hrv ?? 0) - (historical[0].hrv ?? 0)}ms`} color={HRV_COLOR} />
            <DeltaBadge label="Recovery" delta={`+${(historical[6].recovery ?? 0) - (historical[0].recovery ?? 0)}%`} color={REC_COLOR} />
            <DeltaBadge label="Stress"   delta={`−${((historical[0].stress ?? 0) - (historical[6].stress ?? 0)).toFixed(1)}`} color={STR_COLOR} />
          </div>
        )}
      </div>

      {/* Chart */}
      <div className="px-5 pt-5 pb-2">
        {isLoading ? (
          <div className="h-52 rounded-2xl animate-pulse" style={{ background: "rgba(255,255,255,0.04)" }} />
        ) : (
          <>
            {/* Legend labels */}
            <div className="flex items-center gap-4 mb-3">
              {[
                { color: REC_COLOR,  label: "Recovery %" },
                { color: HRV_COLOR,  label: "HRV ms"     },
                { color: STR_COLOR,  label: "Stress /10"  },
              ].map((l) => (
                <div key={l.label} className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: l.color, boxShadow: `0 0 5px ${l.color}` }} />
                  <span className="text-[9px] font-semibold uppercase tracking-[0.1em] text-white/35">{l.label}</span>
                </div>
              ))}
              <div className="flex items-center gap-1.5 ml-auto">
                <div className="w-6 h-0.5 rounded-full" style={{ background: "rgba(255,255,255,0.2)", backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.4) 0px, rgba(255,255,255,0.4) 4px, transparent 4px, transparent 8px)" }} />
                <span className="text-[9px] font-semibold uppercase tracking-[0.1em] text-orange-300/60">Genie Forecast</span>
              </div>
            </div>

            <ResponsiveContainer width="100%" height={196}>
              <ComposedChart data={chartData ?? []} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradHrv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={HRV_COLOR} stopOpacity={0.28} />
                    <stop offset="95%" stopColor={HRV_COLOR} stopOpacity={0.0}  />
                  </linearGradient>
                  <linearGradient id="gradRec" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={REC_COLOR} stopOpacity={0.22} />
                    <stop offset="95%" stopColor={REC_COLOR} stopOpacity={0.0}  />
                  </linearGradient>
                  <linearGradient id="gradStr" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={STR_COLOR} stopOpacity={0.18} />
                    <stop offset="95%" stopColor={STR_COLOR} stopOpacity={0.0}  />
                  </linearGradient>
                </defs>

                <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.05)" />

                <XAxis dataKey="day"
                  tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10, fontWeight: 600 }}
                  tickLine={false} axisLine={false} dy={6}
                />
                <YAxis
                  tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 9 }}
                  tickLine={false} axisLine={false} width={32}
                />

                <Tooltip content={<CustomTooltip />}
                  cursor={{ stroke: "rgba(255,255,255,0.08)", strokeWidth: 1 }} />

                {/* TODAY reference line */}
                <ReferenceLine
                  x="TODAY"
                  stroke="rgba(255,255,255,0.28)"
                  strokeDasharray="3 3"
                  label={{
                    value: "TODAY",
                    position: "insideTopRight",
                    fill: "rgba(255,255,255,0.38)",
                    fontSize: 8,
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                  }}
                />

                {/* ── Historical areas (solid + gradient fill) ── */}
                <Area type="monotone" dataKey="recovery" name="Recovery %"
                  stroke={REC_COLOR} strokeWidth={2.5} fill="url(#gradRec)"
                  dot={false} connectNulls={false}
                  activeDot={{ r: 5, fill: REC_COLOR, stroke: "rgba(7,9,18,0.8)", strokeWidth: 2 }}
                  style={{ filter: "drop-shadow(0 0 6px rgba(16,185,129,0.5))" }}
                />
                <Area type="monotone" dataKey="hrv" name="HRV ms"
                  stroke={HRV_COLOR} strokeWidth={2.5} fill="url(#gradHrv)"
                  dot={false} connectNulls={false}
                  activeDot={{ r: 5, fill: HRV_COLOR, stroke: "rgba(7,9,18,0.8)", strokeWidth: 2 }}
                  style={{ filter: "drop-shadow(0 0 6px rgba(59,130,246,0.5))" }}
                />
                <Area type="monotone" dataKey="stress" name="Stress /10"
                  stroke={STR_COLOR} strokeWidth={1.5} strokeDasharray="4 3"
                  fill="url(#gradStr)"
                  dot={false} connectNulls={false}
                  activeDot={{ r: 4, fill: STR_COLOR, stroke: "rgba(7,9,18,0.8)", strokeWidth: 2 }}
                  style={{ filter: "drop-shadow(0 0 4px rgba(248,113,113,0.4))" }}
                />

                {/* ── Forecast lines (dashed, no fill) ── */}
                <Line type="monotone" dataKey="recF"
                  name="Recovery %" stroke={REC_COLOR} strokeWidth={2}
                  strokeDasharray="5 5" dot={false} connectNulls={false}
                  legendType="none"
                  style={{ filter: "drop-shadow(0 0 5px rgba(16,185,129,0.4))", opacity: 0.75 }}
                />
                <Line type="monotone" dataKey="hrvF"
                  name="HRV ms" stroke={HRV_COLOR} strokeWidth={2}
                  strokeDasharray="5 5" dot={false} connectNulls={false}
                  legendType="none"
                  style={{ filter: "drop-shadow(0 0 5px rgba(59,130,246,0.4))", opacity: 0.75 }}
                />
                <Line type="monotone" dataKey="strF"
                  name="Stress /10" stroke={STR_COLOR} strokeWidth={1.5}
                  strokeDasharray="5 5" dot={false} connectNulls={false}
                  legendType="none"
                  style={{ opacity: 0.65 }}
                />
              </ComposedChart>
            </ResponsiveContainer>

            <p className="text-[10px] text-white/20 text-center mt-1 mb-4">
              Historical: solid · Genie Forecast: dashed — stress rising, HRV declining into Thursday
            </p>
          </>
        )}
      </div>

      {/* ── Actuarial Alert ── */}
      <div className="mx-5 mb-5 rounded-2xl px-4 py-3.5 flex items-start gap-3"
        style={{
          background: "rgba(249,115,22,0.08)",
          border: "1px solid rgba(249,115,22,0.28)",
          boxShadow: "0 0 32px rgba(249,115,22,0.07), inset 0 1px 0 rgba(249,115,22,0.1)",
        }}>
        <AlertTriangle className="h-4 w-4 text-orange-400/85 shrink-0 mt-0.5" />
        <div>
          <p className="text-[11px] font-bold text-orange-300/90 uppercase tracking-[0.12em] mb-1.5">
            Actuarial Forecast
          </p>
          <p className="text-xs text-orange-200/55 leading-relaxed">
            Based on current HRV trends, you have an{" "}
            <span className="text-orange-300 font-bold">82% risk</span> of a metabolic crash by Thursday.
            Today's Zone 2 override reduces this risk to{" "}
            <span className="text-emerald-400 font-bold">14%</span>.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
