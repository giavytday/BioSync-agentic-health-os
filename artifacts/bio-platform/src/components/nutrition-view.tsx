import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Droplets, Beef, Wheat, Flame, RefreshCw, Loader2, Clock } from "lucide-react";
import type { ViewMode } from "@/pages/home";

const glass =
  "rounded-3xl bg-white/[0.05] backdrop-blur-2xl border border-white/[0.08] shadow-2xl overflow-hidden";

// ── Data ─────────────────────────────────────────────────────────────────────

type IngredientDef = {
  name: string;
  defaultQty: number;
  minQty: number;
  maxQty: number;
  step: number;
  unit: string;
  cals: number;   // per 1 unit
  p: number;
  c: number;
  f: number;
};

type MealDef = {
  id: string;
  label: "Breakfast" | "Lunch" | "Dinner";
  time: string;
  image: string;
  prepTime: string;
  cookTime: string;
  ingredients: IngredientDef[];
  steps: string[];
  swaps: { title: string; image: string }[];
};

type DayPlan = {
  breakfast: MealDef;
  lunch: MealDef;
  dinner: MealDef;
};

// Ingredient helpers
function ing(
  name: string, defaultQty: number, minQty: number, maxQty: number,
  step: number, unit: string, cals: number, p: number, c: number, f: number
): IngredientDef {
  return { name, defaultQty, minQty, maxQty, step, unit, cals, p, c, f };
}

// ── Meal Library ─────────────────────────────────────────────────────────────

