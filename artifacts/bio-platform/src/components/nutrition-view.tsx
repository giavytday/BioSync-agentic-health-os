import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown, Droplets, Beef, Wheat, Flame, RefreshCw,
  Clock, X, ShoppingCart, ArrowLeft, Check,
} from "lucide-react";
import type { ViewMode } from "@/pages/home";

// ── Types & helpers ───────────────────────────────────────────────────────────

type IngredientDef = {
  name: string; defaultQty: number; minQty: number; maxQty: number;
  step: number; unit: string; cals: number; p: number; c: number; f: number;
};
type MealDef = {
  id: string; label: "Breakfast" | "Lunch" | "Dinner"; time: string;
  image: string; prepTime: string; cookTime: string;
  ingredients: IngredientDef[]; steps: string[];
};
type DayPlan = { breakfast: MealDef; lunch: MealDef; dinner: MealDef };
type GroceryItem = { name: string };
type GroceryCategory = { category: string; emoji: string; color: string; items: GroceryItem[] };

function ing(
  name: string, dq: number, mn: number, mx: number,
  st: number, unit: string, cals: number, p: number, c: number, f: number
): IngredientDef { return { name, defaultQty: dq, minQty: mn, maxQty: mx, step: st, unit, cals, p, c, f }; }

function round1(n: number) { return Math.round(n * 10) / 10; }
function fmt(n: number) { return Math.round(n).toString(); }
type Macros = { cal: number; p: number; c: number; f: number };

function calcTotals(meal: MealDef, qtys: Record<string, number>): Macros {
  return meal.ingredients.reduce(
    (acc, i) => {
      const q = qtys[i.name] ?? i.defaultQty;
      return { cal: acc.cal + q * i.cals, p: acc.p + q * i.p, c: acc.c + q * i.c, f: acc.f + q * i.f };
    },
    { cal: 0, p: 0, c: 0, f: 0 }
  );
}

// ── Store-unit conversion ────────────────────────────────────────────────────

const STORE_UNIT_MAP: Record<string, string> = {
  "Whey Protein":       "1 Tub (2 lbs)",
  "Whole Eggs":         "1 Carton (12 ct)",
  "Hard-Boiled Eggs":   "1 Carton (12 ct)",
  "Olive Oil":          "1 Bottle (16 oz)",
  "Mixed Greens":       "1 Clamshell (5 oz)",
  "Almond Butter":      "1 Jar (16 oz)",
  "Brown Rice":         "1 Bag (2 lbs)",
  "Jasmine Rice":       "1 Bag (2 lbs)",
  "Quinoa":             "1 Bag (16 oz)",
  "Rolled Oats":        "1 Canister (42 oz)",
  "Salmon Fillet":      "2 Fillets (~12 oz ea.)",
  "Chicken Breast":     "1 Pack (2 lbs)",
  "Grass-Fed Sirloin":  "1 Pack (16 oz)",
  "Turkey Breast":      "1 Pack (16 oz)",
  "Yellowfin Tuna":     "2 Cans (~10 oz)",
  "Large Shrimp":       "1 Bag (12 oz)",
  "Smoked Salmon":      "1 Pack (4 oz)",
  "Whole Milk":         "1 Half Gallon",
  "Cream Cheese":       "1 Block (8 oz)",
  "Butter":             "1 Pack (4 sticks)",
  "Ghee":               "1 Jar (7.5 oz)",
  "Feta Cheese":        "1 Block (6 oz)",
  "Blueberries":        "1 Pint (~6 oz)",
  "Cherry Tomatoes":    "1 Pint",
  "Avocado":            "4-Pack Bag",
  "Broccoli":           "1 Head (~1 lb)",
  "Broccolini":         "1 Bunch",
  "Asparagus":          "1 Bunch (~1 lb)",
  "Sweet Potato":       "2–3 Medium",
  "Baby Potatoes":      "1 Bag (24 oz)",
  "Snap Peas":          "1 Bag (8 oz)",
  "Red Onion":          "2 Medium",
  "Kalamata Olives":    "1 Jar (6 oz)",
  "Roasted Peppers":    "1 Jar (12 oz)",
  "Capers":             "1 Jar (3.5 oz)",
  "Sourdough Toast":    "1 Artisan Loaf",
  "Dijon Vinaigrette":  "1 Bottle (12 oz)",
  "Lemon Tahini":       "1 Jar (8 oz)",
  "Sesame Oil":         "1 Bottle (8 oz)",
  "Coconut Aminos":     "1 Bottle (8 oz)",
  "Rosemary Sprig":     "1 Fresh Bundle",
  "Lemon Juice":        "1 Bottle (4 oz)",
};

function convertToStoreUnit(name: string): string {
  return STORE_UNIT_MAP[name] ?? `See label`;
}

// ── Category map ─────────────────────────────────────────────────────────────

