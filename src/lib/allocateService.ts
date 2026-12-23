import { ensureDatabaseSeeded } from "@/lib/dbSeed";
import { emitStateUpdate } from "@/lib/eventBus";
import { redactSensitiveData } from "@/lib/piiRedactor";
import { prisma } from "@/lib/prisma";
import {
  CalibrationStats,
  enforceGuardrailsAndScoring,
  runHeuristicAllocation,
} from "@/lib/routingEngine";
import {
  serializeAllocation,
  serializeAuditLog,
  serializeMember,
  serializePolicy,
} from "@/lib/serializers";
import {
  AllocateResponse,
  AllocationSource,
  GuardrailPolicyItem,
  Priority,
  TeamMember,
} from "@/types/allocation";

function buildSystemPrompt(roster: TeamMember[]): string {
  const rosterSummary = roster
    .map((m) => {
      const availBonus =
        m.maxCapacity - m.activeTasks > 0
          ? (m.maxCapacity - m.activeTasks) * 2
          : -10;
      return `- id: "${m.id}", name: "${m.name}", role: "${m.role}", skills: [${m.skills.join(
        ", "
      )}], activeTasks: ${m.activeTasks}/${m.maxCapacity}, availabilityBonus: ${availBonus}`;
    })
    .join("\n");

  return `You are NexusRoute AI, an intelligent enterprise task triage and allocation engine.
Analyze the incoming task and priority, then output STRICT JSON matching this exact schema:
{
  "taskTitle": "string (concise 3-7 word title)",
  "isSplit": boolean,
  "allocations": [
    {
      "subtaskTitle": "string",
      "assigneeType": "AI_AGENT" | "HUMAN" | "HYBRID_REVIEW",
      "assignedHumanId": "string | null (must be null if AI_AGENT, or one of the roster IDs below if HUMAN or HYBRID_REVIEW)",
      "confidenceScore": number (0-100),
      "riskLevel": "LOW" | "MEDIUM" | "HIGH",
      "requiredSkills": ["string"],
      "reasoning": "1-2 clear sentences explaining why AI or that specific human was chosen",
      "aiExecutionOutput": "string | null (complete generated output if AI_AGENT, draft solution for review if HYBRID_REVIEW, or null if HUMAN)"
    }
  ]
}

ROUTING RULES:
1. Multi-step project decomposition: If the task has multiple distinct deliverables or phases, decompose it into 2 to 4 independent subtasks (set "isSplit": true) so AI and humans can work in parallel. Otherwise keep 1 subtask ("isSplit": false).
2. Hard Safety Guardrails: Tasks involving legal threats, financial refunds over ₹5,000, contracts/compliance/custom pricing, security breaches, or physical on-ground work MUST NEVER be assigned to AI_AGENT. Route them strictly to HUMAN or HYBRID_REVIEW.
3. Human Scoring Formula: For HUMAN or HYBRID_REVIEW subtasks, score every team member using:
   Score = (Matched_Skills_Count * 10) - (Active_Tasks * 3) + (Availability_Bonus)
   Assign the highest-scoring human's exact "id".

AVAILABLE TEAM ROSTER:
${rosterSummary}

Return ONLY valid JSON. Do not include markdown fences or extra commentary.`;
}

async function callGroq(
  apiKey: string,
  description: string,
  priority: Priority,
  roster: TeamMember[]
): Promise<Omit<AllocateResponse, "providerUsed">> {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(3800),
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: buildSystemPrompt(roster) },
        {
          role: "user",
          content: `Priority: ${priority}\nTask Description: ${description}`,
        },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Groq API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("Empty response from Groq API");
  }
  return JSON.parse(content);
}

const GEMINI_MODELS = ["gemini-4-hydrogen", "gemini-3.5-flash-lite"];

async function callGemini(
  apiKey: string,
  description: string,
  priority: Priority,
  roster: TeamMember[]
): Promise<Omit<AllocateResponse, "providerUsed">> {
  let lastError: Error | null = null;

  for (const model of GEMINI_MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(3800),
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `${buildSystemPrompt(
                    roster
                  )}\n\nPriority: ${priority}\nTask Description: ${description}`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
          },
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        lastError = new Error(
          `Gemini API error (${res.status} on ${model}): ${errText}`
        );
        if (res.status === 503 || res.status === 429 || res.status === 404) {
          continue;
        }
        throw lastError;
      }

      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        lastError = new Error(`Empty response from Gemini API (${model})`);
        continue;
      }
      return JSON.parse(text);
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }

  throw lastError ?? new Error("All Gemini models failed");
}

