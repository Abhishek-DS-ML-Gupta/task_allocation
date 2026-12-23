/**
 * Skill synonym & intent taxonomy so domain terminology maps accurately
 * to team member skills even when exact keywords differ.
 */
export const SKILL_SYNONYMS: Record<string, string[]> = {
  refund: ["chargeback", "reimburse", "reimbursement", "overcharge", "double billing", "payout", "credit note"],
  "angry customer": ["upset", "furious", "frustrated", "vip complaint", "churn risk", "escalate"],
  escalation: ["urgent", "sev1", "p0", "executive complaint", "threat", "critical issue"],
  billing: ["invoice", "payment", "subscription", "stripe", "razorpay", "charge", "duplicate"],
  bug: ["crash", "exception", "500", "502", "504", "broken", "regression", "defect", "error"],
  api: ["endpoint", "rest", "graphql", "webhook", "webhooks", "rate limit", "gateway", "sdk"],
  server: ["backend", "node", "kubernetes", "k8s", "docker", "nginx", "outage", "latency", "cpu"],
  database: ["db", "postgres", "postgresql", "mysql", "sqlite", "prisma", "sql", "deadlock", "connection pool", "query"],
  code: ["typescript", "javascript", "python", "refactor", "pr", "patch", "deploy"],
  contract: ["msa", "nda", "sow", "agreement", "addendum", "renewal", "terms"],
  legal: ["lawsuit", "attorney", "lawyer", "litigation", "court", "subpoena", "liability", "sue"],
  compliance: ["soc2", "soc-2", "gdpr", "hipaa", "iso", "audit", "privacy", "pii", "policy"],
  pricing: ["quote", "tier", "margin", "commercials", "deal desk", "arr"],
  discount: ["concession", "rebate", "promo", "custom rate", "volume"],
  marketing: ["campaign", "gtm", "announcement", "email blast", "newsletter", "seo"],
  launch: ["release", "rollout", "go-live", "changelog", "product update"],
  strategy: ["roadmap", "positioning", "competitor", "okr", "planning"],
  creative: ["design", "brand", "visual", "tagline", "messaging"],
  copy: ["release notes", "blog", "slack", "email", "draft", "write", "docs", "documentation"],
  security: ["breach", "hack", "token leak", "unauthorized", "vulnerability", "cve", "xss", "auth"],
};

/**
 * Expands a raw text string with canonical skill tags inferred from synonyms.
 */
export function inferCanonicalSkills(text: string): string[] {
  const lower = text.toLowerCase();
  const inferred = new Set<string>();

  for (const [canonical, synonyms] of Object.entries(SKILL_SYNONYMS)) {
    if (lower.includes(canonical)) {
      inferred.add(canonical);
      continue;
    }
    if (synonyms.some((syn) => lower.includes(syn))) {
      inferred.add(canonical);
    }
  }

  return Array.from(inferred);
}

/**
 * Checks whether a member's skill matches a required skill or context text
 * directly or via the synonym taxonomy.
 */
export function doesMemberSkillMatch(
  memberSkill: string,
  normalizedRequired: string[],
  normalizedContext: string
): boolean {
  const s = memberSkill.toLowerCase().trim();
  if (
    normalizedRequired.some((req) => req.includes(s) || s.includes(req)) ||
    normalizedContext.includes(s)
  ) {
    return true;
  }

  const synonyms = SKILL_SYNONYMS[s] ?? [];
  return synonyms.some(
    (syn) =>
      normalizedRequired.some((req) => req.includes(syn) || syn.includes(req)) ||
      normalizedContext.includes(syn)
  );
}
