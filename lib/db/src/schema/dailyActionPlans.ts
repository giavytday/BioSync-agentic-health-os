import { pgTable, serial, text, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const dailyActionPlansTable = pgTable("daily_action_plans", {
  id: serial("id").primaryKey(),
  nervousSystemState: text("nervous_system_state").notNull(),
  originalExercise: text("original_exercise").notNull(),
  adjustedExercise: text("adjusted_exercise").notNull(),
  exerciseChanged: boolean("exercise_changed").notNull().default(false),
  originalDiet: text("original_diet").notNull(),
  adjustedDiet: text("adjusted_diet").notNull(),
  dietChanged: boolean("diet_changed").notNull().default(false),
  originalRest: text("original_rest").notNull(),
  adjustedRest: text("adjusted_rest").notNull(),
  restChanged: boolean("rest_changed").notNull().default(false),
  supervisorRationale: text("supervisor_rationale").notNull(),
  planDate: timestamp("plan_date", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertDailyActionPlanSchema = createInsertSchema(dailyActionPlansTable).omit({
  id: true,
  createdAt: true,
});
export type InsertDailyActionPlan = z.infer<typeof insertDailyActionPlanSchema>;
export type DailyActionPlan = typeof dailyActionPlansTable.$inferSelect;
