"use client";

import React from "react";
import {
  ArrowCounterClockwise,
  Cpu,
  Key,
  Moon,
  Robot,
  ShieldCheck,
  Sparkle,
  Stack,
  Sun,
  UsersThree,
} from "@phosphor-icons/react";
import { ApiSettings } from "@/types/allocation";

interface TopNavBarProps {
  totalTasks: number;
  aiAutoResolvedPct: number;
  humanAssignedCount: number;
  pendingHybridCount: number;
  isBatchLoading: boolean;
  onLoadSampleBatch: () => void;
  onOpenSettings: () => void;
  onResetDemo: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  apiSettings: ApiSettings;
}

export function TopNavBar({
  totalTasks,
  aiAutoResolvedPct,
  humanAssignedCount,
  pendingHybridCount,
  isBatchLoading,
  onLoadSampleBatch,
  onOpenSettings,
  onResetDemo,
  isDark,
  onToggleTheme,
  apiSettings,
}: TopNavBarProps) {
  const providerLabel =
    apiSettings.provider === "heuristic"
      ? "Heuristic Engine"
      : apiSettings.apiKey
      ? apiSettings.provider === "groq"
        ? "Groq · Llama 3.3 70B"
        : apiSettings.provider === "gemini"
        ? "Gemini 4 Hydrogen"
        : apiSettings.apiKey.startsWith("gsk_")
        ? "Groq · Auto"
        : "Gemini · Auto"
      : "Auto + Fallback";

  return (
    <header className="sticky top-0 z-30 border-b border-[#FFFFFF] dark:border-zinc-800 bg-[#FAFAFA]/95 dark:bg-zinc-950/95 backdrop-blur-sm">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-[25.72px] py-[11.65px] flex flex-col gap-[11.65px] lg:flex-row lg:items-center lg:justify-between">
        {/* Brand + Engine Badge */}
        <div className="flex items-center justify-between gap-[11.65px]">
          <div className="flex items-center gap-[11.65px]">
            <div className="h-10 w-10 rounded-full bg-[#FF2F00] flex items-center justify-center shrink-0">
              <Cpu size={20} weight="fill" className="text-[#000000]" />
            </div>
            <div>
              <div className="flex items-center gap-[7.65px] flex-wrap">
                <h1 className="text-[25px] sm:text-[32px] font-normal leading-none tracking-tight text-[#000000] dark:text-zinc-50">
                  NexusRoute AI
                </h1>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDEDED] dark:bg-zinc-900 border border-[#FFFFFF] dark:border-zinc-800 px-[11.65px] py-[4px] text-[12.5px] font-normal text-[#000000] dark:text-zinc-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF2F00]" />
                  {providerLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 lg:hidden">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="h-[31px] w-[31px] rounded-full bg-[#EDEDED] dark:bg-zinc-900 text-[#000000] dark:text-zinc-200 flex items-center justify-center transition-colors duration-200 cursor-pointer"
            >
              {isDark ? <Sun size={16} weight="bold" /> : <Moon size={16} weight="bold" />}
            </button>
          </div>
        </div>

        {/* Live KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-[11.65px]">
          <div className="flex items-center gap-[11.65px] rounded-[20px] bg-[#EDEDED] dark:bg-zinc-900 border border-[#FFFFFF] dark:border-zinc-800 px-[16px] py-[10px]">
            <Stack size={18} weight="bold" className="text-[#666666] dark:text-zinc-400 shrink-0" />
            <div>
              <p className="text-[12.5px] font-normal text-[#666666] dark:text-zinc-400">
                Total Tasks
              </p>
              <p className="text-[18px] font-semibold leading-[1.3] tabular-nums text-[#000000] dark:text-zinc-50">
                {totalTasks}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-[11.65px] rounded-[20px] bg-[#EDEDED] dark:bg-zinc-900 border border-[#FFFFFF] dark:border-zinc-800 px-[16px] py-[10px]">
            <Robot size={18} weight="fill" className="text-[#000000] dark:text-zinc-100 shrink-0" />
            <div>
              <p className="text-[12.5px] font-normal text-[#666666] dark:text-zinc-400">
                AI Resolved
              </p>
              <p className="text-[18px] font-semibold leading-[1.3] tabular-nums text-[#000000] dark:text-zinc-50">
                {aiAutoResolvedPct}%
              </p>
            </div>
          </div>

          <div className="flex items-center gap-[11.65px] rounded-[20px] bg-[#EDEDED] dark:bg-zinc-900 border border-[#FFFFFF] dark:border-zinc-800 px-[16px] py-[10px]">
            <UsersThree size={18} weight="fill" className="text-[#000000] dark:text-zinc-100 shrink-0" />
            <div>
              <p className="text-[12.5px] font-normal text-[#666666] dark:text-zinc-400">
                Human Active
              </p>
              <p className="text-[18px] font-semibold leading-[1.3] tabular-nums text-[#000000] dark:text-zinc-50">
                {humanAssignedCount}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-[11.65px] rounded-[20px] bg-[#EDEDED] dark:bg-zinc-900 border border-[#FFFFFF] dark:border-zinc-800 px-[16px] py-[10px]">
            <ShieldCheck size={18} weight="fill" className="text-[#FF2F00] shrink-0" />
            <div>
              <p className="text-[12.5px] font-normal text-[#666666] dark:text-zinc-400">
                Pending Hybrid
              </p>
              <p className="text-[18px] font-semibold leading-[1.3] tabular-nums text-[#FF2F00]">
                {pendingHybridCount}
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons — Pill-shaped controls */}
        <div className="flex flex-wrap items-center gap-[7.65px]">
          <button
            type="button"
            onClick={onLoadSampleBatch}
            disabled={isBatchLoading}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FF2F00] hover:opacity-90 px-[22.95px] h-[33px] text-[14px] font-normal text-[#000000] transition-opacity duration-200 disabled:opacity-50 cursor-pointer"
          >
            <Sparkle size={15} weight="fill" className={isBatchLoading ? "animate-spin" : ""} />
            {isBatchLoading ? "Routing..." : "Load Sample Batch"}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#EDEDED] dark:bg-zinc-900 hover:bg-[#FFFFFF] dark:hover:bg-zinc-800 border border-[#FFFFFF] dark:border-zinc-800 px-[22.95px] h-[31px] text-[14px] font-normal text-[#000000] dark:text-zinc-200 transition-colors duration-200 cursor-pointer"
          >
            <Key size={15} weight="bold" className="text-[#666666] dark:text-zinc-400" />
            API Key Settings
          </button>

          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#EDEDED] dark:bg-zinc-900 hover:bg-[#FFFFFF] dark:hover:bg-zinc-800 border border-[#FFFFFF] dark:border-zinc-800 px-[22.95px] h-[31px] text-[14px] font-normal text-[#000000] dark:text-zinc-200 transition-colors duration-200 cursor-pointer"
          >
            <ArrowCounterClockwise size={15} weight="bold" className="text-[#666666] dark:text-zinc-400" />
            Reset Demo
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle dark/light mode"
            className="hidden lg:inline-flex h-[31px] w-[31px] items-center justify-center rounded-full bg-[#EDEDED] dark:bg-zinc-900 hover:bg-[#FFFFFF] dark:hover:bg-zinc-800 border border-[#FFFFFF] dark:border-zinc-800 text-[#000000] dark:text-zinc-200 transition-colors duration-200 cursor-pointer"
          >
            {isDark ? <Sun size={16} weight="bold" /> : <Moon size={16} weight="bold" />}
          </button>
        </div>
      </div>
    </header>
  );
}
