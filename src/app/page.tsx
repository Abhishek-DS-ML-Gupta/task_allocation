"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AllocationBoard } from "@/components/AllocationBoard";
import { AnalyticsPanel } from "@/components/AnalyticsPanel";
import { AuditLogPanel } from "@/components/AuditLogPanel";
import { HybridReviewModal } from "@/components/HybridReviewModal";
import { PolicyEnginePanel } from "@/components/PolicyEnginePanel";
import { SettingsModal } from "@/components/SettingsModal";
import { TaskIntakeConsole } from "@/components/TaskIntakeConsole";
import { TeamRosterSidebar } from "@/components/TeamRosterSidebar";
import { TopNavBar } from "@/components/TopNavBar";
import {
  INITIAL_ALLOCATIONS,
  INITIAL_TEAM_MEMBERS,
  SAMPLE_BATCH_TASKS,
} from "@/lib/seedData";
import {
  AllocationItem,
  ApiSettings,
  AuditLogItem,
  GuardrailPolicyItem,
  Priority,
  TeamMember,
  WorkspaceRole,
} from "@/types/allocation";

const STORAGE_KEYS = {
  settings: "nexusroute_api_settings_v1",
  theme: "nexusroute_theme_v1",
};

type ActiveTab = "board" | "policies" | "audit" | "analytics";

