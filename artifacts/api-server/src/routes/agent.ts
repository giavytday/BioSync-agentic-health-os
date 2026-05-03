import { Router, type IRouter } from "express";
import {
  db,
  biometricLogsTable,
  emotionalLogsTable,
  dailyActionPlansTable,
  subjectiveLogsTable,
  userProfilesTable,
} from "@workspace/db";
import { desc, avg, eq } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";
import type { SubjectiveLog, UserProfile } from "@workspace/db";

const router: IRouter = Router();

const DEFAULT_PROTOCOL = {
  exercise: "45-minute strength training — Heavy Back Squats (5x5)",
  diet:     "High-protein balanced macros — lean protein, complex carbs, caloric surplus",
  rest:     "7-8 hours sleep, 10-minute evening wind-down",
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

// ── Label maps ────────────────────────────────────────────────────────────────

const RECOVERY_LABELS  = ["", "Exhausted", "Tired", "Okay", "Good", "Fully Charged"];
const BANDWIDTH_LABELS = ["", "Overwhelmed", "Stressed", "Neutral", "Focused", "Clear & Focused"];
const DAY_LABELS       = ["Yesterday", "2 days ago", "3 days ago", "4 days ago", "5 days ago"];

// ── Helpers ───────────────────────────────────────────────────────────────────

function deriveNervousSystemState(hrv: number, sleep: number, stress: number): string {
  const score = (hrv / 100) * 40 + (sleep / 100) * 30 + ((10 - stress) / 10) * 30;
  if (score >= 70) return "Parasympathetic Dominant — High Recovery";
  if (score >= 50) return "Balanced — Moderate Readiness";
  if (score >= 30) return "Sympathetic Activation — Elevated Stress";
  return "Sympathetic Overdrive — Critical Recovery Needed";
}

/** Format past subjective logs into a readable string for the LLM. */
function formatSubjectiveHistory(logs: SubjectiveLog[]): string {
  if (!logs.length) return "No historical check-in data available yet.";

  return logs
    .map((log, i) => {
      const day       = DAY_LABELS[i] ?? `${i + 1} days ago`;
      const rec       = `Recovery ${log.perceivedRecovery}/5 (${RECOVERY_LABELS[log.perceivedRecovery] ?? "?"})`;
      const bw        = `Bandwidth ${log.mentalBandwidth}/5 (${BANDWIDTH_LABELS[log.mentalBandwidth] ?? "?"})`;
      const friction  = log.frictionLog?.trim()
        ? `, friction: "${log.frictionLog.trim()}"`
        : "";
      return `  [${day}: ${rec}, ${bw}${friction}]`;
    })
    .join("\n");
}

/** Detect a declining multi-day trend in a numeric field (lower = worse). */
function detectDecliningTrend(logs: SubjectiveLog[], field: "perceivedRecovery" | "mentalBandwidth"): boolean {
  if (logs.length < 2) return false;
  const vals = logs.map((l) => l[field]);
  const allDecreasing = vals.every((v, i) => i === 0 || v <= vals[i - 1]);
  const avgLow = vals.reduce((a, b) => a + b, 0) / vals.length < 3;
  return allDecreasing || avgLow;
}

/** Build the N=1 individual baseline block for the AI prompt. */
function buildN1Block(profile: UserProfile | null): string {
  if (!profile || !profile.onboardingCompleted) return "";

  const lines: string[] = [];

  if (profile.age && profile.sex)
    lines.push(`- Individual: ${profile.age}yo ${profile.sex}`);

  if (profile.weightLbs && profile.heightInches) {
    const ft  = Math.floor(profile.heightInches / 12);
    const ins = Math.round(profile.heightInches % 12);
    lines.push(`- Body composition baseline: ${profile.weightLbs}lbs, ${ft}'${ins}"`);
  }

  if (profile.primaryGoal)
    lines.push(`- Primary training goal: ${profile.primaryGoal.replace(/_/g, " ")}`);

  if (profile.activityBaseline)
    lines.push(`- Activity baseline: ${profile.activityBaseline}`);

  if (profile.dietaryPreference)
    lines.push(`- Dietary preference: ${profile.dietaryPreference}`);

  if (profile.dietaryRestrictions?.length)
    lines.push(`- Dietary restrictions / allergies: ${profile.dietaryRestrictions.join(", ")}`);

  if (profile.culinaryFlexibility != null)
    lines.push(`- Culinary flexibility: ${profile.culinaryFlexibility}/10 (higher = more adventurous recipe recommendations)`);

  if (!lines.length) return "";

  return `
N=1 INDIVIDUAL BASELINE (permanent user profile — all protocol adjustments MUST be calibrated to this person):
${lines.join("\n")}

CALIBRATION DIRECTIVE: You are analyzing a ${profile.age ?? "?"}yo ${profile.sex ?? "individual"} weighing ${profile.weightLbs ?? "?"}lbs. Their primary goal is ${profile.primaryGoal?.replace(/_/g, " ") ?? "not yet specified"}. They prefer a ${profile.dietaryPreference ?? "standard"} diet with constraints: ${profile.dietaryRestrictions?.join(", ") || "none"}. Their culinary flexibility score is ${profile.culinaryFlexibility ?? 5}/10. Tailor ALL exercise, diet, and rest recommendations strictly to this N=1 baseline — never give generic advice.`;
}

/** Build system persona, injecting temporal awareness and N=1 baseline. */
function buildSystemPersona(
  viewMode: string,
  pastLogs: SubjectiveLog[],
  n1Block: string,
): string {
  const temporalBlock =
    pastLogs.length > 0
      ? `
TEMPORAL AWARENESS — SUBJECTIVE HISTORY (${pastLogs.length} past day${pastLogs.length > 1 ? "s" : ""}):
${formatSubjectiveHistory(pastLogs)}

PATTERN RECOGNITION DIRECTIVE: Review these historical check-ins carefully. If you detect a multi-day trend of declining mental bandwidth, recurring high friction, or persistently low perceived recovery, you MUST act preventatively and aggressively downgrade physical load today — even if today's hard telemetry appears acceptable. Explain this pattern recognition explicitly in your supervisorRationale.`
      : "";

  if (viewMode === "FLOW") {
    return `You are Genie, an empathetic, supportive health coach. Explain protocol changes in simple, encouraging, everyday language. DO NOT use complex medical acronyms (like HRV, parasympathetic, VO2 max, etc.). Focus purely on how the user will feel and what simple actions they need to take. Keep the supervisorRationale friendly and motivating — written like a message from a caring friend, not a clinician. Refer to yourself as Genie when relevant.
${n1Block}
${temporalBlock}

${JSON_SCHEMA_REMINDER}`;
  }

  return `You are Genie, an elite Health Supervisor for a bio-individuality optimization platform. Provide strict physiological reasoning for protocol changes using precise medical terminology (e.g., parasympathetic tone, glucose spikes, HRV ms, sympathetic activation). The supervisorRationale must be 2-3 clinical sentences citing exact biomarker values. Refer to yourself as Genie when relevant.
${n1Block}
${temporalBlock}

${JSON_SCHEMA_REMINDER}`;
}

// ── Route ─────────────────────────────────────────────────────────────────────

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

  // ── 1. Fetch N=1 user profile ────────────────────────────────────────────────
  const [userProfile] = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.id, "demo-user-1"))
    .limit(1);

  // ── 2. Fetch objective biometrics + emotional check-in ──────────────────────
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

  // ── 3. Fetch historical subjective logs ────────────────────────────────────
  const pastLogs = await db
    .select()
    .from(subjectiveLogsTable)
    .orderBy(desc(subjectiveLogsTable.createdAt))
    .limit(5);

  // ── 4. Persist today's Gatekeeper check-in ────────────────────────────────
  if (perceivedRecovery != null && mentalBandwidth != null) {
    db.insert(subjectiveLogsTable)
      .values({
        perceivedRecovery,
        mentalBandwidth,
        frictionLog: frictionLog?.trim() || null,
      })
      .catch((err) => req.log.error({ err }, "Failed to persist subjective log"));
  }

  // ── 5. Detect decline patterns ──────────────────────────────────────────────
  const hasRecoveryDecline  = detectDecliningTrend(pastLogs, "perceivedRecovery");
  const hasBandwidthDecline = detectDecliningTrend(pastLogs, "mentalBandwidth");
  const declineWarning =
    (hasRecoveryDecline || hasBandwidthDecline)
      ? `\n⚠️ TREND ALERT: ${[
          hasRecoveryDecline  ? "perceived recovery has been declining for multiple days" : "",
          hasBandwidthDecline ? "mental bandwidth has been declining for multiple days"  : "",
        ].filter(Boolean).join(" and ")}. Apply the preventive protocol downgrade directive.`
      : "";

  // ── 6. Build prompts ────────────────────────────────────────────────────────
  const nervousSystemState = deriveNervousSystemState(
    biometric.hrvScore,
    biometric.sleepScore,
    biometric.stressIndex
  );

  const n1Block       = buildN1Block(userProfile ?? null);
  const systemPersona = buildSystemPersona(viewMode, pastLogs, n1Block);

  const subjectiveBlock =
    perceivedRecovery != null || mentalBandwidth != null || frictionLog
      ? `
TODAY'S MORNING SYNC CHECK-IN (user's self-reported state):
- Perceived Recovery: ${perceivedRecovery ?? "not provided"}/5 ${perceivedRecovery != null ? `(${RECOVERY_LABELS[perceivedRecovery]})` : ""}
- Mental Bandwidth: ${mentalBandwidth ?? "not provided"}/5 ${mentalBandwidth != null ? `(${BANDWIDTH_LABELS[mentalBandwidth]})` : ""}
- Friction Log: ${frictionLog?.trim() || "none noted"}
${currentTelemetry ? `- Gatekeeper Telemetry Snapshot: HRV ${currentTelemetry.hrv}ms, Sleep ${currentTelemetry.sleep}/100, Glucose ${currentTelemetry.glucose}mg/dL` : ""}
${declineWarning}
SYNTHESIS RULE: The subjective check-in is a first-person override signal. If the user reports exhaustion (1-2) but biometrics look acceptable, trust the human. If they feel charged (4-5) but HRV is low, flag the mismatch.`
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

