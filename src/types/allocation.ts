export type Priority = "Low" | "Medium" | "High" | "Critical";

export type AssigneeType = "AI_AGENT" | "HUMAN" | "HYBRID_REVIEW";

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";

export type AllocationStatus =
  | "AI_COMPLETED"
  | "PENDING_REVIEW"
  | "APPROVED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "REJECTED";

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  skills: string[];
  activeTasks: number;
  maxCapacity: number;
  avatarColor: string;
}

export type AllocationSource = "CONSOLE" | "WEBHOOK" | "BATCH" | "DEMO";

export interface AllocationItem {
  id: string;
  parentTaskId: string;
  parentTaskTitle: string;
  isSplit: boolean;
  priority: Priority;
  subtaskTitle: string;
  assigneeType: AssigneeType;
  assignedHumanId: string | null;
  confidenceScore: number;
  riskLevel: RiskLevel;
  requiredSkills: string[];
  reasoning: string;
  aiExecutionOutput: string | null;
  editedOutput?: string | null;
  status: AllocationStatus;
  source?: AllocationSource;
  createdAt: string;
  providerUsed?: string | null;
}

export interface GuardrailPolicyItem {
  id: string;
  name: string;
  category: string;
  pattern: string;
  thresholdInr: number | null;
  enabled: boolean;
  action: string;
  createdAt: string;
}

export interface AuditLogItem {
  id: string;
  allocationId: string | null;
  actor: string;
  action: string;
  details: string;
  createdAt: string;
}

export type WorkspaceRole = "admin" | "reviewer" | "specialist";

export interface ApiAllocationSubtask {
  subtaskTitle: string;
  assigneeType: AssigneeType;
  assignedHumanId: string | null;
  confidenceScore: number;
  riskLevel: RiskLevel;
  requiredSkills: string[];
  reasoning: string;
  aiExecutionOutput: string | null;
}

export interface AllocateResponse {
  taskTitle: string;
  isSplit: boolean;
  allocations: ApiAllocationSubtask[];
  providerUsed: "groq" | "gemini" | "heuristic";
}

export type LLMProvider = "auto" | "groq" | "gemini" | "heuristic";

export interface ApiSettings {
  provider: LLMProvider;
  apiKey: string;
}
