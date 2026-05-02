import { Router, type IRouter } from "express";
import { db, emotionalLogsTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { CreateEmotionalCheckinBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/emotional/checkin", async (req, res): Promise<void> => {
  const parsed = CreateEmotionalCheckinBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // Derive dominant emotion from stress level and text
  const stressLevel = parsed.data.stressLevel;
  let dominantEmotion = "neutral";
  if (stressLevel >= 8) dominantEmotion = "overwhelmed";
  else if (stressLevel >= 6) dominantEmotion = "stressed";
  else if (stressLevel >= 4) dominantEmotion = "anxious";
  else if (stressLevel >= 2) dominantEmotion = "calm";
  else dominantEmotion = "serene";

  const [log] = await db
    .insert(emotionalLogsTable)
    .values({
      content: parsed.data.content,
      stressLevel: parsed.data.stressLevel,
      dominantEmotion,
    })
    .returning();

  res.status(201).json(log);
});

router.get("/emotional/latest", async (req, res): Promise<void> => {
  const [log] = await db
    .select()
    .from(emotionalLogsTable)
    .orderBy(desc(emotionalLogsTable.createdAt))
    .limit(1);

  if (!log) {
    res.status(404).json({ error: "No emotional log found" });
    return;
  }

  res.json(log);
});

export default router;
