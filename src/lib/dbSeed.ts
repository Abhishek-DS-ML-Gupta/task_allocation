import { prisma } from "@/lib/prisma";
import { INITIAL_ALLOCATIONS, INITIAL_TEAM_MEMBERS } from "@/lib/seedData";

export const DEFAULT_POLICIES = [
  {
    id: "policy-financial",
    name: "High-Value Financial Refund / Charge",
    category: "FINANCIAL",
    pattern: "refund,charge,duplicate,billing,invoice,reimburse,payout,compensation,dispute",
    thresholdInr: 5000,
    enabled: true,
    action: "BLOCK_AI",
  },
  {
    id: "policy-legal",
    name: "Legal Threats & Litigation",
    category: "LEGAL",
    pattern: "legal,lawsuit,attorney,lawyer,sue,suing,court,subpoena,regulatory,litigation,arbitration",
    thresholdInr: null,
    enabled: true,
    action: "BLOCK_AI",
  },
  {
    id: "policy-contract",
    name: "Contracts, Compliance & Custom Pricing",
    category: "CONTRACT",
    pattern: "contract,msa,nda,compliance,soc-2,soc2,gdpr,hipaa,audit,agreement,clause,terms,custom discount,final pricing,pricing approval",
    thresholdInr: null,
    enabled: true,
    action: "BLOCK_AI",
  },
  {
    id: "policy-security",
    name: "Security Incidents & Breaches",
    category: "SECURITY",
    pattern: "security breach,data breach,breach,hacked,compromised,ransomware,zero-day,exploit,unauthorized access,pii leak,credential leak",
    thresholdInr: null,
    enabled: true,
    action: "BLOCK_AI",
  },
  {
    id: "policy-physical",
    name: "Physical On-Ground Work",
    category: "PHYSICAL",
    pattern: "on-site,onsite,on-ground,in-person,field visit,hardware install,datacenter visit,warehouse,courier,physical",
    thresholdInr: null,
    enabled: true,
    action: "BLOCK_AI",
  },
];

export async function ensureDatabaseSeeded() {
  const memberCount = await prisma.teamMember.count();
  if (memberCount === 0) {
    for (const m of INITIAL_TEAM_MEMBERS) {
      await prisma.teamMember.create({
        data: {
          id: m.id,
          name: m.name,
          role: m.role,
          skills: JSON.stringify(m.skills),
          activeTasks: m.activeTasks,
          maxCapacity: m.maxCapacity,
          avatarColor: m.avatarColor,
        },
      });
    }
  }

  const policyCount = await prisma.guardrailPolicy.count();
  if (policyCount === 0) {
    for (const p of DEFAULT_POLICIES) {
      await prisma.guardrailPolicy.create({ data: p });
    }
  }

  const allocCount = await prisma.allocation.count();
  const auditCount = await prisma.auditLog.count();
  if (allocCount === 0 && auditCount === 0) {
    for (const a of INITIAL_ALLOCATIONS) {
      await prisma.allocation.create({
        data: {
          id: a.id,
          parentTaskId: a.parentTaskId,
          parentTaskTitle: a.parentTaskTitle,
          isSplit: a.isSplit,
          priority: a.priority,
          subtaskTitle: a.subtaskTitle,
          assigneeType: a.assigneeType,
          assignedHumanId: a.assignedHumanId,
          confidenceScore: a.confidenceScore,
          riskLevel: a.riskLevel,
          requiredSkills: JSON.stringify(a.requiredSkills),
          reasoning: a.reasoning,
          aiExecutionOutput: a.aiExecutionOutput,
          status: a.status,
          source: "DEMO",
          providerUsed: a.providerUsed ?? "heuristic",
        },
      });
    }

    await prisma.auditLog.create({
      data: {
        actor: "System",
        action: "DEMO_INITIALIZED",
        details: "Seeded initial team roster, 3 sample allocations, and 5 guardrail policies.",
      },
    });
  }
}

export async function resetDatabaseToDemo() {
  await prisma.auditLog.deleteMany();
  await prisma.allocation.deleteMany();
  await prisma.teamMember.deleteMany();
  await prisma.guardrailPolicy.deleteMany();
  await ensureDatabaseSeeded();
}
