import { Router, type IRouter } from "express";
import { db, dailyActionPlansTable } from "@workspace/db";
import { desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/plan/today", async (req, res): Promise<void> => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [plan] = await db
    .select()
    .from(dailyActionPlansTable)
    .orderBy(desc(dailyActionPlansTable.planDate))
    .limit(1);

  if (!plan) {
    res.status(404).json({ error: "No plan generated yet" });
    return;
  }

  res.json(plan);
});

export default router;
