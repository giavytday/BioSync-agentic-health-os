import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const subjectiveLogsTable = pgTable("subjective_logs", {
  id:                serial("id").primaryKey(),
  perceivedRecovery: integer("perceived_recovery").notNull(),
  mentalBandwidth:   integer("mental_bandwidth").notNull(),
  frictionLog:       text("friction_log"),
  createdAt:         timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSubjectiveLogSchema = createInsertSchema(subjectiveLogsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertSubjectiveLog = z.infer<typeof insertSubjectiveLogSchema>;
export type SubjectiveLog = typeof subjectiveLogsTable.$inferSelect;
