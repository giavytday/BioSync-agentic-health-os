import { pgTable, text, boolean, timestamp } from "drizzle-orm/pg-core";

export const userProfilesTable = pgTable("user_profiles", {
  id: text("id").primaryKey().default("demo-user-1"),
  name: text("name").notNull().default(""),
  primaryGoal: text("primary_goal").notNull().default("PERFORMANCE"),
  connectedDevice: text("connected_device").notNull().default("NONE"),
  onboardingCompleted: boolean("onboarding_completed").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type UserProfile = typeof userProfilesTable.$inferSelect;
export type InsertUserProfile = typeof userProfilesTable.$inferInsert;
