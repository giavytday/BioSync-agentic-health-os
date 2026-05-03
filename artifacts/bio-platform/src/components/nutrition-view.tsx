import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Droplets, Beef, Wheat, Flame } from "lucide-react";
import type { ViewMode } from "@/pages/home";

const glass =
  "rounded-3xl bg-white/[0.05] backdrop-blur-2xl border border-white/[0.08] shadow-2xl overflow-hidden";

type Ingredient = {
  name: string;
  amount: string;
  cal: number;
  p: number;
  c: number;
  f: number;
};

type Meal = {
  id: string;
  label: string;
  time: string;
  emoji: string;
  image: string;
  ingredients: Ingredient[];
};

const MEALS: Meal[] = [
  {
    id: "breakfast",
    label: "Breakfast",
    time: "07:30",
    emoji: "🥣",
    image:
      "https://images.unsplash.com/photo-1517093602195-b40af9688b0a?w=600&q=80&auto=format&fit=crop",
    ingredients: [
      { name: "Rolled Oats",     amount: "80g",  cal: 300, p: 10, c: 54, f: 6  },
      { name: "Whey Protein",    amount: "30g",  cal: 120, p: 25, c: 3,  f: 1  },
      { name: "Blueberries",     amount: "100g", cal: 57,  p: 1,  c: 14, f: 0  },
      { name: "Almond Butter",   amount: "15g",  cal: 90,  p: 3,  c: 3,  f: 8  },
      { name: "Whole Milk",      amount: "150ml",cal: 90,  p: 5,  c: 7,  f: 5  },
    ],
  },
  {
    id: "lunch",
    label: "Lunch",
    time: "12:30",
    emoji: "🍗",
    image:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80&auto=format&fit=crop",
    ingredients: [
      { name: "Chicken Breast",  amount: "200g", cal: 220, p: 46, c: 0,  f: 3  },
      { name: "Brown Rice",      amount: "150g", cal: 165, p: 4,  c: 35, f: 1  },
      { name: "Broccoli",        amount: "120g", cal: 40,  p: 3,  c: 7,  f: 1  },
      { name: "Olive Oil",       amount: "10ml", cal: 90,  p: 0,  c: 0,  f: 10 },
      { name: "Avocado",         amount: "75g",  cal: 120, p: 1,  c: 6,  f: 11 },
    ],
  },
  {
    id: "dinner",
    label: "Dinner",
    time: "18:00",
    emoji: "🐟",
    image:
      "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600&q=80&auto=format&fit=crop",
    ingredients: [
      { name: "Salmon Fillet",   amount: "180g", cal: 350, p: 38, c: 0,  f: 22 },
      { name: "Sweet Potato",    amount: "200g", cal: 172, p: 3,  c: 40, f: 0  },
      { name: "Asparagus",       amount: "100g", cal: 20,  p: 2,  c: 4,  f: 0  },
      { name: "Butter",          amount: "10g",  cal: 72,  p: 0,  c: 0,  f: 8  },
      { name: "Lemon Juice",     amount: "20ml", cal: 5,   p: 0,  c: 2,  f: 0  },
    ],
  },
];

function MacroPill({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span style={{ color }}>{icon}</span>
      <span className="text-base font-semibold text-white">{value}<span className="text-[10px] text-white/30 ml-0.5">g</span></span>
      <span className="text-[9px] font-semibold uppercase tracking-[0.1em] text-white/35">{label}</span>
    </div>
  );
}

function MacroBar({
  label,
  value,
  max,
  color,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
}) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="flex items-center gap-3">
      <span className="text-[10px] text-white/35 w-14 text-right shrink-0">{label}</span>
      <div className="flex-1 h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          style={{ background: color, boxShadow: `0 0 6px ${color}60` }}
        />
      </div>
      <span className="text-[10px] font-semibold text-white/60 w-8 shrink-0">{value}g</span>
    </div>
  );
}