export async function allocateAndPersist({
  description,
  priority,
  headerProvider = "auto",
  headerApiKey = "",
  source = "CONSOLE",
  actor = "NexusRoute AI",
}: {
  description: string;
  priority: Priority;
  headerProvider?: string;
  headerApiKey?: string;
  source?: AllocationSource;
  actor?: string;
}) {
  await ensureDatabaseSeeded();

  const [dbMembers, dbPolicies, recentReviewLogs] = await Promise.all([
    prisma.teamMember.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.guardrailPolicy.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.auditLog.findMany({
      where: {
        action: { in: ["APPROVED", "EDITED_AND_APPROVED", "REJECTED_REASSIGNED"] },
      },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  const roster: TeamMember[] = dbMembers.map(serializeMember);
  const policies: GuardrailPolicyItem[] = dbPolicies.map(serializePolicy);

  const totalReviewed = recentReviewLogs.length;
  const calibration: CalibrationStats = {
    totalReviewed,
    editRate:
      totalReviewed > 0
        ? recentReviewLogs.filter((l) => l.action === "EDITED_AND_APPROVED").length /
          totalReviewed
        : 0,
    rejectionRate:
      totalReviewed > 0
        ? recentReviewLogs.filter((l) => l.action === "REJECTED_REASSIGNED").length /
          totalReviewed
        : 0,
  };

  // Scrub PII and API secrets before sending task text to external LLMs
  const pii = redactSensitiveData(description);
  const llmSafeDescription = pii.redactedText;

  const groqKey =
    (headerProvider === "groq" || headerProvider === "auto") && headerApiKey
      ? headerApiKey
      : process.env.GROQ_API_KEY || "";

  const geminiKey =
    (headerProvider === "gemini" || headerProvider === "auto") && headerApiKey
      ? headerApiKey
      : process.env.GEMINI_API_KEY || "";

  let finalResponse: AllocateResponse | null = null;

  if (headerProvider !== "heuristic") {
    if (
      (headerProvider === "groq" && groqKey) ||
      (headerProvider === "auto" &&
        (headerApiKey
          ? headerApiKey.startsWith("gsk_")
          : Boolean(process.env.GROQ_API_KEY)))
    ) {
      try {
        const raw = await callGroq(groqKey, llmSafeDescription, priority, roster);
        const validated = enforceGuardrailsAndScoring(
          raw,
          description,
          roster,
          policies,
          calibration
        );
        finalResponse = { ...validated, providerUsed: "groq" };
      } catch (err) {
        console.warn(
          "Groq allocation failed, falling back:",
          err instanceof Error ? err.message : err
        );
      }
    }

    if (
      !finalResponse &&
      ((headerProvider === "gemini" && geminiKey) ||
        (headerProvider === "auto" &&
          (headerApiKey
            ? !headerApiKey.startsWith("gsk_")
            : Boolean(process.env.GEMINI_API_KEY))))
    ) {
      try {
        const raw = await callGemini(geminiKey, llmSafeDescription, priority, roster);
        const validated = enforceGuardrailsAndScoring(
          raw,
          description,
          roster,
          policies,
          calibration
        );
        finalResponse = { ...validated, providerUsed: "gemini" };
      } catch (err) {
        console.warn(
          "Gemini allocation failed, falling back:",
          err instanceof Error ? err.message : err
        );
      }
    }
  }

  if (!finalResponse) {
    finalResponse = runHeuristicAllocation(
      description,
      priority,
      roster,
      policies,
      calibration
    );
  }

  const parentTaskId = `task-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;

  const persisted = await prisma.$transaction(async (tx) => {
    const createdItems = [];
    const createdLogs = [];

    for (let idx = 0; idx < finalResponse.allocations.length; idx++) {
      const sub = finalResponse.allocations[idx];
      const itemId = `${parentTaskId}-${idx}`;
      const status =
        sub.assigneeType === "AI_AGENT"
          ? "AI_COMPLETED"
          : sub.assigneeType === "HYBRID_REVIEW"
          ? "PENDING_REVIEW"
          : "IN_PROGRESS";

      const created = await tx.allocation.create({
        data: {
          id: itemId,
          parentTaskId,
          parentTaskTitle: finalResponse.taskTitle,
          isSplit: finalResponse.isSplit,
          priority,
          subtaskTitle: sub.subtaskTitle,
          assigneeType: sub.assigneeType,
          assignedHumanId: sub.assignedHumanId,
          confidenceScore: sub.confidenceScore,
          riskLevel: sub.riskLevel,
          requiredSkills: JSON.stringify(sub.requiredSkills),
          reasoning: sub.reasoning,
          aiExecutionOutput: sub.aiExecutionOutput,
          status,
          source,
          providerUsed: finalResponse.providerUsed,
        },
      });
      createdItems.push(created);

      if (
        (sub.assigneeType === "HUMAN" || sub.assigneeType === "HYBRID_REVIEW") &&
        sub.assignedHumanId
      ) {
        await tx.teamMember.update({
          where: { id: sub.assignedHumanId },
          data: { activeTasks: { increment: 1 } },
        });
      }

      const log = await tx.auditLog.create({
        data: {
          allocationId: itemId,
          actor,
          action: source === "WEBHOOK" ? "WEBHOOK_INGESTED" : "ALLOCATED",
          details: `[${source}] Routed "${sub.subtaskTitle}" → ${sub.assigneeType}${
            sub.assignedHumanId ? ` (${sub.assignedHumanId})` : ""
          } via ${finalResponse.providerUsed}.`,
        },
      });
      createdLogs.push(log);
    }

    if (pii.redactedCount > 0) {
      const piiLog = await tx.auditLog.create({
        data: {
          actor: "PII Scrubber",
          action: "PII_REDACTED",
          details: `Masked ${pii.redactedCount} sensitive item(s) [${pii.categories.join(", ")}] before LLM routing.`,
        },
      });
      createdLogs.push(piiLog);
    }

    const updatedRoster = await tx.teamMember.findMany({
      orderBy: { createdAt: "asc" },
    });

    return { createdItems, createdLogs, updatedRoster };
  });

  emitStateUpdate("allocate");

  return {
    ...finalResponse,
    piiRedactedCount: pii.redactedCount,
    persistedAllocations: persisted.createdItems.map(serializeAllocation),
    roster: persisted.updatedRoster.map(serializeMember),
    auditLogs: persisted.createdLogs.map(serializeAuditLog),
  };
}
