import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const emotionalLogsTable = pgTable("emotional_logs", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  stressLevel: integer("stress_level").notNull(),
  dominantEmotion: text("dominant_emotion").notNull().default("neutral"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertEmotionalLogSchema = createInsertSchema(emotionalLogsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertEmotionalLog = z.infer<typeof insertEmotionalLogSchema>;
export type EmotionalLog = typeof emotionalLogsTable.$inferSelect;
