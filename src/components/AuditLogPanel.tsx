"use client";

import React from "react";
import { ClockCounterClockwise } from "@phosphor-icons/react";
import { AuditLogItem } from "@/types/allocation";

interface AuditLogPanelProps {
  logs: AuditLogItem[];
}

export function AuditLogPanel({ logs }: AuditLogPanelProps) {
  return (
    <div className="rounded-[20px] border border-[#FFFFFF] dark:border-zinc-800 bg-[#EDEDED] dark:bg-zinc-900 p-[25.72px] space-y-[16px]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-[11.65px]">
          <div className="h-9 w-9 rounded-full bg-[#FFFFFF] dark:bg-zinc-800 flex items-center justify-center shrink-0">
            <ClockCounterClockwise
              size={18}
              weight="bold"
              className="text-[#000000] dark:text-zinc-100"
            />
          </div>
          <h2 className="text-[22px] font-normal leading-[1.3] text-[#000000] dark:text-zinc-100">
            Audit Trail
          </h2>
        </div>
        <span className="rounded-full bg-[#FFFFFF] dark:bg-zinc-950 px-3 py-1 text-[12.5px] font-mono text-[#000000] dark:text-zinc-200">
          {logs.length} events
        </span>
      </div>

      <div className="space-y-[7.65px]">
        {logs.map((log) => (
          <div
            key={log.id}
            className="rounded-[20px] border border-[#FFFFFF] dark:border-zinc-800 bg-[#FFFFFF] dark:bg-zinc-950 px-[16px] py-[12px] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="rounded-full bg-[#EDEDED] dark:bg-zinc-900 px-2.5 py-0.5 text-[11px] font-semibold text-[#000000] dark:text-zinc-200">
                  {log.action}
                </span>
                <span className="text-[12.5px] font-semibold text-[#000000] dark:text-zinc-100">
                  {log.actor}
                </span>
              </div>
              <p className="text-[12.5px] font-normal text-[#666666] dark:text-zinc-400">
                {log.details}
              </p>
            </div>
            <span className="text-[11px] font-mono text-[#666666] dark:text-zinc-500 shrink-0">
              {new Date(log.createdAt).toLocaleTimeString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
