import { Router, type IRouter } from "express";
import { db, biometricLogsTable } from "@workspace/db";
import { SimulateBiometricsBody } from "@workspace/api-zod";

const router: IRouter = Router();

type ScenarioKey = "bad_sleep_high_stress" | "high_recovery" | "moderate" | "random";

function generateBiometrics(scenario: ScenarioKey) {
  const rand = (min: number, max: number) =>
    Math.round((Math.random() * (max - min) + min) * 10) / 10;

  switch (scenario) {
    case "bad_sleep_high_stress":
      return {
        hrvScore: rand(18, 32),
        sleepScore: rand(30, 55),
        glucoseLevel: rand(130, 185),
        restingHeartRate: rand(72, 90),
        recoveryScore: rand(20, 40),
        stressIndex: rand(7.5, 9.8),
      };
    case "high_recovery":
      return {
        hrvScore: rand(68, 95),
        sleepScore: rand(82, 98),
        glucoseLevel: rand(80, 100),
        restingHeartRate: rand(48, 62),
        recoveryScore: rand(80, 99),
        stressIndex: rand(1.2, 3.0),
      };
    case "moderate":
      return {
        hrvScore: rand(40, 60),
        sleepScore: rand(60, 75),
        glucoseLevel: rand(95, 120),
        restingHeartRate: rand(60, 72),
        recoveryScore: rand(55, 70),
        stressIndex: rand(3.5, 5.5),
      };
    case "random":
    default: {
      const scenarios: ScenarioKey[] = ["bad_sleep_high_stress", "high_recovery", "moderate"];
      const picked = scenarios[Math.floor(Math.random() * scenarios.length)] as ScenarioKey;
      return generateBiometrics(picked);
    }
  }
}

router.post("/simulate", async (req, res): Promise<void> => {
  const parsed = SimulateBiometricsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const scenario = parsed.data.scenario as ScenarioKey;
  const biometrics = generateBiometrics(scenario);

  const [log] = await db
    .insert(biometricLogsTable)
    .values({
      ...biometrics,
      scenario,
      recordedAt: new Date(),
    })
    .returning();

  res.json(log);
});

export default router;