export default function HomePage() {
  const [allocations, setAllocations] =
    useState<AllocationItem[]>(INITIAL_ALLOCATIONS);
  const [roster, setRoster] = useState<TeamMember[]>(INITIAL_TEAM_MEMBERS);
  const [policies, setPolicies] = useState<GuardrailPolicyItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [apiSettings, setApiSettings] = useState<ApiSettings>({
    provider: "auto",
    apiKey: "",
  });
  const [isDark, setIsDark] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const [activeTab, setActiveTab] = useState<ActiveTab>("board");
  const [workspaceRole, setWorkspaceRole] = useState<WorkspaceRole>("admin");

  const [isAllocating, setIsAllocating] = useState(false);
  const [isBatchLoading, setIsBatchLoading] = useState(false);
  const [isWebhookLoading, setIsWebhookLoading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [reviewItem, setReviewItem] = useState<AllocationItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  }, []);

  const refreshStateFromDb = useCallback(async () => {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.allocations)) setAllocations(data.allocations);
      if (Array.isArray(data.roster)) setRoster(data.roster);
      if (Array.isArray(data.policies)) setPolicies(data.policies);
      if (Array.isArray(data.auditLogs)) setAuditLogs(data.auditLogs);
    } catch (err) {
      console.warn("Failed to fetch DB state:", err);
    }
  }, []);

  // Hydrate API settings & theme from localStorage, and live data from SQLite
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const savedSettings = localStorage.getItem(STORAGE_KEYS.settings);
        const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
        if (savedSettings) setApiSettings(JSON.parse(savedSettings));
        if (savedTheme === "dark") {
          setIsDark(true);
          document.documentElement.classList.add("dark");
        } else {
          setIsDark(false);
          document.documentElement.classList.remove("dark");
        }
      } catch (err) {
        console.warn("Failed to hydrate settings:", err);
      } finally {
        setHydrated(true);
      }
      refreshStateFromDb();
    }, 0);
    return () => clearTimeout(timer);
  }, [refreshStateFromDb]);

  useEffect(() => {
    const es = new EventSource("/api/events");
    es.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed?.type === "STATE_UPDATED") {
          refreshStateFromDb();
        }
      } catch {
        // Ignore keepalive or malformed frames
      }
    };
    return () => es.close();
  }, [refreshStateFromDb]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(apiSettings));
  }, [apiSettings, hydrated]);

  useEffect(() => {
    const es = new EventSource("/api/events");
    es.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed?.type === "STATE_UPDATED") {
          refreshStateFromDb();
        }
      } catch {
        // Ignore keepalive or malformed frames
      }
    };
    return () => es.close();
  }, [refreshStateFromDb]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.theme, isDark ? "dark" : "light");
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark, hydrated]);

  const buildHeaders = () => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "x-provider": apiSettings.provider,
    };
    if (apiSettings.apiKey) {
      headers["x-api-key"] = apiSettings.apiKey;
    }
    return headers;
  };

  const handleAllocate = async (description: string, priority: Priority) => {
    setIsAllocating(true);
    try {
      const res = await fetch("/api/allocate", {
        method: "POST",
        headers: buildHeaders(),
        body: JSON.stringify({ description, priority, source: "CONSOLE" }),
      });
      if (!res.ok) throw new Error("Failed to allocate task");
      const data = await res.json();

      if (Array.isArray(data.persistedAllocations)) {
        setAllocations((prev) => [...data.persistedAllocations, ...prev]);
      }
      if (Array.isArray(data.roster)) {
        setRoster(data.roster);
      }
      if (Array.isArray(data.auditLogs)) {
        setAuditLogs((prev) => [...data.auditLogs, ...prev]);
      }
      const count = data.persistedAllocations?.length ?? 1;
      const piiNote =
        data.piiRedactedCount > 0
          ? `PII masked (${data.piiRedactedCount}) · `
          : "";
      showToast(
        `${piiNote}${
          count > 1
            ? `Decomposed into ${count} parallel sub-tasks`
            : `Allocated to ${data.allocations?.[0]?.assigneeType.replace("_", " ")}`
        }`
      );
    } catch (err) {
      console.error(err);
      showToast("Error allocating task.");
    } finally {
      setIsAllocating(false);
    }
  };

  const handleLoadSampleBatch = async () => {
    if (isBatchLoading) return;
    setIsBatchLoading(true);
    try {
      for (const sample of SAMPLE_BATCH_TASKS) {
        await fetch("/api/allocate", {
          method: "POST",
          headers: buildHeaders(),
          body: JSON.stringify({
            description: sample.description,
            priority: sample.priority,
            source: "BATCH",
          }),
        });
      }
      await refreshStateFromDb();
      showToast("Routed sample batch & persisted to DB");
    } catch (err) {
      console.error(err);
      showToast("Failed to load sample batch.");
    } finally {
      setIsBatchLoading(false);
    }
  };

  const handleCompleteHumanTask = async (itemId: string) => {
    try {
      const res = await fetch(`/api/allocations/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "complete", actor: workspaceRole }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setAllocations((prev) =>
        prev.map((a) => (a.id === itemId ? data.allocation : a))
      );
      if (Array.isArray(data.roster)) setRoster(data.roster);
      if (Array.isArray(data.auditLogs)) {
        setAuditLogs((prev) => [...data.auditLogs, ...prev]);
      }
      showToast("Task marked complete · Bandwidth freed");
    } catch (err) {
      console.error(err);
      showToast("Failed to complete task.");
    }
  };

  const handleApproveHybrid = async (itemId: string, editedDraft: string) => {
    try {
      const res = await fetch(`/api/allocations/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "approve",
          editedDraft,
          actor: workspaceRole,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setAllocations((prev) =>
        prev.map((a) => (a.id === itemId ? data.allocation : a))
      );
      if (Array.isArray(data.roster)) setRoster(data.roster);
      if (Array.isArray(data.auditLogs)) {
        setAuditLogs((prev) => [...data.auditLogs, ...prev]);
      }
      showToast("Approved & dispatched · Bandwidth freed");
    } catch (err) {
      console.error(err);
      showToast("Failed to approve draft.");
    }
  };

  const handleRejectReassignHybrid = async (
    itemId: string,
    newHumanId: string | null
  ) => {
    try {
      const res = await fetch(`/api/allocations/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reject_reassign",
          newHumanId,
          actor: workspaceRole,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setAllocations((prev) =>
        prev.map((a) => (a.id === itemId ? data.allocation : a))
      );
      if (Array.isArray(data.roster)) setRoster(data.roster);
      if (Array.isArray(data.auditLogs)) {
        setAuditLogs((prev) => [...data.auditLogs, ...prev]);
      }
      showToast("Draft rejected · Reassigned to Human Queue");
    } catch (err) {
      console.error(err);
      showToast("Failed to reassign task.");
    }
  };

  const handleAddTeamMember = async (
    member: Omit<TeamMember, "id" | "activeTasks" | "avatarColor">
  ) => {
    try {
      const res = await fetch("/api/roster", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(member),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      if (data.member) setRoster((prev) => [...prev, data.member]);
      if (data.auditLog) setAuditLogs((prev) => [data.auditLog, ...prev]);
      showToast(`Added ${member.name} to team roster`);
    } catch (err) {
      console.error(err);
      showToast("Failed to add team member.");
    }
  };

  const handleTogglePolicy = async (id: string, enabled: boolean) => {
    try {
      const res = await fetch("/api/policies", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, enabled }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setPolicies((prev) => prev.map((p) => (p.id === id ? data.policy : p)));
      if (data.auditLog) setAuditLogs((prev) => [data.auditLog, ...prev]);
      showToast(`Policy ${enabled ? "enabled" : "disabled"}`);
    } catch (err) {
      console.error(err);
      showToast("Failed to update policy.");
    }
  };

  const handleUpdateThreshold = async (id: string, thresholdInr: number) => {
    try {
      const res = await fetch("/api/policies", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, thresholdInr }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setPolicies((prev) => prev.map((p) => (p.id === id ? data.policy : p)));
      if (data.auditLog) setAuditLogs((prev) => [data.auditLog, ...prev]);
      showToast(`Updated threshold to ₹${thresholdInr}`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreatePolicy = async (name: string, pattern: string) => {
    try {
      const res = await fetch("/api/policies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, pattern, category: "CUSTOM" }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      if (data.policy) setPolicies((prev) => [...prev, data.policy]);
      if (data.auditLog) setAuditLogs((prev) => [data.auditLog, ...prev]);
      showToast(`Added guardrail rule "${name}"`);
    } catch (err) {
      console.error(err);
      showToast("Failed to create policy.");
    }
  };

  const handleSimulateWebhook = async (
    sourceSystem: string,
    text: string,
    priority: Priority
  ) => {
    setIsWebhookLoading(true);
    try {
      const res = await fetch("/api/webhooks/ingest", {
        method: "POST",
        headers: buildHeaders(),
        body: JSON.stringify({ sourceSystem, text, priority }),
      });
      if (!res.ok) throw new Error("Webhook failed");
      await refreshStateFromDb();
      showToast(`${sourceSystem} webhook ingested & routed`);
    } catch (err) {
      console.error(err);
      showToast("Webhook ingestion failed.");
    } finally {
      setIsWebhookLoading(false);
    }
  };

  const handleResetDemo = async () => {
    try {
      const res = await fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset" }),
      });
      if (!res.ok) throw new Error("Reset failed");
      const data = await res.json();
      if (Array.isArray(data.allocations)) setAllocations(data.allocations);
      if (Array.isArray(data.roster)) setRoster(data.roster);
      if (Array.isArray(data.policies)) setPolicies(data.policies);
      if (Array.isArray(data.auditLogs)) setAuditLogs(data.auditLogs);
      showToast("Database reset to initial demo state");
    } catch (err) {
      console.error(err);
      showToast("Failed to reset database.");
    }
  };

  const filteredAllocations = useMemo(() => {
    if (workspaceRole === "reviewer") {
      return allocations.filter(
        (a) => a.assigneeType === "HYBRID_REVIEW" || a.status === "APPROVED"
      );
    }
    if (workspaceRole === "specialist") {
      return allocations.filter((a) => a.assigneeType === "HUMAN");
    }
    return allocations;
  }, [allocations, workspaceRole]);

  const kpis = useMemo(() => {
    const totalTasks = allocations.length;
    const aiCount = allocations.filter(
      (a) => a.assigneeType === "AI_AGENT"
    ).length;
    const aiAutoResolvedPct =
      totalTasks > 0 ? Math.round((aiCount / totalTasks) * 100) : 0;
    const humanAssignedCount = allocations.filter(
      (a) => a.assigneeType === "HUMAN" && a.status !== "COMPLETED"
    ).length;
    const pendingHybridCount = allocations.filter(
      (a) => a.assigneeType === "HYBRID_REVIEW" && a.status === "PENDING_REVIEW"
    ).length;

    return {
      totalTasks,
      aiAutoResolvedPct,
      humanAssignedCount,
      pendingHybridCount,
    };
  }, [allocations]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-zinc-950">
      <TopNavBar
        totalTasks={kpis.totalTasks}
        aiAutoResolvedPct={kpis.aiAutoResolvedPct}
        humanAssignedCount={kpis.humanAssignedCount}
        pendingHybridCount={kpis.pendingHybridCount}
        isBatchLoading={isBatchLoading}
        onLoadSampleBatch={handleLoadSampleBatch}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onResetDemo={handleResetDemo}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        apiSettings={apiSettings}
      />

      {/* Minimal Navigation Tabs + Role Workspace Switcher */}
      <div className="max-w-[1600px] w-full mx-auto px-4 sm:px-[25.72px] pt-[16px] flex flex-col sm:flex-row sm:items-center justify-between gap-[11.65px]">
        <div className="flex items-center gap-[7.65px] flex-wrap">
          {(
            [
              { id: "board", label: "Allocation Board" },
              { id: "policies", label: "Policy Engine" },
              { id: "audit", label: "Audit Trail" },
              { id: "analytics", label: "Telemetry & Webhooks" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-[18px] h-[33px] text-[14px] font-normal transition-colors duration-200 cursor-pointer ${
                activeTab === tab.id
                  ? "bg-[#000000] text-[#FFFFFF] dark:bg-zinc-100 dark:text-zinc-950"
                  : "bg-[#EDEDED] dark:bg-zinc-900 text-[#000000] dark:text-zinc-300 hover:bg-[#FFFFFF]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-[7.65px]">
          <span className="text-[12.5px] text-[#666666] dark:text-zinc-400">
            Role:
          </span>
          {(["admin", "reviewer", "specialist"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setWorkspaceRole(r)}
              className={`rounded-full px-[14px] h-[29px] text-[12.5px] capitalize transition-colors duration-200 cursor-pointer ${
                workspaceRole === r
                  ? "bg-[#FF2F00] text-[#000000]"
                  : "bg-[#EDEDED] dark:bg-zinc-900 text-[#666666] dark:text-zinc-400"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-[25.72px] py-[25.72px] grid grid-cols-1 lg:grid-cols-12 gap-[25.72px]">
        <div className="lg:col-span-9 space-y-[25.72px]">
          {activeTab === "board" && (
            <>
              <TaskIntakeConsole
                onAllocate={handleAllocate}
                isAllocating={isAllocating}
              />
              <AllocationBoard
                allocations={filteredAllocations}
                roster={roster}
                onOpenHybridReview={(item) => setReviewItem(item)}
                onCompleteHumanTask={handleCompleteHumanTask}
              />
            </>
          )}

          {activeTab === "policies" && (
            <PolicyEnginePanel
              policies={policies}
              onTogglePolicy={handleTogglePolicy}
              onUpdateThreshold={handleUpdateThreshold}
              onCreatePolicy={handleCreatePolicy}
            />
          )}

          {activeTab === "audit" && <AuditLogPanel logs={auditLogs} />}

          {activeTab === "analytics" && (
            <AnalyticsPanel
              allocations={allocations}
              onSimulateWebhook={handleSimulateWebhook}
              isWebhookLoading={isWebhookLoading}
            />
          )}
        </div>

        <div className="lg:col-span-3">
          <TeamRosterSidebar
            roster={roster}
            onAddMember={handleAddTeamMember}
          />
        </div>
      </main>

      <SettingsModal
        key={isSettingsOpen ? "open" : "closed"}
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={apiSettings}
        onSave={(next) => {
          setApiSettings(next);
          showToast("API provider settings saved");
        }}
      />

      <HybridReviewModal
        key={reviewItem?.id ?? "none"}
        item={reviewItem}
        roster={roster}
        onClose={() => setReviewItem(null)}
        onApprove={handleApproveHybrid}
        onRejectReassign={handleRejectReassignHybrid}
      />

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 rounded-full border border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] px-[22.95px] py-[7.65px] text-[14px] font-normal">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