const CATEGORY_MAP: Record<string, { cat: string; emoji: string; color: string }> = {
  "Avocado":            { cat: "Produce",        emoji: "🥬", color: "rgba(52,211,153,0.9)"  },
  "Blueberries":        { cat: "Produce",        emoji: "🥬", color: "rgba(52,211,153,0.9)"  },
  "Broccoli":           { cat: "Produce",        emoji: "🥬", color: "rgba(52,211,153,0.9)"  },
  "Cherry Tomatoes":    { cat: "Produce",        emoji: "🥬", color: "rgba(52,211,153,0.9)"  },
  "Snap Peas":          { cat: "Produce",        emoji: "🥬", color: "rgba(52,211,153,0.9)"  },
  "Broccolini":         { cat: "Produce",        emoji: "🥬", color: "rgba(52,211,153,0.9)"  },
  "Red Onion":          { cat: "Produce",        emoji: "🥬", color: "rgba(52,211,153,0.9)"  },
  "Mixed Greens":       { cat: "Produce",        emoji: "🥬", color: "rgba(52,211,153,0.9)"  },
  "Asparagus":          { cat: "Produce",        emoji: "🥬", color: "rgba(52,211,153,0.9)"  },
  "Sweet Potato":       { cat: "Produce",        emoji: "🥬", color: "rgba(52,211,153,0.9)"  },
  "Baby Potatoes":      { cat: "Produce",        emoji: "🥬", color: "rgba(52,211,153,0.9)"  },
  "Chicken Breast":     { cat: "Proteins",       emoji: "🥩", color: "rgba(248,113,113,0.9)" },
  "Salmon Fillet":      { cat: "Proteins",       emoji: "🥩", color: "rgba(248,113,113,0.9)" },
  "Grass-Fed Sirloin":  { cat: "Proteins",       emoji: "🥩", color: "rgba(248,113,113,0.9)" },
  "Turkey Breast":      { cat: "Proteins",       emoji: "🥩", color: "rgba(248,113,113,0.9)" },
  "Yellowfin Tuna":     { cat: "Proteins",       emoji: "🥩", color: "rgba(248,113,113,0.9)" },
  "Large Shrimp":       { cat: "Proteins",       emoji: "🥩", color: "rgba(248,113,113,0.9)" },
  "Whole Eggs":         { cat: "Proteins",       emoji: "🥩", color: "rgba(248,113,113,0.9)" },
  "Smoked Salmon":      { cat: "Proteins",       emoji: "🥩", color: "rgba(248,113,113,0.9)" },
  "Whey Protein":       { cat: "Proteins",       emoji: "🥩", color: "rgba(248,113,113,0.9)" },
  "Hard-Boiled Eggs":   { cat: "Proteins",       emoji: "🥩", color: "rgba(248,113,113,0.9)" },
  "Whole Milk":         { cat: "Dairy",          emoji: "🧀", color: "rgba(251,191,36,0.9)"  },
  "Cream Cheese":       { cat: "Dairy",          emoji: "🧀", color: "rgba(251,191,36,0.9)"  },
  "Butter":             { cat: "Dairy",          emoji: "🧀", color: "rgba(251,191,36,0.9)"  },
  "Ghee":               { cat: "Dairy",          emoji: "🧀", color: "rgba(251,191,36,0.9)"  },
  "Feta Cheese":        { cat: "Dairy",          emoji: "🧀", color: "rgba(251,191,36,0.9)"  },
  "Rolled Oats":        { cat: "Pantry",         emoji: "🫙", color: "rgba(34,211,238,0.9)"  },
  "Brown Rice":         { cat: "Pantry",         emoji: "🫙", color: "rgba(34,211,238,0.9)"  },
  "Jasmine Rice":       { cat: "Pantry",         emoji: "🫙", color: "rgba(34,211,238,0.9)"  },
  "Quinoa":             { cat: "Pantry",         emoji: "🫙", color: "rgba(34,211,238,0.9)"  },
  "Olive Oil":          { cat: "Pantry",         emoji: "🫙", color: "rgba(34,211,238,0.9)"  },
  "Almond Butter":      { cat: "Pantry",         emoji: "🫙", color: "rgba(34,211,238,0.9)"  },
  "Sesame Oil":         { cat: "Pantry",         emoji: "🫙", color: "rgba(34,211,238,0.9)"  },
  "Coconut Aminos":     { cat: "Pantry",         emoji: "🫙", color: "rgba(34,211,238,0.9)"  },
  "Capers":             { cat: "Pantry",         emoji: "🫙", color: "rgba(34,211,238,0.9)"  },
  "Sourdough Toast":    { cat: "Pantry",         emoji: "🫙", color: "rgba(34,211,238,0.9)"  },
  "Dijon Vinaigrette":  { cat: "Pantry",         emoji: "🫙", color: "rgba(34,211,238,0.9)"  },
  "Lemon Tahini":       { cat: "Pantry",         emoji: "🫙", color: "rgba(34,211,238,0.9)"  },
  "Kalamata Olives":    { cat: "Pantry",         emoji: "🫙", color: "rgba(34,211,238,0.9)"  },
  "Roasted Peppers":    { cat: "Pantry",         emoji: "🫙", color: "rgba(34,211,238,0.9)"  },
  "Rosemary Sprig":     { cat: "Herbs & Spices", emoji: "🌿", color: "rgba(167,139,250,0.9)" },
  "Lemon Juice":        { cat: "Herbs & Spices", emoji: "🌿", color: "rgba(167,139,250,0.9)" },
};

const CAT_ORDER = ["Produce", "Proteins", "Dairy", "Pantry", "Herbs & Spices"];

// ── Meal title lookup ─────────────────────────────────────────────────────────

const MEAL_TITLES: Record<string, string> = {
  b0: "Protein Oats Bowl",     b1: "Avocado Egg Toast",    b2: "Smoked Salmon Scramble",
  l0: "Chicken Power Bowl",    l1: "Tuna Niçoise Salad",   l2: "Turkey Quinoa Bowl",
  d0: "Herb-Crusted Salmon",   d1: "Grass-Fed Sirloin",    d2: "Thai Shrimp Stir-Fry",
};
const mealTitle = (id: string) => MEAL_TITLES[id] ?? id;

// ── Meal Data ─────────────────────────────────────────────────────────────────

