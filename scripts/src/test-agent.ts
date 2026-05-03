import OpenAI from "openai";

// ── Guard: Replit AI Integration env vars ────────────────────────────────────

if (!process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
  console.error(
    "\n❌  AI_INTEGRATIONS_OPENAI_BASE_URL is not set.\n" +
    "    Make sure the OpenAI AI Integration is provisioned in this Replit project.\n"
  );
  process.exit(1);
}

if (!process.env.AI_INTEGRATIONS_OPENAI_API_KEY) {
  console.error(
    "\n❌  AI_INTEGRATIONS_OPENAI_API_KEY is not set.\n" +
    "    Make sure the OpenAI AI Integration is provisioned in this Replit project.\n"
  );
  process.exit(1);
}

// ── OpenAI client (via Replit proxy — no personal API key required) ──────────

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

// ── Mock N=1 burnout payload ──────────────────────────────────────────────────

const mockPayload = {
  telemetry: {
    hrv_ms:         32,
    sleep_score:    41,
    glucose_mg_dl:  115,
  },
  subjective: {
    perceivedRecovery:  "1 / 5",
    mentalBandwidth:    "2 / 5",
    frictionLog:        "Slept 4 hours, massive presentation today, CNS feels fried.",
  },
  originalPlan: "Heavy Deadlifts 5×5, 3000 Calorie Surplus",
};

// ── System prompt ─────────────────────────────────────────────────────────────

const systemPrompt = `
You are an Elite Agentic Health Supervisor operating in N=1 protocol mode.

CURRENT BIOMETRIC TELEMETRY:
- HRV: ${mockPayload.telemetry.hrv_ms} ms  (critically suppressed; baseline ~65 ms)
- Sleep Score: ${mockPayload.telemetry.sleep_score} / 100  (severe sleep debt)
- Fasting Glucose: ${mockPayload.telemetry.glucose_mg_dl} mg/dL  (elevated; stress-cortisol pattern)

SUBJECTIVE CHECK-IN (Gatekeeper):
- Perceived Recovery: ${mockPayload.subjective.perceivedRecovery}
- Mental Bandwidth: ${mockPayload.subjective.mentalBandwidth}
- Friction Log: "${mockPayload.subjective.frictionLog}"

ORIGINAL SCHEDULED PLAN: ${mockPayload.originalPlan}

MANDATE:
The user's baseline plan was Heavy Deadlifts and a caloric surplus. Based on their
current failing telemetry and subjective burnout indicators, you MUST intervene and
completely rewrite their protocol to prioritize CNS recovery and parasympathetic
dominance. Do NOT recommend any high-intensity or high-load training.

Return STRICT JSON with no markdown, no code blocks, no extra keys — only this schema:
{
  "exerciseOverride": {
    "reasoning": "<string: clinical rationale>",
    "adjustedProtocol": "<string: exact replacement protocol>"
  },
  "dietOverride": {
    "reasoning": "<string: metabolic rationale>",
    "adjustedProtocol": "<string: exact macro/meal replacement>"
  },
  "actuarialForecast": "<string: 1–2 sentence prognosis if the original plan were followed vs. the adjusted plan>"
}
`.trim();

// ── Helpers ───────────────────────────────────────────────────────────────────

function printDivider(char = "─", width = 68) {
  console.log(char.repeat(width));
}

function printSection(title: string, obj: Record<string, string>) {
  console.log(`\n  📌  ${title}`);
  for (const [key, val] of Object.entries(obj)) {
    const padded = (key + ":").padEnd(22);
    console.log(`      ${padded} ${val}`);
  }
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function runAgentTest(): Promise<void> {
  console.log("\n");
  printDivider("═");
  console.log("  🧠  BioSync OS — Agentic Engine Live Test");
  console.log("  Model: gpt-4o   |   Proxy: Replit AI Integration");
  printDivider("═");

  printSection("Telemetry Input", {
    HRV:         `${mockPayload.telemetry.hrv_ms} ms  ⚠  critically suppressed`,
    "Sleep Score":    `${mockPayload.telemetry.sleep_score} / 100  ⚠  severe sleep debt`,
    Glucose:     `${mockPayload.telemetry.glucose_mg_dl} mg/dL  ⚠  elevated (stress-cortisol)`,
  });

  printSection("Subjective (Gatekeeper)", {
    Recovery:        mockPayload.subjective.perceivedRecovery,
    "Mental BW":     mockPayload.subjective.mentalBandwidth,
    "Friction Log":  mockPayload.subjective.frictionLog,
  });

  console.log(`\n  📋  Original Plan:  ${mockPayload.originalPlan}`);
  console.log("\n  ⏳  Sending to AI supervisor…\n");
  printDivider();

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content:
            "Analyze this athlete's current state and return the intervention JSON.",
        },
      ],
      temperature: 0.4,
      max_tokens: 800,
    });

    const raw = response.choices[0]?.message?.content ?? "";

    // Parse and validate
    let parsed: {
      exerciseOverride:  { reasoning: string; adjustedProtocol: string };
      dietOverride:      { reasoning: string; adjustedProtocol: string };
      actuarialForecast: string;
    };

    try {
      parsed = JSON.parse(raw);
    } catch {
      console.error("  ❌  Failed to parse AI response as JSON.\n");
      console.error("  Raw output:\n", raw);
      process.exit(1);
    }

    // ── Pretty output ──────────────────────────────────────────────────────
    console.log("\n  ✅  AI Response received\n");
    printDivider();

    console.log("\n  🏋️   EXERCISE OVERRIDE");
    console.log("  " + "─".repeat(46));
    console.log(`  Reasoning:\n    ${parsed.exerciseOverride.reasoning}\n`);
    console.log(`  Adjusted Protocol:\n    ${parsed.exerciseOverride.adjustedProtocol}`);

    console.log("\n  🥦  DIET OVERRIDE");
    console.log("  " + "─".repeat(46));
    console.log(`  Reasoning:\n    ${parsed.dietOverride.reasoning}\n`);
    console.log(`  Adjusted Protocol:\n    ${parsed.dietOverride.adjustedProtocol}`);

    console.log("\n  🔮  ACTUARIAL FORECAST");
    console.log("  " + "─".repeat(46));
    console.log(`    ${parsed.actuarialForecast}`);

    printDivider("─");
    console.log("  📊  Usage");
    console.log(`      Prompt tokens:     ${response.usage?.prompt_tokens ?? "n/a"}`);
    console.log(`      Completion tokens: ${response.usage?.completion_tokens ?? "n/a"}`);
    console.log(`      Finish reason:     ${response.choices[0]?.finish_reason}`);
    printDivider("═");

    console.log("\n  💾  RAW JSON (copy-paste ready):\n");
    console.log(JSON.stringify(parsed, null, 2));
    console.log("\n");

  } catch (err: unknown) {
    printDivider("─");
    console.error("\n  ❌  OpenAI call failed:\n");
    if (err instanceof Error) {
      console.error(`     ${err.message}`);
      if ("status" in err) console.error(`     HTTP status: ${(err as { status: number }).status}`);
    } else {
      console.error(err);
    }
    console.log("\n");
    process.exit(1);
  }
}

runAgentTest();