function MealCard({ meal }: { meal: Meal }) {
  const allOn = Object.fromEntries(meal.ingredients.map((_, i) => [i, true]));
  const [active, setActive] = useState<Record<number, boolean>>(allOn);
  const [expanded, setExpanded] = useState(false);

  const totals = meal.ingredients.reduce(
    (acc, ing, i) => {
      if (!active[i]) return acc;
      return {
        cal: acc.cal + ing.cal,
        p:   acc.p   + ing.p,
        c:   acc.c   + ing.c,
        f:   acc.f   + ing.f,
      };
    },
    { cal: 0, p: 0, c: 0, f: 0 }
  );

  return (
    <div className={glass}>
      {/* Image + header row — click to expand */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full text-left"
      >
        <div className="relative h-40 overflow-hidden">
          <img
            src={meal.image}
            alt={meal.label}
            className="w-full h-full object-cover"
            style={{ filter: "brightness(0.65) saturate(1.1)" }}
          />
          {/* Gradient overlay */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, rgba(7,9,18,0) 40%, rgba(7,9,18,0.85) 100%)",
            }}
          />
          {/* Title */}
          <div className="absolute bottom-0 left-0 right-0 px-5 pb-4 flex items-end justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/50">
                {meal.time} · {meal.emoji}
              </p>
              <p className="text-xl font-semibold text-white leading-tight">{meal.label}</p>
            </div>
            <div
              className="flex items-center gap-1 px-3 py-1.5 rounded-full"
              style={{
                background: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.18)",
                backdropFilter: "blur(12px)",
              }}
            >
              <span className="text-[11px] font-semibold text-white">{totals.cal}</span>
              <span className="text-[10px] text-white/60">kcal</span>
              <ChevronDown
                className="h-3 w-3 text-white/50 ml-0.5 transition-transform duration-300"
                style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }}
              />
            </div>
          </div>
        </div>
      </button>

      {/* Macro summary bar — always visible */}
      <div
        className="px-5 py-3 flex items-center justify-between"
        style={{ borderBottom: expanded ? "1px solid rgba(255,255,255,0.06)" : "none" }}
      >
        <div className="flex-1 space-y-2">
          <MacroBar label="Protein" value={totals.p} max={60}  color="rgba(52,211,153,0.85)"  />
          <MacroBar label="Carbs"   value={totals.c} max={80}  color="rgba(34,211,238,0.85)"  />
          <MacroBar label="Fats"    value={totals.f} max={40}  color="rgba(251,191,36,0.85)"  />
        </div>
      </div>

      {/* Expanded: ingredients */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            key="ingredients"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            style={{ overflow: "hidden" }}
          >
            <div className="px-5 pb-2 pt-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/30 mb-3">
                Ingredients — toggle to recalculate
              </p>
              <div className="space-y-1">
                {meal.ingredients.map((ing, i) => {
                  const on = active[i] ?? true;
                  return (
                    <button
                      key={ing.name}
                      onClick={() => setActive((a) => ({ ...a, [i]: !a[i] }))}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left transition-all duration-200 min-h-[52px]"
                      style={{
                        background: on ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.02)",
                        border: on
                          ? "1px solid rgba(255,255,255,0.09)"
                          : "1px solid rgba(255,255,255,0.04)",
                        opacity: on ? 1 : 0.45,
                      }}
                    >
                      {/* Checkbox */}
                      <div
                        className="w-4 h-4 rounded-md flex items-center justify-center shrink-0 transition-all duration-200"
                        style={{
                          background: on ? "rgba(34,211,238,0.3)" : "rgba(255,255,255,0.06)",
                          border: on
                            ? "1px solid rgba(34,211,238,0.6)"
                            : "1px solid rgba(255,255,255,0.15)",
                          boxShadow: on ? "0 0 8px rgba(34,211,238,0.25)" : "none",
                        }}
                      >
                        {on && (
                          <svg className="w-2.5 h-2.5 text-cyan-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white">{ing.name}</p>
                        <p className="text-[10px] text-white/35">{ing.amount}</p>
                      </div>

                      <div className="flex gap-3 text-right shrink-0">
                        <div>
                          <p className="text-xs font-semibold text-white/80">{ing.cal}</p>
                          <p className="text-[9px] text-white/25">kcal</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold" style={{ color: "rgba(52,211,153,0.9)" }}>
                            {ing.p}g
                          </p>
                          <p className="text-[9px] text-white/25">prot</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold" style={{ color: "rgba(34,211,238,0.9)" }}>
                            {ing.c}g
                          </p>
                          <p className="text-[9px] text-white/25">carb</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold" style={{ color: "rgba(251,191,36,0.9)" }}>
                            {ing.f}g
                          </p>
                          <p className="text-[9px] text-white/25">fat</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Futuristic nutrition label */}
            <div className="px-5 pb-5 pt-4">
              <div
                className="rounded-2xl overflow-hidden"
                style={{
                  background: "rgba(0,0,0,0.35)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
                }}
              >
                <div
                  className="px-4 py-2.5 flex items-center gap-2"
                  style={{ borderBottom: "2px solid rgba(255,255,255,0.12)" }}
                >
                  <div
                    className="w-1.5 h-1.5 rounded-full animate-pulse"
                    style={{
                      background: "rgba(34,211,238,0.9)",
                      boxShadow: "0 0 8px rgba(34,211,238,0.8)",
                    }}
                  />
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/50">
                    Meal Macro Summary
                  </p>
                </div>

                <div className="px-4 py-3 grid grid-cols-4 gap-2">
                  <div className="flex flex-col items-center gap-1 py-2 rounded-xl"
                    style={{ background: "rgba(255,255,255,0.04)" }}>
                    <Flame className="h-3.5 w-3.5 text-white/30" />
                    <span className="text-lg font-semibold text-white">{totals.cal}</span>
                    <span className="text-[9px] text-white/30 uppercase tracking-[0.1em]">kcal</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 py-2 rounded-xl"
                    style={{ background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.15)" }}>
                    <Beef className="h-3.5 w-3.5 text-emerald-400/60" />
                    <span className="text-lg font-semibold" style={{ color: "rgba(52,211,153,0.95)" }}>{totals.p}</span>
                    <span className="text-[9px] text-emerald-400/40 uppercase tracking-[0.1em]">Protein</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 py-2 rounded-xl"
                    style={{ background: "rgba(34,211,238,0.06)", border: "1px solid rgba(34,211,238,0.14)" }}>
                    <Wheat className="h-3.5 w-3.5 text-cyan-400/60" />
                    <span className="text-lg font-semibold" style={{ color: "rgba(34,211,238,0.95)" }}>{totals.c}</span>
                    <span className="text-[9px] text-cyan-400/40 uppercase tracking-[0.1em]">Carbs</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 py-2 rounded-xl"
                    style={{ background: "rgba(251,191,36,0.07)", border: "1px solid rgba(251,191,36,0.15)" }}>
                    <Droplets className="h-3.5 w-3.5 text-amber-400/60" />
                    <span className="text-lg font-semibold" style={{ color: "rgba(251,191,36,0.95)" }}>{totals.f}</span>
                    <span className="text-[9px] text-amber-400/40 uppercase tracking-[0.1em]">Fats</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function NutritionView({ viewMode }: { viewMode: ViewMode }) {
  const allMealTotals = MEALS.map((meal) =>
    meal.ingredients.reduce((a, i) => ({ cal: a.cal + i.cal, p: a.p + i.p, c: a.c + i.c, f: a.f + i.f }),
      { cal: 0, p: 0, c: 0, f: 0 })
  );
  const dayTotals = allMealTotals.reduce((a, m) => ({
    cal: a.cal + m.cal, p: a.p + m.p, c: a.c + m.c, f: a.f + m.f,
  }), { cal: 0, p: 0, c: 0, f: 0 });

  if (viewMode === "FLOW") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="px-4 md:px-8 pb-8 space-y-4"
      >
        <div className={`${glass} p-6`}>
          <div className="flex items-start gap-4">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ background: "rgba(34,211,238,0.1)", border: "1px solid rgba(34,211,238,0.22)" }}
            >
              <span className="text-2xl">🥦</span>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cyan-400/70 mb-1">
                Today's Nutrition Focus
              </p>
              <h3 className="text-xl font-semibold text-white leading-snug">Keep it Simple</h3>
              <p className="text-sm text-white/50 mt-2 leading-relaxed">
                Aim for{" "}
                <span className="text-emerald-400 font-semibold">120g of protein</span> and prioritize
                hydration. Whole foods first, keep processed sugars low.
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            {[
              { label: "Protein Target", value: "120g", color: "rgba(52,211,153,0.9)", bg: "rgba(52,211,153,0.08)", border: "rgba(52,211,153,0.2)" },
              { label: "Water Target", value: "3.5L", color: "rgba(34,211,238,0.9)", bg: "rgba(34,211,238,0.06)", border: "rgba(34,211,238,0.18)" },
              { label: "Meal Timing", value: "3–4 meals", color: "rgba(251,191,36,0.9)", bg: "rgba(251,191,36,0.07)", border: "rgba(251,191,36,0.18)" },
              { label: "Avoid", value: "Ultra-processed", color: "rgba(248,113,113,0.9)", bg: "rgba(248,113,113,0.07)", border: "rgba(248,113,113,0.18)" },
            ].map((s) => (
              <div
                key={s.label}
                className="px-4 py-3.5 rounded-2xl"
                style={{ background: s.bg, border: `1px solid ${s.border}` }}
              >
                <p className="text-[10px] text-white/35 uppercase tracking-[0.1em] mb-1">{s.label}</p>
                <p className="text-base font-semibold" style={{ color: s.color }}>{s.value}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    );
  }

  // PRO MODE
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="px-4 md:px-8 pb-8 space-y-4"
    >
      {/* Day total banner */}
      <div
        className="rounded-3xl px-5 py-4"
        style={{
          background: "linear-gradient(135deg, rgba(52,211,153,0.1), rgba(34,211,238,0.07))",
          border: "1px solid rgba(52,211,153,0.18)",
          boxShadow: "0 0 40px rgba(52,211,153,0.06)",
        }}
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-400/60 mb-3">
          Daily Macro Targets
        </p>
        <div className="grid grid-cols-4 gap-3">
          <MacroPill icon={<Flame className="h-3.5 w-3.5" />} label="Calories" value={dayTotals.cal} color="rgba(255,255,255,0.7)" />
          <MacroPill icon={<Beef className="h-3.5 w-3.5" />}  label="Protein"  value={dayTotals.p}   color="rgba(52,211,153,0.95)"  />
          <MacroPill icon={<Wheat className="h-3.5 w-3.5" />} label="Carbs"    value={dayTotals.c}   color="rgba(34,211,238,0.95)"  />
          <MacroPill icon={<Droplets className="h-3.5 w-3.5" />} label="Fats" value={dayTotals.f}    color="rgba(251,191,36,0.95)"  />
        </div>
      </div>

      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/25 px-1">
        Tap a meal to expand recipe · toggle ingredients to recalculate macros
      </p>

      {/* Meal cards */}
      {MEALS.map((meal) => (
        <MealCard key={meal.id} meal={meal} />
      ))}
    </motion.div>
  );
}