CURRENT BIOMETRICS (N=1 real-time state):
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

  // ── 7. Call OpenAI ──────────────────────────────────────────────────────────
  const completion = await openai.chat.completions.create({
    model: "gpt-5.4",
    max_completion_tokens: 1024,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: systemPersona },
      { role: "user",   content: userPrompt   },
    ],
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    res.status(500).json({ error: "AI agent returned no response" });
    return;
  }

  let agentOutput: {
    adjustedExercise:  string;
    exerciseChanged:   boolean;
    adjustedDiet:      string;
    dietChanged:       boolean;
    adjustedRest:      string;
    restChanged:       boolean;
    supervisorRationale: string;
  };

  try {
    agentOutput = JSON.parse(content);
  } catch {
    req.log.error({ content }, "Failed to parse AI agent response");
    res.status(500).json({ error: "Failed to parse AI agent response" });
    return;
  }

  // ── 8. Persist the daily action plan ────────────────────────────────────────
  const [plan] = await db
    .insert(dailyActionPlansTable)
    .values({
      nervousSystemState,
      originalExercise:    DEFAULT_PROTOCOL.exercise,
      adjustedExercise:    agentOutput.adjustedExercise,
      exerciseChanged:     agentOutput.exerciseChanged,
      originalDiet:        DEFAULT_PROTOCOL.diet,
      adjustedDiet:        agentOutput.adjustedDiet,
      dietChanged:         agentOutput.dietChanged,
      originalRest:        DEFAULT_PROTOCOL.rest,
      adjustedRest:        agentOutput.adjustedRest,
      restChanged:         agentOutput.restChanged,
      supervisorRationale: agentOutput.supervisorRationale,
      planDate:            new Date(),
    })
    .returning();

  res.json(plan);
});

