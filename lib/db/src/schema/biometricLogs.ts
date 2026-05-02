import { pgTable, serial, real, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const biometricLogsTable = pgTable("biometric_logs", {
  id: serial("id").primaryKey(),
  hrvScore: real("hrv_score").notNull(),
  sleepScore: real("sleep_score").notNull(),
  glucoseLevel: real("glucose_level").notNull(),
  restingHeartRate: real("resting_heart_rate").notNull(),
  recoveryScore: real("recovery_score").notNull(),
  stressIndex: real("stress_index").notNull(),
  scenario: text("scenario").notNull().default("random"),
  recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertBiometricLogSchema = createInsertSchema(biometricLogsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertBiometricLog = z.infer<typeof insertBiometricLogSchema>;
export type BiometricLog = typeof biometricLogsTable.$inferSelect;
