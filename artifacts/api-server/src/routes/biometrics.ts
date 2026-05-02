import { Router, type IRouter } from "express";
import { db, biometricLogsTable } from "@workspace/db";
import { desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/biometrics/latest", async (req, res): Promise<void> => {
  const [log] = await db
    .select()
    .from(biometricLogsTable)
    .orderBy(desc(biometricLogsTable.recordedAt))
    .limit(1);

  if (!log) {
    res.status(404).json({ error: "No biometric data found" });
    return;
  }

  res.json(log);
});

router.get("/biometrics", async (req, res): Promise<void> => {
  const limitRaw = req.query.limit;
  const limit = limitRaw ? parseInt(String(limitRaw), 10) : 7;

  const logs = await db
    .select()
    .from(biometricLogsTable)
    .orderBy(desc(biometricLogsTable.recordedAt))
    .limit(isNaN(limit) ? 7 : limit);

  res.json(logs);
});

export default router;
