"use client";

import React from "react";
import { ChartBar, Plug } from "@phosphor-icons/react";
import { AllocationItem, Priority } from "@/types/allocation";

interface AnalyticsPanelProps {
  allocations: AllocationItem[];
  onSimulateWebhook: (sourceSystem: string, text: string, priority: Priority) => void;
  isWebhookLoading: boolean;
}

export function AnalyticsPanel({
  allocations,
  onSimulateWebhook,
  isWebhookLoading,
}: AnalyticsPanelProps) {
  const hybridTotal = allocations.filter(
    (a) => a.assigneeType === "HYBRID_REVIEW" || a.status === "APPROVED"
  ).length;
  const approvedClean = allocations.filter(
    (a) => a.status === "APPROVED" && !a.editedOutput
  ).length;
  const approvedEdited = allocations.filter(
    (a) => a.status === "APPROVED" && Boolean(a.editedOutput)
  ).length;

  const avgConfidence =
    allocations.length > 0
      ? Math.round(
          allocations.reduce((acc, a) => acc + a.confidenceScore, 0) /
            allocations.length
        )
      : 0;

  const bySource = {
    CONSOLE: allocations.filter((a) => (a.source ?? "CONSOLE") === "CONSOLE").length,
    WEBHOOK: allocations.filter((a) => a.source === "WEBHOOK").length,
    BATCH: allocations.filter((a) => a.source === "BATCH").length,
    DEMO: allocations.filter((a) => a.source === "DEMO").length,
  };

  return (
    <div className="space-y-[22.95px]">
      {/* Metrics Grid */}
      <div className="rounded-[20px] border border-[#FFFFFF] dark:border-zinc-800 bg-[#EDEDED] dark:bg-zinc-900 p-[25.72px] space-y-[16px]">
        <div className="flex items-center gap-[11.65px]">
          <div className="h-9 w-9 rounded-full bg-[#FFFFFF] dark:bg-zinc-800 flex items-center justify-center shrink-0">
            <ChartBar size={18} weight="fill" className="text-[#FF2F00]" />
          </div>
          <h2 className="text-[22px] font-normal leading-[1.3] text-[#000000] dark:text-zinc-100">
            System Telemetry
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-[11.65px]">
          <div className="rounded-[20px] bg-[#FFFFFF] dark:bg-zinc-950 p-[16px]">
            <p className="text-[12.5px] text-[#666666] dark:text-zinc-400">
              Avg Confidence
            </p>
            <p className="text-[22px] font-semibold text-[#000000] dark:text-zinc-100 mt-1">
              {avgConfidence}%
            </p>
          </div>
          <div className="rounded-[20px] bg-[#FFFFFF] dark:bg-zinc-950 p-[16px]">
            <p className="text-[12.5px] text-[#666666] dark:text-zinc-400">
              Clean Approvals
            </p>
            <p className="text-[22px] font-semibold text-[#000000] dark:text-zinc-100 mt-1">
              {approvedClean}/{hybridTotal}
            </p>
          </div>
          <div className="rounded-[20px] bg-[#FFFFFF] dark:bg-zinc-950 p-[16px]">
            <p className="text-[12.5px] text-[#666666] dark:text-zinc-400">
              Edited Drafts
            </p>
            <p className="text-[22px] font-semibold text-[#000000] dark:text-zinc-100 mt-1">
              {approvedEdited}
            </p>
          </div>
          <div className="rounded-[20px] bg-[#FFFFFF] dark:bg-zinc-950 p-[16px]">
            <p className="text-[12.5px] text-[#666666] dark:text-zinc-400">
              Webhook Ingested
            </p>
            <p className="text-[22px] font-semibold text-[#FF2F00] mt-1">
              {bySource.WEBHOOK}
            </p>
          </div>
        </div>
      </div>

      {/* Webhook Ingress Simulator */}
      <div className="rounded-[20px] border border-[#FFFFFF] dark:border-zinc-800 bg-[#EDEDED] dark:bg-zinc-900 p-[25.72px] space-y-[16px]">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-[11.65px]">
            <div className="h-9 w-9 rounded-full bg-[#FFFFFF] dark:bg-zinc-800 flex items-center justify-center shrink-0">
              <Plug size={18} weight="fill" className="text-[#000000] dark:text-zinc-100" />
            </div>
            <h2 className="text-[22px] font-normal leading-[1.3] text-[#000000] dark:text-zinc-100">
              Webhook Ingress
            </h2>
          </div>
          <code className="rounded-full bg-[#FFFFFF] dark:bg-zinc-950 px-3 py-1 text-[12.5px] font-mono text-[#000000] dark:text-zinc-300">
            POST /api/webhooks/ingest
          </code>
        </div>

        <div className="flex flex-wrap gap-[7.65px]">
          <button
            type="button"
            disabled={isWebhookLoading}
            onClick={() =>
              onSimulateWebhook(
                "Zendesk",
                "VIP customer demanding immediate ₹14,500 refund for double billing",
                "Critical"
              )
            }
            className="rounded-full bg-[#FFFFFF] dark:bg-zinc-950 hover:bg-[#000000] hover:text-[#FFFFFF] px-[18px] h-[33px] text-[13px] font-normal text-[#000000] dark:text-zinc-200 transition-colors duration-200 cursor-pointer disabled:opacity-50"
          >
            Simulate Zendesk Ticket
          </button>

          <button
            type="button"
            disabled={isWebhookLoading}
            onClick={() =>
              onSimulateWebhook(
                "Linear",
                "Production API returning 502 errors on /v2/webhooks endpoint",
                "High"
              )
            }
            className="rounded-full bg-[#FFFFFF] dark:bg-zinc-950 hover:bg-[#000000] hover:text-[#FFFFFF] px-[18px] h-[33px] text-[13px] font-normal text-[#000000] dark:text-zinc-200 transition-colors duration-200 cursor-pointer disabled:opacity-50"
          >
            Simulate Linear Bug
          </button>

          <button
            type="button"
            disabled={isWebhookLoading}
            onClick={() =>
              onSimulateWebhook(
                "Slack",
                "Summarize #product-feedback thread from today into 3 action items",
                "Low"
              )
            }
            className="rounded-full bg-[#FFFFFF] dark:bg-zinc-950 hover:bg-[#000000] hover:text-[#FFFFFF] px-[18px] h-[33px] text-[13px] font-normal text-[#000000] dark:text-zinc-200 transition-colors duration-200 cursor-pointer disabled:opacity-50"
          >
            Simulate Slack Thread
          </button>
        </div>
      </div>
    </div>
  );
}