const BREAKFAST: MealDef[] = [
  {
    id: "b0", label: "Breakfast", time: "7:30 AM",
    image: "https://images.unsplash.com/photo-1517093602195-b40af9688b0a?w=900&q=95&auto=format&fit=crop",
    prepTime: "5 min", cookTime: "10 min",
    ingredients: [
      ing("Rolled Oats",   1,   0.5, 3,   0.5, "cup",   150, 5,   27,  3  ),
      ing("Whey Protein",  1,   0,   3,   1,   "scoop", 120, 24,  3,   1.5),
      ing("Blueberries",   0.5, 0,   2,   0.25,"cup",   42,  0.5, 10,  0  ),
      ing("Almond Butter", 2,   0,   4,   0.5, "tbsp",  98,  3.5, 3,   9  ),
      ing("Whole Milk",    6,   0,   12,  1,   "fl oz", 19,  1,   1.5, 1  ),
    ],
    steps: [
      "Bring 1¼ cups of water to a boil in a saucepan over medium-high heat.",
      "Stir in rolled oats, reduce heat to medium, and cook 5 minutes until creamy.",
      "Remove from heat and stir in whey protein until fully dissolved.",
      "Pour milk over the oats and top with blueberries and a drizzle of almond butter.",
      "Let cool 2 minutes before eating — protein thickens if eaten too hot.",
    ],
  },
  {
    id: "b1", label: "Breakfast", time: "7:30 AM",
    image: "https://images.unsplash.com/photo-1525351484163-7529414f2171?w=900&q=95&auto=format&fit=crop",
    prepTime: "5 min", cookTime: "8 min",
    ingredients: [
      ing("Whole Eggs",      3, 1, 5, 1,   "large", 70,  6,   0.5, 5  ),
      ing("Sourdough Toast", 2, 1, 4, 1,   "slice", 80,  3,   15,  1  ),
      ing("Avocado",         4, 1, 8, 0.5, "oz",    45,  0.5, 2.5, 4  ),
      ing("Cherry Tomatoes", 4, 0, 8, 1,   "oz",    18,  0.8, 3.8, 0.2),
      ing("Olive Oil",       1, 0, 3, 0.5, "tbsp",  119, 0,   0,   14 ),
    ],
    steps: [
      "Toast sourdough slices until golden-brown. Rub with half a garlic clove.",
      "Mash avocado with sea salt, lemon juice, and red pepper flakes.",
      "Spread avocado generously on each toast slice.",
      "Heat olive oil over medium; crack eggs in, cook until whites are just set.",
      "Place eggs over avocado toast, top with halved cherry tomatoes and flaky salt.",
    ],
  },
  {
    id: "b2", label: "Breakfast", time: "7:30 AM",
    image: "https://images.unsplash.com/photo-1604909052743-94e838986d24?w=900&q=95&auto=format&fit=crop",
    prepTime: "8 min", cookTime: "6 min",
    ingredients: [
      ing("Smoked Salmon", 3, 1, 6, 1,   "oz",   50,  7,   0,   2.5),
      ing("Whole Eggs",    3, 1, 5, 1,   "large",70,  6,   0.5, 5  ),
      ing("Cream Cheese",  2, 0, 4, 0.5, "tbsp", 50,  1,   1,   5  ),
      ing("Red Onion",     2, 0, 4, 0.5, "oz",   11,  0.3, 2.5, 0  ),
      ing("Capers",        1, 0, 3, 0.5, "tbsp", 2,   0.2, 0.3, 0.1),
    ],
    steps: [
      "Dice red onion finely; rinse capers and pat dry.",
      "Whisk eggs with salt and white pepper.",
      "Heat non-stick pan over medium-low with a knob of butter.",
      "Add eggs, stir slowly — remove from heat while still soft.",
      "Plate scrambled eggs with smoked salmon, cream cheese, onion, and capers.",
    ],
  },
];

const LUNCH: MealDef[] = [
  {
    id: "l0", label: "Lunch", time: "12:30 PM",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=900&q=95&auto=format&fit=crop",
    prepTime: "10 min", cookTime: "15 min",
    ingredients: [
      ing("Chicken Breast", 6, 2, 12, 1,   "oz",   33,  7,   0,  0.7),
      ing("Brown Rice",     1, 0, 2,  0.25,"cup",  216, 4.5, 45, 1.8),
      ing("Broccoli",       4, 0, 8,  1,   "oz",   10,  0.8, 2,  0.1),
      ing("Olive Oil",      1, 0, 3,  0.5, "tbsp", 119, 0,   0,  14 ),
      ing("Avocado",        3, 0, 6,  0.5, "oz",   45,  0.5, 2.5,4  ),
    ],
    steps: [
      "Season chicken with kosher salt, black pepper, garlic powder.",
      "Sear in cast-iron with olive oil over medium-high, 5–6 min per side.",
      "Rest 5 min then slice against the grain into ½-inch strips.",
      "Cook rice per package. Steam broccoli 4–5 min until tender-crisp.",
      "Assemble: rice base, sliced chicken, broccoli, fanned avocado, hot sauce drizzle.",
    ],
  },
  {
    id: "l1", label: "Lunch", time: "12:30 PM",
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=900&q=95&auto=format&fit=crop",
    prepTime: "12 min", cookTime: "0 min",
    ingredients: [
      ing("Yellowfin Tuna",  5, 2, 8, 1,   "oz",   37,  8,   0,  0.4),
      ing("Mixed Greens",    3, 1, 6, 1,   "oz",   5,   0.5, 0.8,0.1),
      ing("Kalamata Olives", 1, 0, 3, 0.5, "oz",   35,  0.3, 1,  3.3),
      ing("Hard-Boiled Eggs",2, 1, 4, 1,   "large",70,  6,   0.5,5  ),
      ing("Dijon Vinaigrette",2,1, 4, 0.5, "tbsp", 35,  0.1, 1,  3.5),
    ],
    steps: [
      "Drain and flake tuna; season with lemon juice, salt, cracked pepper.",
      "Hard-boil eggs 9 min, ice water bath, peel and halve.",
      "Arrange mixed greens on plate as base.",
      "Top with tuna, halved eggs, olives, cherry tomatoes in separate sections.",
      "Drizzle Dijon vinaigrette just before serving.",
    ],
  },
  {
    id: "l2", label: "Lunch", time: "12:30 PM",
    image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=900&q=95&auto=format&fit=crop",
    prepTime: "8 min", cookTime: "15 min",
    ingredients: [
      ing("Turkey Breast",   5, 2, 10,1,   "oz",   40,  8,   0,  0.5),
      ing("Quinoa",          1, 0, 2, 0.25,"cup",  222, 8,   39, 3.5),
      ing("Roasted Peppers", 3, 0, 6, 1,   "oz",   15,  0.5, 3,  0.1),
      ing("Feta Cheese",     1, 0, 3, 0.5, "oz",   75,  4,   1,  6  ),
      ing("Lemon Tahini",    2, 1, 4, 0.5, "tbsp", 45,  1.5, 2,  3.5),
    ],
    steps: [
      "Cook quinoa in salted broth (1 cup quinoa : 2 cups broth, ~15 min).",
      "Slice roasted peppers into strips; crumble feta.",
      "Slice turkey breast thinly against the grain.",
      "Assemble: quinoa base, turkey, peppers, feta, fresh herbs.",
      "Drizzle lemon tahini dressing and serve with lemon wedge.",
    ],
  },
];

