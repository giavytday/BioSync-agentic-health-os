import { Router, type IRouter } from "express";
import { db, biometricLogsTable, emotionalLogsTable, dailyActionPlansTable } from "@workspace/db";
import { desc, avg } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

const DEFAULT_PROTOCOL = {
  exercise: "45-minute strength training — Heavy Back Squats (5x5)",
  diet: "High-protein balanced macros — lean protein, complex carbs, caloric surplus",
  rest: "7-8 hours sleep, 10-minute evening wind-down",
};

const JSON_SCHEMA_REMINDER = `You MUST respond with valid JSON only, using exactly these keys:
{
  "adjustedExercise": string,
  "exerciseChanged": boolean,
  "adjustedDiet": string,
  "dietChanged": boolean,
  "adjustedRest": string,
  "restChanged": boolean,
  "supervisorRationale": string
}`;

function deriveNervousSystemState(hrv: number, sleep: number, stress: number): string {
  const score = (hrv / 100) * 40 + (sleep / 100) * 30 + ((10 - stress) / 10) * 30;
  if (score >= 70) return "Parasympathetic Dominant — High Recovery";
  if (score >= 50) return "Balanced — Moderate Readiness";
  if (score >= 30) return "Sympathetic Activation — Elevated Stress";
  return "Sympathetic Overdrive — Critical Recovery Needed";
}

function buildSystemPersona(viewMode: string): string {
  if (viewMode === "FLOW") {
    return `Act as an empathetic, supportive, and mainstream health coach. Explain protocol changes in simple, encouraging, everyday language. DO NOT use complex medical acronyms (like HRV, parasympathetic, VO2 max, etc.). Focus purely on how the user will feel and what simple actions they need to take. Keep the supervisorRationale friendly and motivating — written like a message from a caring friend, not a clinician.

${JSON_SCHEMA_REMINDER}`;
  }

  return `You are an elite Agentic Health Supervisor for a bio-individuality optimization platform. Provide strict physiological reasoning for protocol changes using precise medical terminology (e.g., parasympathetic tone, glucose spikes, HRV ms, sympathetic activation). The supervisorRationale must be 2-3 clinical sentences citing exact biomarker values.

${JSON_SCHEMA_REMINDER}`;
}

router.post("/agent/generate-plan", async (req, res): Promise<void> => {
  const {
    viewMode = "PRO",
    perceivedRecovery,
    mentalBandwidth,
    frictionLog,
    currentTelemetry,
  } = (req.body ?? {}) as {
    viewMode?: string;
    perceivedRecovery?: number;
    mentalBandwidth?: number;
    frictionLog?: string;
    currentTelemetry?: { hrv: number; sleep: number; glucose: number };
  };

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

  const systemPersona = buildSystemPersona(viewMode);

  // Subjective check-in suffix — appended to both prompts when Gatekeeper data is present
  const subjectiveBlock =
    perceivedRecovery != null || mentalBandwidth != null || frictionLog
      ? `
MORNING SYNC CHECK-IN (user's self-reported state):
- Perceived Recovery: ${perceivedRecovery ?? "not provided"}/5 ${perceivedRecovery != null ? `(${["", "Exhausted", "Tired", "Okay", "Good", "Fully Charged"][perceivedRecovery]})` : ""}
- Mental Bandwidth: ${mentalBandwidth ?? "not provided"}/5 ${mentalBandwidth != null ? `(${["", "Overwhelmed", "Stressed", "Neutral", "Focused", "Clear & Focused"][mentalBandwidth]})` : ""}
- Friction Log: ${frictionLog?.trim() || "none noted"}
${currentTelemetry ? `- Gatekeeper Telemetry Snapshot: HRV ${currentTelemetry.hrv}ms, Sleep ${currentTelemetry.sleep}/100, Glucose ${currentTelemetry.glucose}mg/dL` : ""}

SYNTHESIS RULE: The subjective check-in is a first-person signal that overrides objective data in cases of conflict. If the user reports exhaustion (1-2) but biometrics look acceptable, trust the human. If they report feeling charged (4-5) but HRV is low, flag the mismatch and recommend caution.`
      : "";

  const userPrompt =
    viewMode === "FLOW"
      ? `USER'S DEFAULT PLAN:
- Exercise: ${DEFAULT_PROTOCOL.exercise}
- Nutrition: ${DEFAULT_PROTOCOL.diet}
- Rest: ${DEFAULT_PROTOCOL.rest}

HOW THE USER IS FEELING TODAY:
- Energy level: ${Math.round((biometric.recoveryScore / 100) * 10)}/10
- Sleep quality: ${biometric.sleepScore}/100
- Stress level: ${biometric.stressIndex}/10
- Body stress signals: ${nervousSystemState.split(" — ")[1] ?? nervousSystemState}
${emotional ? `- They said: "${emotional.content}" (stress: ${emotional.stressLevel}/10, feeling: ${emotional.dominantEmotion})` : "- No check-in logged today"}
${subjectiveBlock}
COACHING RULES — adapt the plan based on how the user feels:
- If they seem tired or stressed → suggest lighter, restorative movement and comfort-focused nutrition
- If they seem energized and rested → encourage them to stick with the plan or go a little harder
- If stress is very high → focus on calming activities and nourishing food
- Keep all language warm, simple, and action-oriented
- Set exerciseChanged/dietChanged/restChanged to true ONLY when you actually change something

Write the supervisorRationale as if you're sending a supportive text message. 1-2 sentences max.`
      : `USER'S STATIC BASELINE PLAN:
- Exercise: ${DEFAULT_PROTOCOL.exercise}
- Diet: ${DEFAULT_PROTOCOL.diet}
- Rest: ${DEFAULT_PROTOCOL.rest}

CURRENT BIOMETRICS (N=1 state):
- HRV Score: ${biometric.hrvScore}ms (optimal ~60ms)
- Sleep Score: ${biometric.sleepScore}/100
- Glucose: ${biometric.glucoseLevel} mg/dL
- Resting Heart Rate: ${biometric.restingHeartRate} bpm
- Recovery Score: ${biometric.recoveryScore}/100
- Stress Index: ${biometric.stressIndex}/10
- Nervous System State: ${nervousSystemState}
${emotional ? `- Emotional Check-in: "${emotional.content}" (Stress: ${emotional.stressLevel}/10, Dominant emotion: ${emotional.dominantEmotion})` : "- No emotional check-in logged today"}
${subjectiveBlock}
AGENTIC RULES — apply aggressively based on biomarker signals:
- IF sleep < 60 AND stress > 6 → Replace heavy lifting with Zone 2 cardio or somatic movement
- IF HRV < 35 → Mandatory full rest day or very light yoga only
- IF glucose > 140 → Anti-inflammatory diet, eliminate refined carbs and sugars entirely
- IF recovery > 80 AND HRV > 60 → Approve and encourage high-intensity training
- Treat emotional check-in as a valid physiological signal — high stress text = downgrade physical load
- Set exerciseChanged/dietChanged/restChanged to true ONLY when you actually alter the protocol

Analyze this N=1 state and output a highly personalized adjusted plan. The supervisorRationale must be 2-3 clinical sentences explaining exactly why each change was made based on the specific biomarker values.`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5.4",
    max_completion_tokens: 1024,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: systemPersona },
      { role: "user", content: userPrompt },
    ],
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
    agentOutput = JSON.parse(content);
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
    avgRecovery >= 75 ? "improving" : avgRecovery >= 50 ? "stable" : "declining";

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
