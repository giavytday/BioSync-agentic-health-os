import { Router, type IRouter } from "express";
import { db, biometricLogsTable, userProfilesTable } from "@workspace/db";
import { SimulateBiometricsBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

type ScenarioKey = "bad_sleep_high_stress" | "high_recovery" | "moderate" | "random";
type DeviceKey = "OURA" | "APPLE_HEALTH" | "NONE";

function generateBiometrics(scenario: ScenarioKey, device: DeviceKey = "NONE") {
  const rand = (min: number, max: number) =>
    Math.round((Math.random() * (max - min) + min) * 10) / 10;

  // Oura: tighter, more precise HRV ranges (ring-grade ECG sensor precision)
  // Apple Health: emphasises readiness/recovery score weighting
  // None: standard ranges
  const hrvPrecision = device === "OURA" ? 0.5 : 1;
  const preciseRand = (min: number, max: number) => {
    const raw = Math.random() * (max - min) + min;
    return Math.round(raw / hrvPrecision) * hrvPrecision;
  };

  let base: ReturnType<typeof rand> extends number
    ? Record<string, number>
    : never;

  switch (scenario) {
    case "bad_sleep_high_stress":
      base = {
        hrvScore: device === "OURA" ? preciseRand(19.5, 31.0) : rand(18, 32),
        sleepScore: device === "APPLE_HEALTH" ? rand(28, 50) : rand(30, 55),
        glucoseLevel: rand(130, 185),
        restingHeartRate: rand(72, 90),
        recoveryScore: device === "APPLE_HEALTH" ? rand(15, 38) : rand(20, 40),
        stressIndex: rand(7.5, 9.8),
      };
      break;
    case "high_recovery":
      base = {
        hrvScore: device === "OURA" ? preciseRand(70.0, 96.5) : rand(68, 95),
        sleepScore: device === "APPLE_HEALTH" ? rand(85, 99) : rand(82, 98),
        glucoseLevel: rand(80, 100),
        restingHeartRate: rand(48, 62),
        recoveryScore: device === "APPLE_HEALTH" ? rand(85, 99) : rand(80, 99),
        stressIndex: rand(1.2, 3.0),
      };
      break;
    case "moderate":
      base = {
        hrvScore: device === "OURA" ? preciseRand(41.5, 59.5) : rand(40, 60),
        sleepScore: rand(60, 75),
        glucoseLevel: rand(95, 120),
        restingHeartRate: rand(60, 72),
        recoveryScore: device === "APPLE_HEALTH" ? rand(58, 72) : rand(55, 70),
        stressIndex: rand(3.5, 5.5),
      };
      break;
    case "random":
    default: {
      const scenarios: ScenarioKey[] = ["bad_sleep_high_stress", "high_recovery", "moderate"];
      const picked = scenarios[Math.floor(Math.random() * scenarios.length)] as ScenarioKey;
      return generateBiometrics(picked, device);
    }
  }

  return base as {
    hrvScore: number;
    sleepScore: number;
    glucoseLevel: number;
    restingHeartRate: number;
    recoveryScore: number;
    stressIndex: number;
  };
}

router.post("/simulate", async (req, res): Promise<void> => {
  const parsed = SimulateBiometricsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // Fetch connected device from user profile to apply device-specific precision
  let connectedDevice: DeviceKey = "NONE";
  try {
    const [profile] = await db
      .select({ connectedDevice: userProfilesTable.connectedDevice })
      .from(userProfilesTable)
      .where(eq(userProfilesTable.id, "demo-user-1"))
      .limit(1);
    if (profile?.connectedDevice) {
      connectedDevice = profile.connectedDevice as DeviceKey;
    }
  } catch {
    // Fallback gracefully if profile table doesn't exist yet
  }

  const scenario = parsed.data.scenario as ScenarioKey;
  const biometrics = generateBiometrics(scenario, connectedDevice);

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