const DINNER: MealDef[] = [
  {
    id: "d0", label: "Dinner", time: "6:30 PM",
    image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=900&q=95&auto=format&fit=crop",
    prepTime: "10 min", cookTime: "18 min",
    ingredients: [
      ing("Salmon Fillet", 6, 3, 10,0.5,"oz",   50,  6.5,0,   3.2),
      ing("Sweet Potato",  7, 3, 12,1,  "oz",   24,  0.5,5.5, 0.1),
      ing("Asparagus",     4, 2, 8, 1,  "oz",   6,   0.6,1.1, 0.1),
      ing("Butter",        1, 0, 3, 0.5,"tbsp", 102, 0.1,0,   11.5),
      ing("Lemon Juice",   1, 0, 3, 0.5,"tbsp", 4,   0.1,1.3, 0  ),
    ],
    steps: [
      "Preheat oven to 400 °F. Cube sweet potato, toss with olive oil and salt.",
      "Roast sweet potato 20–22 min until caramelized at edges.",
      "Pat salmon dry; season with salt, pepper, lemon zest.",
      "Sear salmon in butter, skin-side down, medium-high 4 min.",
      "Flip and finish in oven 4 min. Grill asparagus alongside 5 min.",
      "Plate with sweet potato, salmon skin-side up, asparagus, lemon drizzle.",
    ],
  },
  {
    id: "d1", label: "Dinner", time: "6:30 PM",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=900&q=95&auto=format&fit=crop",
    prepTime: "10 min", cookTime: "20 min",
    ingredients: [
      ing("Grass-Fed Sirloin",6,3,10,0.5,"oz",   55,  7.5,0,  3  ),
      ing("Baby Potatoes",    5,2,10,1,  "oz",   22,  0.5,5,  0.1),
      ing("Broccolini",       4,2, 8,1,  "oz",   12,  1.2,1.8,0.2),
      ing("Ghee",             1,0, 2,0.5,"tbsp", 130, 0,  0,  15 ),
      ing("Rosemary Sprig",   2,1, 4,1,  "sprig",2,   0.1,0.3,0  ),
    ],
    steps: [
      "Rest steak at room temp 30 min. Pat dry, season generously.",
      "Halve baby potatoes, toss with ghee, rosemary, salt. Roast 425 °F for 25 min.",
      "Heat cast-iron over high until smoking. Add ghee.",
      "Sear steak 3–4 min per side for medium-rare (130–135 °F).",
      "Rest steak 8 min tented with foil. Blanch broccolini 3 min.",
      "Slice against the grain, serve over potatoes with broccolini and pan drippings.",
    ],
  },
  {
    id: "d2", label: "Dinner", time: "6:30 PM",
    image: "https://images.unsplash.com/photo-1516100882582-96a9ce8f5715?w=900&q=95&auto=format&fit=crop",
    prepTime: "15 min", cookTime: "10 min",
    ingredients: [
      ing("Large Shrimp",    6, 3, 12,1,   "oz",   30,  6,  0.5,0.5),
      ing("Jasmine Rice",    1, 0, 2, 0.25,"cup",  206, 4,  45, 0.5),
      ing("Snap Peas",       3, 1, 6, 1,   "oz",   14,  0.9,2.5,0.1),
      ing("Coconut Aminos",  2, 1, 4, 0.5, "tbsp", 10,  0.1,2,  0  ),
      ing("Sesame Oil",      1, 0, 2, 0.5, "tbsp", 120, 0,  0,  14 ),
    ],
    steps: [
      "Cook jasmine rice per package; fluff and season with a drop of sesame oil.",
      "Toss shrimp with coconut aminos, garlic, ginger, chili flakes for 5 min.",
      "Heat wok over maximum heat until smoking. Add sesame oil.",
      "Stir-fry shrimp 1–2 min per side until pink and curled.",
      "Add snap peas and stir-fry 2 min until bright green and crisp.",
      "Serve over rice; garnish with sesame seeds and sliced scallion.",
    ],
  },
];

const WEEK: DayPlan[] = [
  { breakfast: BREAKFAST[0], lunch: LUNCH[0], dinner: DINNER[0] },
  { breakfast: BREAKFAST[1], lunch: LUNCH[1], dinner: DINNER[1] },
  { breakfast: BREAKFAST[2], lunch: LUNCH[2], dinner: DINNER[2] },
  { breakfast: BREAKFAST[0], lunch: LUNCH[0], dinner: DINNER[2] },
  { breakfast: BREAKFAST[1], lunch: LUNCH[2], dinner: DINNER[0] },
  { breakfast: BREAKFAST[2], lunch: LUNCH[1], dinner: DINNER[1] },
  { breakfast: BREAKFAST[0], lunch: LUNCH[0], dinner: DINNER[0] },
];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// ── Grocery List Builder ──────────────────────────────────────────────────────

function buildGroceryList(): GroceryCategory[] {
  const seen = new Set<string>();
  const byCategory: Record<string, GroceryItem[]> = {};
  for (const day of WEEK) {
    for (const meal of [day.breakfast, day.lunch, day.dinner]) {
      for (const i of meal.ingredients) {
        if (seen.has(i.name)) continue;
        seen.add(i.name);
        const meta = CATEGORY_MAP[i.name] ?? { cat: "Other", emoji: "•", color: "rgba(255,255,255,0.6)" };
        if (!byCategory[meta.cat]) byCategory[meta.cat] = [];
        byCategory[meta.cat].push({ name: i.name });
      }
    }
  }
  return CAT_ORDER.filter((c) => byCategory[c]).map((c) => {
    const meta = Object.values(CATEGORY_MAP).find((m) => m.cat === c)!;
    return { category: c, emoji: meta.emoji, color: meta.color, items: byCategory[c] };
  });
}

const GROCERY_LIST = buildGroceryList();

// ── Edge-to-edge banner image (object-cover + gradient blend) ─────────────────

function BannerImage({ src, animated = false }: { src: string; animated?: boolean }) {
  const cls = "absolute inset-0 w-full h-full object-cover";
  return (
    <>
      {animated ? (
        <AnimatePresence mode="wait">
          <motion.img key={src} src={src}
            initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className={cls}
          />
        </AnimatePresence>
      ) : (
        <img src={src} className={cls} />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-black/50 to-transparent pointer-events-none" />
    </>
  );
}

// ── Reusable dish image — blurred bg + object-contain (used in swap modal grid) ─

function DishImage({ src, animated = false }: { src: string; animated?: boolean }) {
  const imgClass = "absolute inset-0 w-full h-full object-contain";
  return (
    <>
      <img src={src} aria-hidden className="absolute inset-0 w-full h-full object-cover scale-110 pointer-events-none select-none"
        style={{ filter: "blur(28px) brightness(0.22) saturate(1.5)" }} />
      {animated ? (
        <AnimatePresence mode="wait">
          <motion.img key={src} src={src}
            initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className={imgClass}
            style={{ filter: "brightness(0.88) saturate(1.1)" }}
          />
        </AnimatePresence>
      ) : (
        <img src={src} className={imgClass} style={{ filter: "brightness(0.88) saturate(1.1)" }} />
      )}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: "linear-gradient(to bottom, rgba(7,9,18,0.06) 0%, transparent 35%, rgba(7,9,18,0.96) 100%)" }} />
    </>
  );
}