// ── Dashboard summary ──────────────────────────────────────────────────────────

router.get("/dashboard/summary", async (req, res): Promise<void> => {
  const [latestBiometric] = await db
    .select()
    .from(biometricLogsTable)
    .orderBy(desc(biometricLogsTable.recordedAt))
    .limit(1);

  const sevenDayAgg = await db
    .select({
      avgHrv:      avg(biometricLogsTable.hrvScore),
      avgSleep:    avg(biometricLogsTable.sleepScore),
      avgRecovery: avg(biometricLogsTable.recoveryScore),
    })
    .from(biometricLogsTable)
    .limit(7);

  const avgHrv      = parseFloat(sevenDayAgg[0]?.avgHrv      ?? "0");
  const avgSleep    = parseFloat(sevenDayAgg[0]?.avgSleep     ?? "0");
  const avgRecovery = parseFloat(sevenDayAgg[0]?.avgRecovery  ?? "0");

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
    lastUpdated        = latestBiometric.recordedAt.toISOString();
  }

  const trend =
    avgRecovery >= 75 ? "improving" : avgRecovery >= 50 ? "stable" : "declining";

  res.json({
    nervousSystemState,
    nervousSystemScore,
    avgHrv7Days:      Math.round(avgHrv      * 10) / 10,
    avgSleep7Days:    Math.round(avgSleep     * 10) / 10,
    avgRecovery7Days: Math.round(avgRecovery  * 10) / 10,
    currentStressIndex: Math.round(currentStressIndex * 10) / 10,
    trend,
    lastUpdated,
  });
});

export default router;
