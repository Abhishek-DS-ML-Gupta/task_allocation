"use client";

import React, { useState } from "react";
import { Plus, ShieldCheck } from "@phosphor-icons/react";
import { GuardrailPolicyItem } from "@/types/allocation";

interface PolicyEnginePanelProps {
  policies: GuardrailPolicyItem[];
  onTogglePolicy: (id: string, enabled: boolean) => void;
  onUpdateThreshold: (id: string, thresholdInr: number) => void;
  onCreatePolicy: (name: string, pattern: string) => void;
}

export function PolicyEnginePanel({
  policies,
  onTogglePolicy,
  onUpdateThreshold,
  onCreatePolicy,
}: PolicyEnginePanelProps) {
  const [name, setName] = useState("");
  const [pattern, setPattern] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !pattern.trim()) return;
    onCreatePolicy(name.trim(), pattern.trim());
    setName("");
    setPattern("");
  };

  return (
    <div className="space-y-[22.95px]">
      <div className="rounded-[20px] border border-[#FFFFFF] dark:border-zinc-800 bg-[#EDEDED] dark:bg-zinc-900 p-[25.72px] space-y-[16px]">
        <div className="flex items-center gap-[11.65px]">
          <div className="h-9 w-9 rounded-full bg-[#FFFFFF] dark:bg-zinc-800 flex items-center justify-center shrink-0">
            <ShieldCheck size={18} weight="fill" className="text-[#FF2F00]" />
          </div>
          <h2 className="text-[22px] font-normal leading-[1.3] text-[#000000] dark:text-zinc-100">
            Guardrail Policies
          </h2>
        </div>

        <div className="space-y-[11.65px]">
          {policies.map((p) => (
            <div
              key={p.id}
              className="rounded-[20px] border border-[#FFFFFF] dark:border-zinc-800 bg-[#FFFFFF] dark:bg-zinc-950 p-[16px] flex flex-col sm:flex-row sm:items-center justify-between gap-[11.65px]"
            >
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[14px] font-semibold text-[#000000] dark:text-zinc-100">
                    {p.name}
                  </span>
                  <span className="rounded-full bg-[#EDEDED] dark:bg-zinc-900 px-2.5 py-0.5 text-[11px] font-normal text-[#666666] dark:text-zinc-400">
                    {p.category}
                  </span>
                </div>
                <p className="text-[12.5px] font-mono text-[#666666] dark:text-zinc-400 line-clamp-1">
                  {p.pattern}
                </p>
              </div>

              <div className="flex items-center gap-[11.65px] shrink-0">
                {p.category === "FINANCIAL" && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[12.5px] text-[#666666] dark:text-zinc-400">
                      ₹
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      defaultValue={p.thresholdInr ?? 5000}
                      onBlur={(e) =>
                        onUpdateThreshold(p.id, Number(e.target.value) || 5000)
                      }
                      className="w-24 rounded-full border border-[#EDEDED] dark:border-zinc-800 bg-[#FAFAFA] dark:bg-zinc-900 px-3 py-1 text-[13px] font-mono text-[#000000] dark:text-zinc-100"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onTogglePolicy(p.id, !p.enabled)}
                  className={`rounded-full px-[16px] h-[31px] text-[13px] font-normal transition-colors duration-200 cursor-pointer ${
                    p.enabled
                      ? "bg-[#FF2F00] text-[#000000]"
                      : "bg-[#EDEDED] dark:bg-zinc-800 text-[#666666] dark:text-zinc-400"
                  }`}
                >
                  {p.enabled ? "Enabled" : "Disabled"}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add Custom Rule */}
        <form
          onSubmit={handleAdd}
          className="rounded-[20px] bg-[#FFFFFF] dark:bg-zinc-950 p-[16px] grid grid-cols-1 sm:grid-cols-12 gap-[11.65px]"
        >
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Custom Rule Name (e.g. VIP Account)"
            className="sm:col-span-4 rounded-full border border-[#EDEDED] dark:border-zinc-800 bg-[#FAFAFA] dark:bg-zinc-900 px-4 py-2 text-[14px] text-[#000000] dark:text-zinc-100"
          />
          <input
            type="text"
            required
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            placeholder="Keywords (comma-separated: vip, executive, board)"
            className="sm:col-span-6 rounded-full border border-[#EDEDED] dark:border-zinc-800 bg-[#FAFAFA] dark:bg-zinc-900 px-4 py-2 text-[14px] text-[#000000] dark:text-zinc-100"
          />
          <button
            type="submit"
            className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#000000] dark:bg-zinc-100 text-[#FFFFFF] dark:text-zinc-950 h-[38px] text-[14px] font-normal cursor-pointer"
          >
            <Plus size={14} weight="bold" />
            Add Rule
          </button>
        </form>
      </div>
    </div>
  );
}