// ── Swap Modal ────────────────────────────────────────────────────────────────

function SwapModal({ pool, currentId, onSelect, onClose }: {
  pool: MealDef[]; currentId: string; onSelect: (m: MealDef) => void; onClose: () => void;
}) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 flex flex-col"
      style={{ zIndex: 60, background: "rgba(0,0,0,0.88)", backdropFilter: "blur(48px) saturate(1.3)", WebkitBackdropFilter: "blur(48px)" }}>
      <div className="flex items-center justify-between px-5 pt-8 pb-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35 mb-0.5">Swap Dish</p>
          <h2 className="text-xl font-semibold text-white">Menu of the Week</h2>
        </div>
        <button onClick={onClose}
          className="w-10 h-10 rounded-full flex items-center justify-center"
          style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)" }}>
          <X className="h-4 w-4 text-white/70" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-8">
        <p className="text-xs text-white/30 mb-4">Select a dish — macros recalculate instantly.</p>
        <div className="grid grid-cols-2 gap-3">
          {pool.map((meal) => {
            const isCurrent = meal.id === currentId;
            return (
              <motion.button key={meal.id} onClick={() => { onSelect(meal); onClose(); }}
                whileTap={{ scale: 0.97 }}
                className="text-left rounded-3xl overflow-hidden"
                style={{
                  border: isCurrent ? "2px solid rgba(34,211,238,0.6)" : "1px solid rgba(255,255,255,0.1)",
                  boxShadow: isCurrent ? "0 0 28px rgba(34,211,238,0.22)" : "none",
                }}>
                {/* HD image — blurred bg + object-contain */}
                <div className="relative overflow-hidden" style={{ aspectRatio: "4/3" }}>
                  <DishImage src={meal.image} />
                  {isCurrent && (
                    <div className="absolute top-3 right-3 rounded-full px-2.5 py-1 flex items-center gap-1.5"
                      style={{ background: "rgba(34,211,238,0.22)", border: "1px solid rgba(34,211,238,0.5)", backdropFilter: "blur(12px)" }}>
                      <Check className="h-2.5 w-2.5 text-cyan-400" />
                      <span className="text-[9px] font-bold text-cyan-400">Current</span>
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <p className="text-[9px] uppercase tracking-[0.12em] text-white/40 mb-0.5">{meal.time}</p>
                    <p className="text-sm font-semibold text-white leading-tight">{mealTitle(meal.id)}</p>
                    <p className="text-[10px] text-white/35 mt-1">{meal.ingredients.length} items · {meal.prepTime} prep</p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function MacroBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-[10px] text-white/30 w-12 text-right shrink-0">{label}</span>
      <div className="flex-1 h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
        <motion.div className="h-full rounded-full"
          initial={{ width: 0 }} animate={{ width: `${Math.min((value / max) * 100, 100)}%` }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          style={{ background: color, boxShadow: `0 0 6px ${color}60` }} />
      </div>
      <span className="text-[10px] font-semibold text-white/55 w-8 shrink-0">{fmt(value)}g</span>
    </div>
  );
}

function IngredientStepper({ ing: i, qty, onChange }: { ing: IngredientDef; qty: number; onChange: (v: number) => void }) {
  const m = { cal: qty * i.cals, p: qty * i.p, c: qty * i.c, f: qty * i.f };
  return (
    <div className="rounded-2xl px-4 py-3.5" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
      <div className="flex items-center gap-3">
        <div className="flex-1 min-w-0"><p className="text-sm font-semibold text-white">{i.name}</p></div>
        <div className="flex items-center rounded-xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.1)" }}>
          <button onClick={() => onChange(Math.max(i.minQty, round1(qty - i.step)))} disabled={qty <= i.minQty}
            className="w-9 h-9 flex items-center justify-center text-sm font-bold text-white/60 disabled:opacity-25 hover:text-white transition-colors"
            style={{ background: "rgba(255,255,255,0.04)" }}>−</button>
          <div className="px-3 h-9 flex items-center justify-center min-w-[72px]"
            style={{ background: "rgba(255,255,255,0.06)", borderLeft: "1px solid rgba(255,255,255,0.08)", borderRight: "1px solid rgba(255,255,255,0.08)" }}>
            <span className="text-xs font-semibold text-white tabular-nums">{qty} {i.unit}</span>
          </div>
          <button onClick={() => onChange(Math.min(i.maxQty, round1(qty + i.step)))} disabled={qty >= i.maxQty}
            className="w-9 h-9 flex items-center justify-center text-sm font-bold text-cyan-400 disabled:opacity-25 hover:text-cyan-300 transition-colors"
            style={{ background: "rgba(255,255,255,0.04)" }}>+</button>
        </div>
      </div>
      <div className="flex gap-4 mt-2">
        {[
          { l: "kcal", v: fmt(m.cal), c: "rgba(255,255,255,0.45)" },
          { l: "P", v: `${fmt(m.p)}g`, c: "rgba(52,211,153,0.8)"  },
          { l: "C", v: `${fmt(m.c)}g`, c: "rgba(34,211,238,0.8)"  },
          { l: "F", v: `${fmt(m.f)}g`, c: "rgba(251,191,36,0.8)"  },
        ].map((x) => (
          <div key={x.l} className="flex items-center gap-1">
            <span className="text-[9px] text-white/25 uppercase">{x.l}</span>
            <span className="text-[10px] font-semibold" style={{ color: x.c }}>{x.v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── PRO Meal Card ─────────────────────────────────────────────────────────────

function MealCard({ mealBase, pool }: { mealBase: MealDef; pool: MealDef[] }) {
  const [meal, setMeal]         = useState(mealBase);
  const [expanded, setExpanded] = useState(false);
  const [showSwap, setShowSwap] = useState(false);
  const [isLogged, setIsLogged] = useState(false);
  const [qtys, setQtys]         = useState<Record<string, number>>(
    () => Object.fromEntries(meal.ingredients.map((i) => [i.name, i.defaultQty]))
  );

  const handleSelectMeal = (m: MealDef) => {
    setMeal(m);
    setQtys(Object.fromEntries(m.ingredients.map((i) => [i.name, i.defaultQty])));
  };

  const totals = calcTotals(meal, qtys);

  return (
    <>
      <div className="rounded-3xl overflow-hidden transition-opacity duration-300"
        style={{ background: "rgba(255,255,255,0.045)", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 24px 64px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.06)", opacity: isLogged ? 0.52 : 1 }}>

        {/* Edge-to-edge banner image */}
        <div role="button" tabIndex={0} onClick={() => setExpanded((v) => !v)}
          onKeyDown={(e) => e.key === "Enter" && setExpanded((v) => !v)}
          className="w-full text-left block cursor-pointer">
          <div className="relative h-48 overflow-hidden">
            <BannerImage src={meal.image} animated />

            {/* Swap button — glass pill top-right */}
            <button onClick={(e) => { e.stopPropagation(); setShowSwap(true); }}
              className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-semibold z-10"
              style={{ background: "rgba(0,0,0,0.40)", border: "1px solid rgba(255,255,255,0.10)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", color: "rgba(255,255,255,0.75)" }}>
              <RefreshCw className="h-3 w-3" /> Swap
            </button>

            {/* Bottom overlay: log checkbox + time + title + calorie pill */}
            <div className="absolute bottom-0 left-0 right-0 px-5 pb-5 flex items-end justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-1.5">
                  {/* Meal log circular checkbox */}
                  <motion.button
                    onClick={(e) => { e.stopPropagation(); setIsLogged((v) => !v); }}
                    whileTap={{ scale: 0.85 }}
                    className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      background:   isLogged ? "rgba(52,211,153,0.22)" : "rgba(0,0,0,0.38)",
                      border:       isLogged ? "2px solid rgba(52,211,153,0.85)" : "2px solid rgba(255,255,255,0.35)",
                      boxShadow:    isLogged ? "0 0 14px rgba(52,211,153,0.55)" : "none",
                      backdropFilter: "blur(8px)",
                    }}>
                    <AnimatePresence>
                      {isLogged && (
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                          transition={{ type: "spring", stiffness: 420, damping: 18 }}>
                          <Check className="h-3 w-3 text-emerald-400" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.button>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/50">{meal.time}</p>
                </div>
                <p className="text-2xl font-semibold text-white leading-tight">{mealTitle(meal.id)}</p>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-2 rounded-2xl"
                style={{ background: "rgba(0,0,0,0.52)", border: "1px solid rgba(255,255,255,0.18)", backdropFilter: "blur(16px)" }}>
                <span className="text-base font-semibold text-white">{fmt(totals.cal)}</span>
                <span className="text-xs text-white/50">kcal</span>
                <ChevronDown className="h-3.5 w-3.5 text-white/40 ml-0.5 transition-transform duration-300"
                  style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }} />
              </div>
            </div>
          </div>
        </div>

        {/* Macro bars */}
        <div className="px-5 py-3.5" style={{ borderBottom: expanded ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
          <div className="space-y-1.5">
            <MacroBar label="Protein" value={totals.p} max={60}  color="rgba(52,211,153,0.85)"  />
            <MacroBar label="Carbs"   value={totals.c} max={80}  color="rgba(34,211,238,0.85)"  />
            <MacroBar label="Fats"    value={totals.f} max={40}  color="rgba(251,191,36,0.85)"  />
          </div>
        </div>

        {/* Expanded */}
        <AnimatePresence>
          {expanded && (
            <motion.div key="exp"
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              style={{ overflow: "hidden" }}>
              {/* Steppers */}
              <div className="px-5 pt-4 pb-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/30 mb-3">
                  Ingredients — adjust to recalculate
                </p>
                <div className="space-y-2">
                  {meal.ingredients.map((i) => (
                    <IngredientStepper key={i.name} ing={i} qty={qtys[i.name] ?? i.defaultQty}
                      onChange={(v) => setQtys((p) => ({ ...p, [i.name]: v }))} />
                  ))}
                </div>
              </div>

              {/* Nutrition label */}
              <div className="px-5 py-4">
                <div className="rounded-2xl overflow-hidden"
                  style={{ background: "rgba(0,0,0,0.45)", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)" }}>
                  <div className="px-4 py-2.5 flex items-center gap-2" style={{ borderBottom: "2px solid rgba(255,255,255,0.1)" }}>
                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_6px_rgba(34,211,238,0.8)]" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/45">Nutrition Facts · Live</p>
                  </div>
                  <div className="px-4 py-3 grid grid-cols-4 gap-2">
                    {[
                      { icon: <Flame className="h-3.5 w-3.5" />,    l: "Calories", v: fmt(totals.cal), c: "rgba(255,255,255,0.7)",  bg: "rgba(255,255,255,0.04)", b: "rgba(255,255,255,0.08)" },
                      { icon: <Beef className="h-3.5 w-3.5" />,     l: "Protein",  v: fmt(totals.p),   c: "rgba(52,211,153,0.95)",  bg: "rgba(52,211,153,0.07)",  b: "rgba(52,211,153,0.18)"  },
                      { icon: <Wheat className="h-3.5 w-3.5" />,    l: "Carbs",    v: fmt(totals.c),   c: "rgba(34,211,238,0.95)",  bg: "rgba(34,211,238,0.06)",  b: "rgba(34,211,238,0.16)"  },
                      { icon: <Droplets className="h-3.5 w-3.5" />, l: "Fats",     v: fmt(totals.f),   c: "rgba(251,191,36,0.95)",  bg: "rgba(251,191,36,0.07)",  b: "rgba(251,191,36,0.18)"  },
                    ].map((x) => (
                      <div key={x.l} className="flex flex-col items-center gap-1 py-2.5 rounded-xl"
                        style={{ background: x.bg, border: `1px solid ${x.b}` }}>
                        <span style={{ color: x.c }}>{x.icon}</span>
                        <span className="text-base font-semibold" style={{ color: x.c }}>{x.v}</span>
                        <span className="text-[9px] uppercase tracking-[0.1em]" style={{ color: `${x.c}80` }}>{x.l}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Preparation */}
              <div className="mx-5 mb-5 rounded-2xl overflow-hidden"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                <div className="px-4 py-3 flex items-center gap-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/30">Preparation</p>
                  <div className="flex gap-2 ml-auto">
                    {[{ icon: <Clock className="h-3 w-3" />, l: "Prep", v: meal.prepTime }, { icon: <Flame className="h-3 w-3" />, l: "Cook", v: meal.cookTime }].map((t) => (
                      <div key={t.l} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full"
                        style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.09)" }}>
                        <span className="text-white/30">{t.icon}</span>
                        <span className="text-[9px] text-white/50">{t.l}</span>
                        <span className="text-[9px] font-semibold text-white/80">{t.v}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="px-4 py-3 space-y-3">
                  {meal.steps.map((step, i) => (
                    <div key={i} className="flex gap-3">
                      <span className="text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                        style={{ background: "rgba(34,211,238,0.12)", color: "rgba(34,211,238,0.7)", border: "1px solid rgba(34,211,238,0.2)" }}>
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

      <AnimatePresence>
        {showSwap && <SwapModal pool={pool} currentId={meal.id} onSelect={handleSelectMeal} onClose={() => setShowSwap(false)} />}
      </AnimatePresence>
    </>
  );
}

// ── FLOW Menu Card (restaurant-style, no macro data) ──────────────────────────

const MEAL_DESCRIPTIONS: Record<string, string> = {
  b0: "Warm oats, wild blueberries & almond butter",
  b1: "Sourdough, poached egg & smashed avocado",
  b2: "Soft-scrambled eggs with cured Atlantic salmon",
  l0: "Pan-seared chicken over brown rice & avocado",
  l1: "Seared yellowfin, soft-boiled egg & olives",
  l2: "Shaved turkey, herbed quinoa & lemon tahini",
  d0: "Butter-basted salmon fillet, roasted sweet potato",
  d1: "Grass-fed sirloin, baby potatoes & broccolini",
  d2: "Wok-fried tiger shrimp, jasmine rice, snap peas",
};

function MenuCard({ mealBase, pool }: { mealBase: MealDef; pool: MealDef[] }) {
  const [meal, setMeal]         = useState(mealBase);
  const [showSwap, setShowSwap] = useState(false);
  const [isLogged, setIsLogged] = useState(false);

  return (
    <>
      <div className="rounded-3xl overflow-hidden transition-opacity duration-300"
        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 20px 56px rgba(0,0,0,0.3)", opacity: isLogged ? 0.52 : 1 }}>
        {/* Edge-to-edge banner image */}
        <div className="relative h-48 overflow-hidden">
          <BannerImage src={meal.image} animated />

          {/* Swap button — glass pill top-right */}
          <button onClick={() => setShowSwap(true)}
            className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-semibold z-10"
            style={{ background: "rgba(0,0,0,0.40)", border: "1px solid rgba(255,255,255,0.10)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", color: "rgba(255,255,255,0.75)" }}>
            <RefreshCw className="h-3 w-3" /> Swap
          </button>

          {/* Meal slot badge + log circular checkbox */}
          <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
            <motion.button
              onClick={() => setIsLogged((v) => !v)}
              whileTap={{ scale: 0.85 }}
              className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
              style={{
                background:     isLogged ? "rgba(52,211,153,0.22)" : "rgba(0,0,0,0.38)",
                border:         isLogged ? "2px solid rgba(52,211,153,0.85)" : "2px solid rgba(255,255,255,0.35)",
                boxShadow:      isLogged ? "0 0 14px rgba(52,211,153,0.55)" : "none",
                backdropFilter: "blur(8px)",
              }}>
              <AnimatePresence>
                {isLogged && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 420, damping: 18 }}>
                    <Check className="h-3 w-3 text-emerald-400" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
            <div className="px-2.5 py-1 rounded-full"
              style={{ background: "rgba(7,9,18,0.65)", border: "1px solid rgba(255,255,255,0.15)", backdropFilter: "blur(12px)" }}>
              <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/55">{meal.time}</span>
            </div>
          </div>

          {/* Text overlay */}
          <div className="absolute bottom-0 left-0 right-0 px-6 pb-6">
            <p className="text-2xl font-light text-white tracking-tight leading-tight">
              {mealTitle(meal.id)}
            </p>
            <p className="text-sm text-white/45 mt-1.5 font-light italic leading-snug">
              {MEAL_DESCRIPTIONS[meal.id]}
            </p>
          </div>
        </div>

        {/* Minimal footer */}
        <div className="px-5 py-3.5 flex items-center gap-4">
          {[{ icon: <Clock className="h-3 w-3" />, v: `Prep ${meal.prepTime}` }, { icon: <Flame className="h-3 w-3" />, v: `Cook ${meal.cookTime}` }].map((t, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <span className="text-white/25">{t.icon}</span>
              <span className="text-xs text-white/35">{t.v}</span>
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {showSwap && <SwapModal pool={pool} currentId={meal.id} onSelect={(m) => setMeal(m)} onClose={() => setShowSwap(false)} />}
      </AnimatePresence>
    </>
  );
}

// ── Grocery Mode ──────────────────────────────────────────────────────────────

function GroceryMode({ onBack }: { onBack: () => void }) {
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const toggle = (name: string) =>
    setChecked((s) => { const n = new Set(s); n.has(name) ? n.delete(name) : n.add(name); return n; });
  const total = GROCERY_LIST.reduce((a, c) => a + c.items.length, 0);
  const done = checked.size;

  return (
    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="px-4 md:px-8 pb-16">

      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/35 mb-0.5">Weekly Grocery List</p>
          <h2 className="text-xl font-semibold text-white">
            {done} / {total} <span className="text-white/30 font-light text-base">items</span>
          </h2>
        </div>
        <button onClick={onBack}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-semibold min-h-[44px]"
          style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.65)" }}>
          <ArrowLeft className="h-3.5 w-3.5" /> Meal Plan
        </button>
      </div>

      {/* Progress */}
      <div className="h-1 rounded-full bg-white/[0.07] overflow-hidden mb-6">
        <motion.div className="h-full rounded-full"
          initial={{ width: 0 }} animate={{ width: `${(done / total) * 100}%` }}
          style={{ background: "rgba(52,211,153,0.8)", boxShadow: "0 0 8px rgba(52,211,153,0.5)" }}
          transition={{ duration: 0.4 }} />
      </div>

      {/* Categories */}
      <div className="space-y-4">
        {GROCERY_LIST.map((cat) => (
          <div key={cat.category} className="rounded-3xl overflow-hidden"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <div className="px-5 py-3 flex items-center gap-2.5" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <span className="text-base">{cat.emoji}</span>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: cat.color }}>{cat.category}</span>
              <span className="ml-auto text-[10px] text-white/25">{cat.items.length} items</span>
            </div>
            <div className="px-4 py-2">
              {cat.items.map((item, idx) => {
                const isChecked = checked.has(item.name);
                return (
                  <button key={item.name} onClick={() => toggle(item.name)}
                    className="w-full flex items-center gap-4 py-3.5 text-left min-h-[60px] transition-all duration-200"
                    style={{
                      borderBottom: idx < cat.items.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                      opacity: isChecked ? 0.42 : 1,
                    }}>
                    {/* iOS-style circular checkbox */}
                    <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-200"
                      style={{
                        background: isChecked ? "rgba(52,211,153,0.2)" : "transparent",
                        border: isChecked ? "2px solid rgba(52,211,153,0.75)" : "2px solid rgba(255,255,255,0.22)",
                        boxShadow: isChecked ? "0 0 14px rgba(52,211,153,0.35)" : "none",
                      }}>
                      {isChecked && <Check className="h-3.5 w-3.5 text-emerald-400" />}
                    </div>
                    <div className="flex-1">
                      <span className="text-sm font-semibold text-white"
                        style={{ textDecoration: isChecked ? "line-through" : "none" }}>
                        {item.name}
                      </span>
                    </div>
                    {/* Store-ready unit */}
                    <span className="text-xs text-white/35 text-right shrink-0 max-w-[120px] leading-tight">
                      {convertToStoreUnit(item.name)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// ── Shared top bar (day selector + grocery) ───────────────────────────────────

function TopBar({
  selectedDay, todayIdx, onSelectDay, onGrocery,
}: {
  selectedDay: number; todayIdx: number; onSelectDay: (i: number) => void; onGrocery: () => void;
}) {
  return (
    <div className="px-4 md:px-8 flex items-center gap-3">
      <div className="flex items-center gap-2 overflow-x-auto pb-1 flex-1" style={{ scrollbarWidth: "none" }}>
        {DAYS.map((day, i) => {
          const active = i === selectedDay;
          const isToday = i === todayIdx;
          return (
            <button key={day} onClick={() => onSelectDay(i)}
              className="flex flex-col items-center gap-1 py-2.5 px-4 rounded-2xl transition-all duration-200 shrink-0 min-w-[56px] min-h-[60px]"
              style={{
                background: active ? "rgba(34,211,238,0.14)" : "rgba(255,255,255,0.04)",
                border: active ? "1px solid rgba(34,211,238,0.35)" : "1px solid rgba(255,255,255,0.07)",
                boxShadow: active ? "0 0 20px rgba(34,211,238,0.12)" : "none",
              }}>
              <span className="text-[11px] font-bold uppercase tracking-[0.1em]"
                style={{ color: active ? "rgba(34,211,238,0.95)" : "rgba(255,255,255,0.4)" }}>{day}</span>
              {isToday && (
                <div className="w-1.5 h-1.5 rounded-full"
                  style={{ background: active ? "rgba(34,211,238,0.9)" : "rgba(255,255,255,0.3)", boxShadow: active ? "0 0 5px rgba(34,211,238,0.8)" : "none" }} />
              )}
            </button>
          );
        })}
      </div>
      <button onClick={onGrocery}
        className="shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold min-h-[60px] transition-all duration-200"
        style={{
          background: "linear-gradient(135deg, rgba(52,211,153,0.14), rgba(34,211,238,0.1))",
          border: "1px solid rgba(52,211,153,0.3)",
          color: "rgba(52,211,153,0.95)",
          boxShadow: "0 0 20px rgba(52,211,153,0.12)",
        }}>
        <ShoppingCart className="h-4 w-4" />
        <span className="hidden sm:inline">Grocery</span>
      </button>
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

export function NutritionView({ viewMode }: { viewMode: ViewMode }) {
  const todayIdx = (new Date().getDay() + 6) % 7;
  const [selectedDay, setSelectedDay] = useState(todayIdx);
  const [groceryMode, setGroceryMode] = useState(false);

  const dayPlan = WEEK[selectedDay];

  return (
    <AnimatePresence mode="wait">
      {groceryMode ? (
        <GroceryMode key="grocery" onBack={() => setGroceryMode(false)} />
      ) : viewMode === "FLOW" ? (
        /* ── FLOW: restaurant menu cards, no macro data ── */
        <motion.div key="flow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}
          className="pb-8 space-y-4">
          <TopBar selectedDay={selectedDay} todayIdx={todayIdx} onSelectDay={setSelectedDay} onGrocery={() => setGroceryMode(true)} />
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/20 px-5 md:px-9">
            Today's curated menu — tap ↺ to swap
          </p>
          <div className="px-4 md:px-8 space-y-4">
            <MenuCard key={`${selectedDay}-b-flow`} mealBase={dayPlan.breakfast} pool={BREAKFAST} />
            <MenuCard key={`${selectedDay}-l-flow`} mealBase={dayPlan.lunch}     pool={LUNCH}     />
            <MenuCard key={`${selectedDay}-d-flow`} mealBase={dayPlan.dinner}    pool={DINNER}    />
          </div>
        </motion.div>
      ) : (
        /* ── PRO: full macro tracking ── */
        <motion.div key="pro" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}
          className="pb-8 space-y-4">
          <TopBar selectedDay={selectedDay} todayIdx={todayIdx} onSelectDay={setSelectedDay} onGrocery={() => setGroceryMode(true)} />
          <div className="px-4 md:px-8 space-y-4">
            <MealCard key={`${selectedDay}-b`} mealBase={dayPlan.breakfast} pool={BREAKFAST} />
            <MealCard key={`${selectedDay}-l`} mealBase={dayPlan.lunch}     pool={LUNCH}     />
            <MealCard key={`${selectedDay}-d`} mealBase={dayPlan.dinner}    pool={DINNER}    />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