const BREAKFAST: MealDef[] = [
  {
    id: "b0", label: "Breakfast", time: "7:30 AM",
    image: "https://images.unsplash.com/photo-1517093602195-b40af9688b0a?w=800&q=90&auto=format&fit=crop",
    prepTime: "5 min", cookTime: "10 min",
    ingredients: [
      ing("Rolled Oats",    1,   0.5, 3,   0.5, "cup",   150, 5,  27, 3  ),
      ing("Whey Protein",   1,   0,   3,   1,   "scoop", 120, 24, 3,  1.5),
      ing("Blueberries",    0.5, 0,   2,   0.25,"cup",   42,  0.5,10, 0  ),
      ing("Almond Butter",  2,   0,   4,   0.5, "tbsp",  98,  3.5,3,  9  ),
      ing("Whole Milk",     6,   0,   12,  1,   "fl oz", 19,  1,  1.5,1  ),
    ],
    steps: [
      "Bring 1¼ cups of water to a boil in a saucepan over medium-high heat.",
      "Stir in rolled oats, reduce heat to medium, and cook for 5 minutes until creamy.",
      "Remove from heat and stir in whey protein powder until fully dissolved.",
      "Pour milk over the oats and top with blueberries and a drizzle of almond butter.",
      "Let cool for 2 minutes before eating — the protein thickens if eaten too hot.",
    ],
    swaps: [
      { title: "Greek Yogurt Parfait", image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=800&q=90&auto=format&fit=crop" },
      { title: "Smoked Salmon Bagel",  image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=90&auto=format&fit=crop" },
    ],
  },
  {
    id: "b1", label: "Breakfast", time: "7:30 AM",
    image: "https://images.unsplash.com/photo-1525351484163-7529414f2171?w=800&q=90&auto=format&fit=crop",
    prepTime: "5 min", cookTime: "8 min",
    ingredients: [
      ing("Whole Eggs",        3, 1, 5, 1,   "large", 70,  6,  0.5,5  ),
      ing("Sourdough Toast",   2, 1, 4, 1,   "slice", 80,  3,  15, 1  ),
      ing("Avocado",           4, 1, 8, 0.5, "oz",    45,  0.5,2.5,4  ),
      ing("Cherry Tomatoes",   4, 0, 8, 1,   "oz",    18,  0.8,3.8,0.2),
      ing("Olive Oil",         1, 0, 3, 0.5, "tbsp",  119, 0,  0,  14 ),
    ],
    steps: [
      "Toast sourdough slices until golden-brown. Remove and rub with half a garlic clove.",
      "Mash avocado with a pinch of sea salt, lemon juice, and red pepper flakes.",
      "Spread avocado generously on each toast slice.",
      "Heat olive oil over medium heat; crack eggs in and cook until whites are set.",
      "Place eggs over avocado toast, top with halved cherry tomatoes and flaky salt.",
    ],
    swaps: [
      { title: "Protein Oats Bowl",   image: "https://images.unsplash.com/photo-1517093602195-b40af9688b0a?w=800&q=90&auto=format&fit=crop" },
      { title: "Smoked Salmon Scramble", image: "https://images.unsplash.com/photo-1604909052743-94e838986d24?w=800&q=90&auto=format&fit=crop" },
    ],
  },
  {
    id: "b2", label: "Breakfast", time: "7:30 AM",
    image: "https://images.unsplash.com/photo-1604909052743-94e838986d24?w=800&q=90&auto=format&fit=crop",
    prepTime: "8 min", cookTime: "6 min",
    ingredients: [
      ing("Smoked Salmon",    3, 1, 6,   1,   "oz",    50,  7,  0,  2.5),
      ing("Whole Eggs",       3, 1, 5,   1,   "large", 70,  6,  0.5,5  ),
      ing("Cream Cheese",     2, 0, 4,   0.5, "tbsp",  50,  1,  1,  5  ),
      ing("Red Onion",        2, 0, 4,   0.5, "oz",    11,  0.3,2.5,0  ),
      ing("Capers",           1, 0, 3,   0.5, "tbsp",  2,   0.2,0.3,0.1),
    ],
    steps: [
      "Dice red onion finely and set aside. Rinse capers and pat dry.",
      "Crack eggs into a bowl, whisk gently with salt and white pepper.",
      "Heat a non-stick pan over medium-low heat with a small knob of butter.",
      "Add eggs and stir slowly with a spatula — remove from heat while still soft.",
      "Plate scrambled eggs, top with smoked salmon, cream cheese, onion, and capers.",
    ],
    swaps: [
      { title: "Avocado Egg Toast",  image: "https://images.unsplash.com/photo-1525351484163-7529414f2171?w=800&q=90&auto=format&fit=crop" },
      { title: "Cottage Cheese Bowl",image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=800&q=90&auto=format&fit=crop" },
    ],
  },
];

const LUNCH: MealDef[] = [
  {
    id: "l0", label: "Lunch", time: "12:30 PM",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=90&auto=format&fit=crop",
    prepTime: "10 min", cookTime: "15 min",
    ingredients: [
      ing("Chicken Breast",  6, 2, 12, 1,   "oz",    33,  7,   0,  0.7),
      ing("Brown Rice",      1, 0, 2,  0.25,"cup",   216, 4.5, 45, 1.8),
      ing("Broccoli",        4, 0, 8,  1,   "oz",    10,  0.8, 2,  0.1),
      ing("Olive Oil",       1, 0, 3,  0.5, "tbsp",  119, 0,   0,  14 ),
      ing("Avocado",         3, 0, 6,  0.5, "oz",    45,  0.5, 2.5,4  ),
    ],
    steps: [
      "Season chicken breast with kosher salt, black pepper, and garlic powder.",
      "Heat olive oil in a cast-iron skillet over medium-high; sear chicken 5–6 min per side.",
      "Rest chicken 5 minutes before slicing against the grain into ½-inch strips.",
      "Cook rice according to package directions. Steam broccoli for 4–5 minutes until tender-crisp.",
      "Assemble bowl: rice base, sliced chicken, broccoli, and fanned avocado. Drizzle with hot sauce.",
    ],
    swaps: [
      { title: "Tuna Niçoise Salad",  image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&q=90&auto=format&fit=crop" },
      { title: "Turkey Quinoa Wrap",  image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=800&q=90&auto=format&fit=crop" },
    ],
  },
  {
    id: "l1", label: "Lunch", time: "12:30 PM",
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&q=90&auto=format&fit=crop",
    prepTime: "12 min", cookTime: "0 min",
    ingredients: [
      ing("Yellowfin Tuna",   5, 2, 8,   1,   "oz",    37,  8,  0,  0.4),
      ing("Mixed Greens",     3, 1, 6,   1,   "oz",    5,   0.5,0.8,0.1),
      ing("Kalamata Olives",  1, 0, 3,   0.5, "oz",    35,  0.3,1,  3.3),
      ing("Hard-Boiled Eggs", 2, 1, 4,   1,   "large", 70,  6,  0.5,5  ),
      ing("Dijon Vinaigrette",2, 1, 4,   0.5, "tbsp",  35,  0.1,1,  3.5),
    ],
    steps: [
      "Drain and flake tuna. Season with lemon juice, salt, and cracked black pepper.",
      "Hard-boil eggs for 9 minutes, then transfer to ice water. Peel and halve.",
      "Arrange mixed greens on a plate as the base.",
      "Top with tuna, halved eggs, olives, and cherry tomatoes in separate sections.",
      "Drizzle Dijon vinaigrette over salad just before serving.",
    ],
    swaps: [
      { title: "Grilled Chicken Bowl", image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=90&auto=format&fit=crop" },
      { title: "Mediterranean Bowl",   image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=800&q=90&auto=format&fit=crop" },
    ],
  },
  {
    id: "l2", label: "Lunch", time: "12:30 PM",
    image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=800&q=90&auto=format&fit=crop",
    prepTime: "8 min", cookTime: "0 min",
    ingredients: [
      ing("Turkey Breast",   5, 2, 10, 1,   "oz",    40,  8,   0,  0.5),
      ing("Quinoa",          1, 0, 2,  0.25,"cup",   222, 8,   39, 3.5),
      ing("Roasted Peppers", 3, 0, 6,  1,   "oz",    15,  0.5, 3,  0.1),
      ing("Feta Cheese",     1, 0, 3,  0.5, "oz",    75,  4,   1,  6  ),
      ing("Lemon Tahini",    2, 1, 4,  0.5, "tbsp",  45,  1.5, 2,  3.5),
    ],
    steps: [
      "Cook quinoa in salted broth for added flavor (1 cup quinoa to 2 cups broth, ~15 min).",
      "Slice roasted red peppers into strips. Crumble feta.",
      "Slice turkey breast thinly against the grain.",
      "Assemble in a bowl: quinoa base, turkey, peppers, feta, and fresh herbs.",
      "Drizzle lemon tahini dressing and serve with lemon wedge.",
    ],
    swaps: [
      { title: "Tuna Niçoise Salad",  image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&q=90&auto=format&fit=crop" },
      { title: "Grilled Chicken Bowl",image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=90&auto=format&fit=crop" },
    ],
  },
];

const DINNER: MealDef[] = [
  {
    id: "d0", label: "Dinner", time: "6:30 PM",
    image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800&q=90&auto=format&fit=crop",
    prepTime: "10 min", cookTime: "18 min",
    ingredients: [
      ing("Salmon Fillet",   6, 3, 10, 0.5, "oz",    50,  6.5, 0,  3.2),
      ing("Sweet Potato",    7, 3, 12, 1,   "oz",    24,  0.5, 5.5,0.1),
      ing("Asparagus",       4, 2, 8,  1,   "oz",    6,   0.6, 1.1,0.1),
      ing("Butter",          1, 0, 3,  0.5, "tbsp",  102, 0.1, 0,  11.5),
      ing("Lemon Juice",     1, 0, 3,  0.5, "tbsp",  4,   0.1, 1.3,0  ),
    ],
    steps: [
      "Preheat oven to 400 °F. Cube sweet potato, toss with olive oil and salt.",
      "Roast sweet potato for 20–22 minutes until caramelized at edges.",
      "Pat salmon dry, season with salt, pepper, and lemon zest.",
      "Sear salmon in butter, skin-side down, over medium-high heat for 4 minutes.",
      "Flip and finish in oven for 4 more minutes. Grill asparagus alongside for 5 min.",
      "Plate with sweet potato, salmon skin-side up, asparagus, and lemon juice drizzle.",
    ],
    swaps: [
      { title: "Thai Shrimp Stir-Fry", image: "https://images.unsplash.com/photo-1516100882582-96a9ce8f5715?w=800&q=90&auto=format&fit=crop" },
      { title: "Sirloin & Root Veg",   image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=90&auto=format&fit=crop" },
    ],
  },
  {
    id: "d1", label: "Dinner", time: "6:30 PM",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=90&auto=format&fit=crop",
    prepTime: "10 min", cookTime: "20 min",
    ingredients: [
      ing("Grass-Fed Sirloin",6, 3, 10, 0.5,"oz",    55,  7.5, 0,  3  ),
      ing("Baby Potatoes",    5, 2, 10, 1,  "oz",    22,  0.5, 5,  0.1),
      ing("Broccolini",       4, 2, 8,  1,  "oz",    12,  1.2, 1.8,0.2),
      ing("Ghee",             1, 0, 2,  0.5,"tbsp",  130, 0,   0,  15 ),
      ing("Rosemary Sprig",   2, 1, 4,  1,  "sprig", 2,   0.1, 0.3,0  ),
    ],
    steps: [
      "Remove steak from fridge 30 minutes before cooking. Pat dry, season generously.",
      "Halve baby potatoes, toss with ghee, rosemary, and salt. Roast at 425 °F for 25 min.",
      "Heat cast-iron over high until smoking. Add ghee.",
      "Sear steak 3–4 minutes per side for medium-rare (130–135 °F internal).",
      "Rest steak 8 minutes tented with foil. Blanch broccolini 3 minutes.",
      "Slice steak against the grain, serve over potatoes with broccolini and pan drippings.",
    ],
    swaps: [
      { title: "Herb-Crusted Salmon", image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800&q=90&auto=format&fit=crop" },
      { title: "Thai Shrimp Stir-Fry",image: "https://images.unsplash.com/photo-1516100882582-96a9ce8f5715?w=800&q=90&auto=format&fit=crop" },
    ],
  },
  {
    id: "d2", label: "Dinner", time: "6:30 PM",
    image: "https://images.unsplash.com/photo-1516100882582-96a9ce8f5715?w=800&q=90&auto=format&fit=crop",
    prepTime: "15 min", cookTime: "10 min",
    ingredients: [
      ing("Large Shrimp",    6, 3, 12, 1,   "oz",    30,  6,   0.5,0.5),
      ing("Jasmine Rice",    1, 0, 2,  0.25,"cup",   206, 4,   45, 0.5),
      ing("Snap Peas",       3, 1, 6,  1,   "oz",    14,  0.9, 2.5,0.1),
      ing("Coconut Aminos",  2, 1, 4,  0.5, "tbsp",  10,  0.1, 2,  0  ),
      ing("Sesame Oil",      1, 0, 2,  0.5, "tbsp",  120, 0,   0,  14 ),
    ],
    steps: [
      "Cook jasmine rice per package instructions; fluff and season with sesame oil.",
      "Toss shrimp with coconut aminos, garlic, ginger, and chili flakes for 5 min.",
      "Heat wok over maximum heat until smoking. Add sesame oil.",
      "Add shrimp and cook 1–2 minutes per side until pink and curled.",
      "Add snap peas and stir-fry 2 minutes until bright green and crisp.",
      "Serve shrimp stir-fry over rice, garnish with sesame seeds and sliced scallion.",
    ],
    swaps: [
      { title: "Herb-Crusted Salmon", image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800&q=90&auto=format&fit=crop" },
      { title: "Sirloin & Root Veg",  image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=90&auto=format&fit=crop" },
    ],
  },
];

const WEEK: DayPlan[] = [
  { breakfast: BREAKFAST[0], lunch: LUNCH[0], dinner: DINNER[0] }, // Mon
  { breakfast: BREAKFAST[1], lunch: LUNCH[1], dinner: DINNER[1] }, // Tue
  { breakfast: BREAKFAST[2], lunch: LUNCH[2], dinner: DINNER[2] }, // Wed
  { breakfast: BREAKFAST[0], lunch: LUNCH[0], dinner: DINNER[2] }, // Thu
  { breakfast: BREAKFAST[1], lunch: LUNCH[2], dinner: DINNER[0] }, // Fri
  { breakfast: BREAKFAST[2], lunch: LUNCH[1], dinner: DINNER[1] }, // Sat
  { breakfast: BREAKFAST[0], lunch: LUNCH[0], dinner: DINNER[0] }, // Sun
];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// ── Helpers ───────────────────────────────────────────────────────────────────

type Macros = { cal: number; p: number; c: number; f: number };

function calcTotals(meal: MealDef, qtys: Record<string, number>): Macros {
  return meal.ingredients.reduce(
    (acc, ing) => {
      const qty = qtys[ing.name] ?? ing.defaultQty;
      return {
        cal: acc.cal + qty * ing.cals,
        p:   acc.p   + qty * ing.p,
        c:   acc.c   + qty * ing.c,
        f:   acc.f   + qty * ing.f,
      };
    },
    { cal: 0, p: 0, c: 0, f: 0 }
  );
}

function round1(n: number) { return Math.round(n * 10) / 10; }
function fmt(n: number) { return Math.round(n).toString(); }

// ── Sub-components ────────────────────────────────────────────────────────────

function MacroBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="flex items-center gap-3">
      <span className="text-[10px] text-white/30 w-12 text-right shrink-0">{label}</span>
      <div className="flex-1 h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          style={{ background: color, boxShadow: `0 0 6px ${color}60` }}
        />
      </div>
      <span className="text-[10px] font-semibold text-white/55 w-8 shrink-0">{fmt(value)}g</span>
    </div>
  );
}

function IngredientStepper({
  ing,
  qty,
  onChange,
}: {
  ing: IngredientDef;
  qty: number;
  onChange: (v: number) => void;
}) {
  const macros = { cal: qty * ing.cals, p: qty * ing.p, c: qty * ing.c, f: qty * ing.f };

  return (
    <div
      className="rounded-2xl px-4 py-3.5"
      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
    >
      <div className="flex items-center gap-3">
        {/* Name */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white">{ing.name}</p>
        </div>

        {/* Stepper */}
        <div
          className="flex items-center gap-0 rounded-xl overflow-hidden"
          style={{ border: "1px solid rgba(255,255,255,0.1)" }}
        >
          <button
            onClick={() => onChange(Math.max(ing.minQty, round1(qty - ing.step)))}
            disabled={qty <= ing.minQty}
            className="w-9 h-9 flex items-center justify-center text-sm font-bold text-white/60 hover:text-white transition-colors disabled:opacity-25"
            style={{ background: "rgba(255,255,255,0.04)" }}
          >
            −
          </button>
          <div
            className="px-3 h-9 flex items-center justify-center min-w-[72px]"
            style={{ background: "rgba(255,255,255,0.06)", borderLeft: "1px solid rgba(255,255,255,0.08)", borderRight: "1px solid rgba(255,255,255,0.08)" }}
          >
            <span className="text-xs font-semibold text-white tabular-nums">{qty} {ing.unit}</span>
          </div>
          <button
            onClick={() => onChange(Math.min(ing.maxQty, round1(qty + ing.step)))}
            disabled={qty >= ing.maxQty}
            className="w-9 h-9 flex items-center justify-center text-sm font-bold text-cyan-400 hover:text-cyan-300 transition-colors disabled:opacity-25"
            style={{ background: "rgba(255,255,255,0.04)" }}
          >
            +
          </button>
        </div>
      </div>

      {/* Per-ingredient mini macros */}
      <div className="flex gap-4 mt-2.5">
        {[
          { label: "kcal", value: fmt(macros.cal), color: "rgba(255,255,255,0.45)" },
          { label: "P",    value: `${fmt(macros.p)}g`,  color: "rgba(52,211,153,0.8)"  },
          { label: "C",    value: `${fmt(macros.c)}g`,  color: "rgba(34,211,238,0.8)"  },
          { label: "F",    value: `${fmt(macros.f)}g`,  color: "rgba(251,191,36,0.8)"  },
        ].map((m) => (
          <div key={m.label} className="flex items-center gap-1">
            <span className="text-[9px] text-white/25 uppercase">{m.label}</span>
            <span className="text-[10px] font-semibold" style={{ color: m.color }}>{m.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MealCard({
  mealBase,
  dayKey,
}: {
  mealBase: MealDef;
  dayKey: string;
}) {
  const [swapIdx, setSwapIdx]     = useState(0);           // 0 = original
  const [swapping, setSwapping]   = useState(false);
  const [expanded, setExpanded]   = useState(false);
  const [qtys, setQtys]           = useState<Record<string, number>>(
    () => Object.fromEntries(mealBase.ingredients.map((i) => [i.name, i.defaultQty]))
  );

  // current display title/image
  const displayTitle =
    swapIdx === 0 ? `${mealBase.label}` : mealBase.swaps[swapIdx - 1].title;
  const displayImage =
    swapIdx === 0 ? mealBase.image : mealBase.swaps[swapIdx - 1].image;

  const handleSwap = () => {
    setSwapping(true);
    setTimeout(() => {
      setSwapIdx((i) => (i + 1) % (mealBase.swaps.length + 1));
      setQtys(Object.fromEntries(mealBase.ingredients.map((i) => [i.name, i.defaultQty])));
      setSwapping(false);
    }, 900);
  };

  const setQty = (name: string, val: number) =>
    setQtys((prev) => ({ ...prev, [name]: val }));

  const totals = calcTotals(mealBase, qtys);

  return (
    <div className={glass} key={`${dayKey}-${mealBase.id}`}>
      {/* Image + header */}
      <div className="relative">
        <button onClick={() => setExpanded((v) => !v)} className="w-full text-left block">
          <div className="relative h-44 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.img
                key={displayImage}
                src={displayImage}
                alt={displayTitle}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="w-full h-full object-cover"
                style={{ filter: "brightness(0.6) saturate(1.1)" }}
              />
            </AnimatePresence>
            {swapping && (
              <div className="absolute inset-0 flex items-center justify-center"
                style={{ background: "rgba(7,9,18,0.65)" }}>
                <Loader2 className="h-8 w-8 text-cyan-400 animate-spin" />
              </div>
            )}
            <div
              className="absolute inset-0"
              style={{ background: "linear-gradient(to bottom, transparent 35%, rgba(7,9,18,0.88) 100%)" }}
            />
            <div className="absolute bottom-0 left-0 right-0 px-5 pb-4 flex items-end justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/45">
                  {mealBase.time}
                </p>
                <p className="text-xl font-semibold text-white leading-tight">{displayTitle}</p>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="flex items-center gap-1 px-3 py-1.5 rounded-full"
                  style={{ background: "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.2)", backdropFilter: "blur(12px)" }}
                >
                  <span className="text-[11px] font-semibold text-white">{fmt(totals.cal)}</span>
                  <span className="text-[10px] text-white/55">kcal</span>
                  <ChevronDown
                    className="h-3 w-3 text-white/40 ml-0.5 transition-transform duration-300"
                    style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }}
                  />
                </div>
              </div>
            </div>
          </div>
        </button>

        {/* Swap button */}
        <button
          onClick={handleSwap}
          disabled={swapping}
          className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-semibold transition-all duration-200 disabled:opacity-50"
          style={{
            background: "rgba(7,9,18,0.65)",
            border: "1px solid rgba(255,255,255,0.18)",
            backdropFilter: "blur(16px)",
            color: "rgba(255,255,255,0.7)",
          }}
        >
          {swapping
            ? <Loader2 className="h-3 w-3 animate-spin" />
            : <RefreshCw className="h-3 w-3" />}
          Swap
        </button>
      </div>

      {/* Always-visible macro bars */}
      <div
        className="px-5 py-3"
        style={{ borderBottom: expanded ? "1px solid rgba(255,255,255,0.06)" : "none" }}
      >
        <div className="space-y-1.5">
          <MacroBar label="Protein" value={totals.p} max={60}  color="rgba(52,211,153,0.85)"  />
          <MacroBar label="Carbs"   value={totals.c} max={80}  color="rgba(34,211,238,0.85)"  />
          <MacroBar label="Fats"    value={totals.f} max={40}  color="rgba(251,191,36,0.85)"  />
        </div>
      </div>

      {/* Expanded content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            key="expanded"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            style={{ overflow: "hidden" }}
          >
            {/* Ingredients with steppers */}
            <div className="px-5 pt-4 pb-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/30 mb-3">
                Ingredients — adjust to recalculate
              </p>
              <div className="space-y-2">
                {mealBase.ingredients.map((ing) => (
                  <IngredientStepper
                    key={ing.name}
                    ing={ing}
                    qty={qtys[ing.name] ?? ing.defaultQty}
                    onChange={(v) => setQty(ing.name, v)}
                  />
                ))}
              </div>
            </div>

            {/* Futuristic nutrition label */}
            <div className="px-5 py-4">
              <div
                className="rounded-2xl overflow-hidden"
                style={{
                  background: "rgba(0,0,0,0.4)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
                }}
              >
                <div
                  className="px-4 py-2.5 flex items-center gap-2"
                  style={{ borderBottom: "2px solid rgba(255,255,255,0.1)" }}
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_6px_rgba(34,211,238,0.8)]" />
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/45">
                    Nutrition Facts · Live
                  </p>
                </div>
                <div className="px-4 py-3 grid grid-cols-4 gap-2">
                  {[
                    { icon: <Flame className="h-3.5 w-3.5" />,   label: "Calories", val: fmt(totals.cal), unit: "kcal", color: "rgba(255,255,255,0.7)", bg: "rgba(255,255,255,0.04)", border: "rgba(255,255,255,0.08)" },
                    { icon: <Beef className="h-3.5 w-3.5" />,    label: "Protein",  val: fmt(totals.p),  unit: "g",    color: "rgba(52,211,153,0.95)",  bg: "rgba(52,211,153,0.07)",   border: "rgba(52,211,153,0.18)"  },
                    { icon: <Wheat className="h-3.5 w-3.5" />,   label: "Carbs",    val: fmt(totals.c),  unit: "g",    color: "rgba(34,211,238,0.95)",  bg: "rgba(34,211,238,0.06)",   border: "rgba(34,211,238,0.16)"  },
                    { icon: <Droplets className="h-3.5 w-3.5" />,label: "Fats",     val: fmt(totals.f),  unit: "g",    color: "rgba(251,191,36,0.95)",  bg: "rgba(251,191,36,0.07)",   border: "rgba(251,191,36,0.18)"  },
                  ].map((m) => (
                    <div key={m.label} className="flex flex-col items-center gap-1 py-2.5 rounded-xl"
                      style={{ background: m.bg, border: `1px solid ${m.border}` }}>
                      <span style={{ color: m.color }}>{m.icon}</span>
                      <span className="text-base font-semibold" style={{ color: m.color }}>{m.val}</span>
                      <span className="text-[9px] uppercase tracking-[0.1em]" style={{ color: `${m.color}80` }}>{m.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Preparation section */}
            <div
              className="mx-5 mb-5 rounded-2xl overflow-hidden"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}
            >
              <div
                className="px-4 py-3 flex items-center gap-4"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/30">
                  Preparation
                </p>
                <div className="flex items-center gap-3 ml-auto">
                  {[
                    { icon: <Clock className="h-3 w-3" />, label: "Prep", val: mealBase.prepTime },
                    { icon: <Flame className="h-3 w-3" />, label: "Cook", val: mealBase.cookTime },
                  ].map((t) => (
                    <div key={t.label} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full"
                      style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.09)" }}>
                      <span className="text-white/30">{t.icon}</span>
                      <span className="text-[10px] text-white/55">{t.label}</span>
                      <span className="text-[10px] font-semibold text-white/80">{t.val}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="px-4 py-3 space-y-3">
                {mealBase.steps.map((step, i) => (
                  <div key={i} className="flex gap-3">
                    <span
                      className="text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                      style={{ background: "rgba(34,211,238,0.12)", color: "rgba(34,211,238,0.7)", border: "1px solid rgba(34,211,238,0.2)" }}
                    >
                      {i + 1}
                    </span>
                    <p className="text-xs text-white/55 leading-relaxed">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

export function NutritionView({ viewMode }: { viewMode: ViewMode }) {
  const todayIdx = (new Date().getDay() + 6) % 7; // Mon=0
  const [selectedDay, setSelectedDay] = useState(todayIdx);

  const dayPlan = WEEK[selectedDay];
  const meals = [dayPlan.breakfast, dayPlan.lunch, dayPlan.dinner];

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
                hydration. Whole foods first — keep processed sugars low.
              </p>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {[
              { label: "Protein Target",value: "120g",           color: "rgba(52,211,153,0.9)",  bg: "rgba(52,211,153,0.08)",   border: "rgba(52,211,153,0.2)"  },
              { label: "Water Target",  value: "3.5L",           color: "rgba(34,211,238,0.9)",  bg: "rgba(34,211,238,0.06)",   border: "rgba(34,211,238,0.18)" },
              { label: "Meal Timing",   value: "3–4 meals",      color: "rgba(251,191,36,0.9)",  bg: "rgba(251,191,36,0.07)",   border: "rgba(251,191,36,0.18)" },
              { label: "Avoid",         value: "Ultra-processed",color: "rgba(248,113,113,0.9)", bg: "rgba(248,113,113,0.07)",  border: "rgba(248,113,113,0.18)" },
            ].map((s) => (
              <div key={s.label} className="px-4 py-3.5 rounded-2xl"
                style={{ background: s.bg, border: `1px solid ${s.border}` }}>
                <p className="text-[10px] text-white/30 uppercase tracking-[0.1em] mb-1">{s.label}</p>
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
      className="pb-8 space-y-4"
    >
      {/* Day selector */}
      <div className="px-4 md:px-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {DAYS.map((day, i) => {
            const active = i === selectedDay;
            const isToday = i === todayIdx;
            return (
              <button
                key={day}
                onClick={() => setSelectedDay(i)}
                className="flex flex-col items-center gap-1 py-2.5 px-4 rounded-2xl transition-all duration-200 shrink-0 min-w-[56px] min-h-[60px]"
                style={{
                  background: active ? "rgba(34,211,238,0.14)" : "rgba(255,255,255,0.04)",
                  border: active ? "1px solid rgba(34,211,238,0.35)" : "1px solid rgba(255,255,255,0.07)",
                  boxShadow: active ? "0 0 20px rgba(34,211,238,0.12)" : "none",
                }}
              >
                <span
                  className="text-[11px] font-bold uppercase tracking-[0.1em]"
                  style={{ color: active ? "rgba(34,211,238,0.95)" : "rgba(255,255,255,0.4)" }}
                >
                  {day}
                </span>
                {isToday && (
                  <div
                    className="w-1.5 h-1.5 rounded-full"
                    style={{
                      background: active ? "rgba(34,211,238,0.9)" : "rgba(255,255,255,0.3)",
                      boxShadow: active ? "0 0 5px rgba(34,211,238,0.8)" : "none",
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/20 px-5 md:px-9">
        Tap a meal to expand · use steppers to recalculate macros · ↺ to swap dish
      </p>

      {/* Meal cards */}
      <div className="px-4 md:px-8 space-y-4">
        {meals.map((meal) => (
          <MealCard key={`${selectedDay}-${meal.id}`} mealBase={meal} dayKey={`${selectedDay}`} />
        ))}
      </div>
    </motion.div>
  );
}
