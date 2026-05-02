import { Router, type IRouter } from "express";
import { db, biometricLogsTable, emotionalLogsTable, dailyActionPlansTable } from "@workspace/db";
import { desc, avg } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

const DEFAULT_PROTOCOL = {
  exercise: "45-minute strength training (compound lifts)",
  diet: "High-protein balanced macros — lean protein, complex carbs, vegetables",
  rest: "7-8 hours sleep, 10-minute evening wind-down",
};

function deriveNervousSystemState(hrv: number, sleep: number, stress: number): string {
  const score = (hrv / 100) * 40 + (sleep / 100) * 30 + ((10 - stress) / 10) * 30;
  if (score >= 70) return "Parasympathetic Dominant — High Recovery";
  if (score >= 50) return "Balanced — Moderate Readiness";
  if (score >= 30) return "Sympathetic Activation — Elevated Stress";
  return "Sympathetic Overdrive — Critical Recovery Needed";
}

router.post("/agent/generate-plan", async (req, res): Promise<void> => {
  const [biometric] = await db
    .select()
    .from(biometricLogsTable)
    .orderBy(desc(biometricLogsTable.recordedAt))
    .limit(1);

  const [emotional] = await db
    .select()
    .from(emotionalLogsTable)
    .orderBy(desc(emotionalLogsTable.createdAt))
    .limit(1);

  if (!biometric) {
    res.status(400).json({ error: "No biometric data available. Please simulate data first." });
    return;
  }

  const nervousSystemState = deriveNervousSystemState(
    biometric.hrvScore,
    biometric.sleepScore,
    biometric.stressIndex
  );

  const prompt = `You are an elite Health Supervisor AI for a bio-individuality optimization platform.

CURRENT PATIENT STATE:
- HRV Score: ${biometric.hrvScore} (baseline ~60ms optimal)
- Sleep Score: ${biometric.sleepScore}/100
- Glucose Level: ${biometric.glucoseLevel} mg/dL
- Resting Heart Rate: ${biometric.restingHeartRate} bpm
- Recovery Score: ${biometric.recoveryScore}/100
- Stress Index: ${biometric.stressIndex}/10
- Nervous System State: ${nervousSystemState}
${emotional ? `- Emotional Check-in: "${emotional.content}" (Stress: ${emotional.stressLevel}/10, Emotion: ${emotional.dominantEmotion})` : "- No emotional check-in today"}

DEFAULT DAILY PROTOCOL:
- Exercise: ${DEFAULT_PROTOCOL.exercise}
- Diet: ${DEFAULT_PROTOCOL.diet}
- Rest: ${DEFAULT_PROTOCOL.rest}

TASK: Analyze this patient's current state and determine if any protocol adjustments are needed. Apply bio-individuality principles — the body's current state dictates the optimal intervention.

KEY RULES:
- IF sleep < 60 AND stress > 6 → Replace intense exercise with recovery movement (Zone 2, somatic walk, yoga)
- IF HRV < 35 → Mandatory rest day or very light movement only
- IF glucose > 140 → Anti-inflammatory diet, no refined carbs/sugars
- IF recovery > 80 → Approve high-intensity training
- Consider emotional state as a valid physiological signal

Respond with ONLY valid JSON in this exact format:
{
  "adjustedExercise": "specific exercise recommendation",
  "exerciseChanged": true or false,
  "adjustedDiet": "specific diet recommendation", 
  "dietChanged": true or false,
  "adjustedRest": "specific rest recommendation",
  "restChanged": true or false,
  "supervisorRationale": "2-3 sentence clinical explanation of the adjustments made based on the biomarker data"
}`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5.4",
    max_completion_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    res.status(500).json({ error: "AI agent returned no response" });
    return;
  }

  let agentOutput: {
    adjustedExercise: string;
    exerciseChanged: boolean;
    adjustedDiet: string;
    dietChanged: boolean;
    adjustedRest: string;
    restChanged: boolean;
    supervisorRationale: string;
  };

  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    agentOutput = JSON.parse(jsonMatch ? jsonMatch[0] : content);
  } catch {
    req.log.error({ content }, "Failed to parse AI agent response");
    res.status(500).json({ error: "Failed to parse AI agent response" });
    return;
  }

  const [plan] = await db
    .insert(dailyActionPlansTable)
    .values({
      nervousSystemState,
      originalExercise: DEFAULT_PROTOCOL.exercise,
      adjustedExercise: agentOutput.adjustedExercise,
      exerciseChanged: agentOutput.exerciseChanged,
      originalDiet: DEFAULT_PROTOCOL.diet,
      adjustedDiet: agentOutput.adjustedDiet,
      dietChanged: agentOutput.dietChanged,
      originalRest: DEFAULT_PROTOCOL.rest,
      adjustedRest: agentOutput.adjustedRest,
      restChanged: agentOutput.restChanged,
      supervisorRationale: agentOutput.supervisorRationale,
      planDate: new Date(),
    })
    .returning();

  res.json(plan);
});

router.get("/dashboard/summary", async (req, res): Promise<void> => {
  const [latestBiometric] = await db
    .select()
    .from(biometricLogsTable)
    .orderBy(desc(biometricLogsTable.recordedAt))
    .limit(1);

  const sevenDayAgg = await db
    .select({
      avgHrv: avg(biometricLogsTable.hrvScore),
      avgSleep: avg(biometricLogsTable.sleepScore),
      avgRecovery: avg(biometricLogsTable.recoveryScore),
    })
    .from(biometricLogsTable)
    .limit(7);

  const avgHrv = parseFloat(sevenDayAgg[0]?.avgHrv ?? "0");
  const avgSleep = parseFloat(sevenDayAgg[0]?.avgSleep ?? "0");
  const avgRecovery = parseFloat(sevenDayAgg[0]?.avgRecovery ?? "0");

  let nervousSystemState = "No Data";
  let nervousSystemScore = 0;
  let currentStressIndex = 0;
  let lastUpdated: string | null = null;

  if (latestBiometric) {
    nervousSystemState = deriveNervousSystemState(
      latestBiometric.hrvScore,
      latestBiometric.sleepScore,
      latestBiometric.stressIndex
    );
    nervousSystemScore = Math.round(
      (latestBiometric.hrvScore / 100) * 40 +
      (latestBiometric.sleepScore / 100) * 30 +
      ((10 - latestBiometric.stressIndex) / 10) * 30
    );
    currentStressIndex = latestBiometric.stressIndex;
    lastUpdated = latestBiometric.recordedAt.toISOString();
  }

  const trend =
    avgRecovery >= 75
      ? "improving"
      : avgRecovery >= 50
      ? "stable"
      : "declining";

  res.json({
    nervousSystemState,
    nervousSystemScore,
    avgHrv7Days: Math.round(avgHrv * 10) / 10,
    avgSleep7Days: Math.round(avgSleep * 10) / 10,
    avgRecovery7Days: Math.round(avgRecovery * 10) / 10,
    currentStressIndex: Math.round(currentStressIndex * 10) / 10,
    trend,
    lastUpdated,
  });
});

export default router;
