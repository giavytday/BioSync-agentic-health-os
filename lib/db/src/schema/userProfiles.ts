import { pgTable, text, boolean, timestamp, integer, real } from "drizzle-orm/pg-core";

export const userProfilesTable = pgTable("user_profiles", {
  id: text("id").primaryKey().default("demo-user-1"),
  name: text("name").notNull().default(""),
  primaryGoal: text("primary_goal").notNull().default("HYPERTROPHY"),
  connectedDevice: text("connected_device").notNull().default("NONE"),
  onboardingCompleted: boolean("onboarding_completed").notNull().default(false),

  // ── N=1 Baseline Assessment fields ──────────────────────────────────────────
  age: integer("age"),
  sex: text("sex"),
  weightLbs: real("weight_lbs"),
  heightInches: real("height_inches"),
  activityBaseline: text("activity_baseline"),
  dietaryPreference: text("dietary_preference"),
  dietaryRestrictions: text("dietary_restrictions").array(),
  culinaryFlexibility: integer("culinary_flexibility"),

  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type UserProfile = typeof userProfilesTable.$inferSelect;
export type InsertUserProfile = typeof userProfilesTable.$inferInsert;
