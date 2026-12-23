import type {
  Allocation as PrismaAllocation,
  AuditLog as PrismaAuditLog,
  GuardrailPolicy as PrismaPolicy,
  TeamMember as PrismaTeamMember,
} from "@prisma/client";
import {
  AllocationItem,
  AllocationSource,
  AllocationStatus,
  AssigneeType,
  AuditLogItem,
  GuardrailPolicyItem,
  Priority,
  RiskLevel,
  TeamMember,
} from "@/types/allocation";

export function serializeMember(m: PrismaTeamMember): TeamMember {
  return {
    id: m.id,
    name: m.name,
    role: m.role,
    skills: JSON.parse(m.skills || "[]"),
    activeTasks: m.activeTasks,
    maxCapacity: m.maxCapacity,
    avatarColor: m.avatarColor,
  };
}

export function serializeAllocation(a: PrismaAllocation): AllocationItem {
  return {
    id: a.id,
    parentTaskId: a.parentTaskId,
    parentTaskTitle: a.parentTaskTitle,
    isSplit: a.isSplit,
    priority: a.priority as Priority,
    subtaskTitle: a.subtaskTitle,
    assigneeType: a.assigneeType as AssigneeType,
    assignedHumanId: a.assignedHumanId,
    confidenceScore: a.confidenceScore,
    riskLevel: a.riskLevel as RiskLevel,
    requiredSkills: JSON.parse(a.requiredSkills || "[]"),
    reasoning: a.reasoning,
    aiExecutionOutput: a.aiExecutionOutput,
    editedOutput: a.editedOutput,
    status: a.status as AllocationStatus,
    source: a.source as AllocationSource,
    createdAt: a.createdAt.toISOString(),
    providerUsed: a.providerUsed,
  };
}

export function serializePolicy(p: PrismaPolicy): GuardrailPolicyItem {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    pattern: p.pattern,
    thresholdInr: p.thresholdInr,
    enabled: p.enabled,
    action: p.action,
    createdAt: p.createdAt.toISOString(),
  };
}

export function serializeAuditLog(l: PrismaAuditLog): AuditLogItem {
  return {
    id: l.id,
    allocationId: l.allocationId,
    actor: l.actor,
    action: l.action,
    details: l.details,
    createdAt: l.createdAt.toISOString(),
  };
}
