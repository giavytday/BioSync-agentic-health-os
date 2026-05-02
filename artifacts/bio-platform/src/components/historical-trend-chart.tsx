import { useGetHistory } from "@workspace/api-client-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Dot,
} from "recharts";
import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";

const HRV_COLOR = "#3b82f6";
const REC_COLOR = "#10b981";
const STR_COLOR = "#f87171";

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: "rgba(7,9,18,0.92)",
        border: "1px solid rgba(255,255,255,0.12)",
        borderRadius: "16px",
        padding: "12px 16px",
        backdropFilter: "blur(20px)",
        boxShadow: "0 16px 40px rgba(0,0,0,0.6)",
      }}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/40 mb-2">
        {label}
      </p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 mb-1">
          <div
            className="w-2 h-2 rounded-full shrink-0"
            style={{ background: p.color, boxShadow: `0 0 6px ${p.color}` }}
          />
          <span className="text-xs text-white/60 capitalize">{p.name}</span>
          <span className="text-xs font-semibold text-white ml-auto pl-4">{p.value}</span>
        </div>
      ))}
    </div>
  );
}

function CustomDot(props: { cx?: number; cy?: number; stroke?: string }) {
  const { cx, cy, stroke } = props;
  if (cx === undefined || cy === undefined) return null;
  return (
    <Dot
      cx={cx}
      cy={cy}
      r={3}
      fill={stroke}
      stroke="rgba(7,9,18,0.8)"
      strokeWidth={2}
    />
  );
}

function DeltaBadge({ label, delta, color }: { label: string; delta: string; color: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-[10px] font-semibold text-white/30 uppercase tracking-[0.1em]">
        {label}
      </span>
      <span className="text-sm font-semibold" style={{ color, textShadow: `0 0 12px ${color}60` }}>
        {delta}
      </span>
    </div>
  );
}

export function HistoricalTrendChart() {
  const { data, isLoading } = useGetHistory();

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.15 }}
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "32px",
        boxShadow: "0 24px 64px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)",
        overflow: "hidden",
        backdropFilter: "blur(24px)",
      }}
    >
      {/* Header */}
      <div
        className="px-5 py-4 flex items-center justify-between"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-xl flex items-center justify-center"
            style={{
              background: "rgba(16,185,129,0.12)",
              border: "1px solid rgba(16,185,129,0.25)",
            }}
          >
            <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">
              7-Day Historical Trend
            </p>
            <p className="text-[10px] text-white/25">AI protocol efficacy · rolling window</p>
          </div>
        </div>

        {/* Delta summary */}
        {data && data.length === 7 && (
          <div className="flex items-center gap-4">
            <DeltaBadge
              label="HRV"
              delta={`+${data[6].hrv - data[0].hrv}ms`}
              color={HRV_COLOR}
            />
            <DeltaBadge
              label="Recovery"
              delta={`+${data[6].recovery - data[0].recovery}%`}
              color={REC_COLOR}
            />
            <DeltaBadge
              label="Stress"
              delta={`−${(data[0].stress - data[6].stress).toFixed(1)}`}
              color={STR_COLOR}
            />
          </div>
        )}
      </div>

      {/* Chart */}
      <div className="px-5 pt-5 pb-4">
        {isLoading ? (
          <div className="h-48 rounded-2xl animate-pulse" style={{ background: "rgba(255,255,255,0.04)" }} />
        ) : (
          <>
            <ResponsiveContainer width="100%" height={188}>
              <AreaChart data={data ?? []} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradHrv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={HRV_COLOR} stopOpacity={0.28} />
                    <stop offset="95%" stopColor={HRV_COLOR} stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="gradRec" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={REC_COLOR} stopOpacity={0.22} />
                    <stop offset="95%" stopColor={REC_COLOR} stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="gradStr" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={STR_COLOR} stopOpacity={0.18} />
                    <stop offset="95%" stopColor={STR_COLOR} stopOpacity={0.0} />
                  </linearGradient>
                  <filter id="glow-blue">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <filter id="glow-green">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.05)" />

                <XAxis
                  dataKey="day"
                  tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10, fontWeight: 600 }}
                  tickLine={false}
                  axisLine={false}
                  dy={6}
                />
                <YAxis
                  tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 9 }}
                  tickLine={false}
                  axisLine={false}
                  width={32}
                />

                <Tooltip content={<CustomTooltip />} cursor={{ stroke: "rgba(255,255,255,0.08)", strokeWidth: 1 }} />

                <Legend
                  wrapperStyle={{ paddingTop: "16px" }}
                  formatter={(value) => (
                    <span style={{ color: "rgba(255,255,255,0.45)", fontSize: "10px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                      {value}
                    </span>
                  )}
                />

                <Area
                  type="monotone"
                  dataKey="recovery"
                  name="Recovery %"
                  stroke={REC_COLOR}
                  strokeWidth={2.5}
                  fill="url(#gradRec)"
                  dot={<CustomDot stroke={REC_COLOR} />}
                  activeDot={{ r: 5, fill: REC_COLOR, stroke: "rgba(7,9,18,0.8)", strokeWidth: 2 }}
                  style={{ filter: "drop-shadow(0 0 6px rgba(16,185,129,0.5))" }}
                />
                <Area
                  type="monotone"
                  dataKey="hrv"
                  name="HRV ms"
                  stroke={HRV_COLOR}
                  strokeWidth={2.5}
                  fill="url(#gradHrv)"
                  dot={<CustomDot stroke={HRV_COLOR} />}
                  activeDot={{ r: 5, fill: HRV_COLOR, stroke: "rgba(7,9,18,0.8)", strokeWidth: 2 }}
                  style={{ filter: "drop-shadow(0 0 6px rgba(59,130,246,0.5))" }}
                />
                <Area
                  type="monotone"
                  dataKey="stress"
                  name="Stress /10"
                  stroke={STR_COLOR}
                  strokeWidth={1.5}
                  strokeDasharray="4 3"
                  fill="url(#gradStr)"
                  dot={false}
                  activeDot={{ r: 4, fill: STR_COLOR, stroke: "rgba(7,9,18,0.8)", strokeWidth: 2 }}
                  style={{ filter: "drop-shadow(0 0 4px rgba(248,113,113,0.4))" }}
                />
              </AreaChart>
            </ResponsiveContainer>

            {/* Bottom note */}
            <p className="text-[10px] text-white/20 text-center mt-1">
              Stress trending down • HRV & Recovery trending up — AI protocol is working
            </p>
          </>
        )}
      </div>
    </motion.div>
  );
}
