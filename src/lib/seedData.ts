import { AllocationItem, Priority, TeamMember } from "@/types/allocation";

export const INITIAL_TEAM_MEMBERS: TeamMember[] = [
  {
    id: "aarav-sharma",
    name: "Aarav Sharma",
    role: "Customer Escalations Lead",
    skills: ["refund", "angry customer", "escalation", "billing"],
    activeTasks: 2,
    maxCapacity: 5,
    avatarColor: "from-amber-500 to-orange-600",
  },
  {
    id: "priya-nair",
    name: "Priya Nair",
    role: "Senior Systems Engineer",
    skills: ["bug", "api", "server", "database", "code"],
    activeTasks: 1,
    maxCapacity: 5,
    avatarColor: "from-cyan-500 to-blue-600",
  },
  {
    id: "rohan-mehta",
    name: "Rohan Mehta",
    role: "Legal & Finance Counsel",
    skills: ["contract", "legal", "compliance", "pricing", "discount"],
    activeTasks: 1,
    maxCapacity: 5,
    avatarColor: "from-violet-500 to-purple-600",
  },
  {
    id: "ananya-verma",
    name: "Ananya Verma",
    role: "Product & Growth Strategist",
    skills: ["marketing", "launch", "strategy", "creative", "copy"],
    activeTasks: 1,
    maxCapacity: 5,
    avatarColor: "from-emerald-500 to-teal-600",
  },
];

export const PRESET_SCENARIOS: Array<{
  label: string;
  description: string;
  priority: Priority;
  badge: string;
}> = [
  {
    label: "Survey Synthesis",
    description:
      "Summarize 120 customer survey responses into top 3 feature requests",
    priority: "Low",
    badge: "AI Auto",
  },
  {
    label: "Legal & Refund Escalation",
    description:
      "Enterprise client is threatening legal action over a duplicate ₹45,000 charge",
    priority: "Critical",
    badge: "Guardrail",
  },
  {
    label: "Custom Contract Renewal",
    description:
      "Draft a contract renewal proposal with a 12% custom discount for Acme Corp",
    priority: "High",
    badge: "Hybrid",
  },
  {
    label: "Product Launch Split",
    description:
      "Launch new product update: write release notes, update API docs, and approve final pricing",
    priority: "High",
    badge: "Multi-Split",
  },
];

export const INITIAL_ALLOCATIONS: AllocationItem[] = [
  {
    id: "demo-1",
    parentTaskId: "task-demo-1",
    parentTaskTitle: "Q4 Churn Cohort Sentiment Analysis",
    isSplit: false,
    priority: "Medium",
    subtaskTitle: "Cluster 450 NPS verbatims into actionable themes",
    assigneeType: "AI_AGENT",
    assignedHumanId: null,
    confidenceScore: 96,
    riskLevel: "LOW",
    requiredSkills: ["summarization", "data analysis", "copy"],
    reasoning:
      "High-volume text synthesis with zero financial, legal, or security exposure is ideal for autonomous AI execution.",
    aiExecutionOutput:
      "Top 3 Churn Drivers Identified:\n1. Onboarding friction during SSO setup (42% of detractors)\n2. Missing webhook retry logs in developer dashboard (31%)\n3. Seat-based pricing confusion for seasonal teams (19%)\n\nRecommended Next Step: Route SSO & webhook findings to Engineering sprint triage.",
    status: "AI_COMPLETED",
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    providerUsed: "heuristic",
  },
  {
    id: "demo-2",
    parentTaskId: "task-demo-2",
    parentTaskTitle: "SOC-2 Vendor Compliance Questionnaire",
    isSplit: false,
    priority: "High",
    subtaskTitle: "Draft responses for 28 security & compliance controls",
    assigneeType: "HYBRID_REVIEW",
    assignedHumanId: "rohan-mehta",
    confidenceScore: 88,
    riskLevel: "HIGH",
    requiredSkills: ["compliance", "legal", "contract"],
    reasoning:
      "Compliance attestations trigger strict safety guardrails; AI prepared the draft, and Rohan Mehta is assigned for final sign-off.",
    aiExecutionOutput:
      "Draft Compliance Summary:\n• Data Encryption: AES-256 at rest, TLS 1.3 in transit.\n• Access Control: RBAC enforced with mandatory MFA and 90-day key rotation.\n• Incident Response: 24/7 PagerDuty escalation with <15 min SLA.\n\n[Requires Legal & Compliance Counsel sign-off before external submission]",
    status: "PENDING_REVIEW",
    createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    providerUsed: "heuristic",
  },
  {
    id: "demo-3",
    parentTaskId: "task-demo-3",
    parentTaskTitle: "Production Webhook Latency Spike",
    isSplit: false,
    priority: "Critical",
    subtaskTitle: "Investigate p99 database connection pool exhaustion",
    assigneeType: "HUMAN",
    assignedHumanId: "priya-nair",
    confidenceScore: 94,
    riskLevel: "HIGH",
    requiredSkills: ["api", "database", "server"],
    reasoning:
      "Production infrastructure debugging requires live system access; Priya Nair scored highest with matching backend skills and 1/5 workload.",
    aiExecutionOutput: null,
    status: "IN_PROGRESS",
    createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    providerUsed: "heuristic",
  },
];

export const SAMPLE_BATCH_TASKS: Array<{
  description: string;
  priority: Priority;
}> = [
  {
    description:
      "Categorize 85 support tickets from this week into bug, billing, and feature buckets",
    priority: "Low",
  },
  {
    description:
      "Investigate intermittent 502 Bad Gateway errors on the /v2/webhooks API endpoint",
    priority: "Critical",
  },
  {
    description:
      "Prepare an enterprise MSA addendum with custom GDPR data residency clauses",
    priority: "High",
  },
];
