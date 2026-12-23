"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Lightning,
  ShieldWarning,
  Sparkle,
} from "@phosphor-icons/react";
import { PRESET_SCENARIOS } from "@/lib/seedData";
import { Priority } from "@/types/allocation";

interface TaskIntakeConsoleProps {
  onAllocate: (description: string, priority: Priority) => Promise<void>;
  isAllocating: boolean;
}

const PRIORITIES: Priority[] = ["Low", "Medium", "High", "Critical"];

const TRIAGE_STEPS = [
  "Inspecting complexity & safety guardrails...",
  "Scoring team skills & live bandwidth...",
  "Routing & generating execution output...",
];

export function TaskIntakeConsole({
  onAllocate,
  isAllocating,
}: TaskIntakeConsoleProps) {
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (!isAllocating) return;
    const interval = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % TRIAGE_STEPS.length);
    }, 650);
    return () => clearInterval(interval);
  }, [isAllocating]);

  const activeStep = isAllocating ? stepIndex : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || isAllocating) return;
    setStepIndex(0);
    await onAllocate(description.trim(), priority);
    setDescription("");
  };

  const handlePresetClick = (presetDesc: string, presetPriority: Priority) => {
    setDescription(presetDesc);
    setPriority(presetPriority);
  };

  return (
    <section className="rounded-[20px] bg-[#EDEDED] dark:bg-zinc-900 border border-[#FFFFFF] dark:border-zinc-800 p-[25.72px]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-[11.65px] mb-[16px]">
        <div className="flex items-center gap-[11.65px]">
          <div className="h-9 w-9 rounded-full bg-[#FFFFFF] dark:bg-zinc-800 flex items-center justify-center shrink-0">
            <Lightning size={18} weight="fill" className="text-[#FF2F00]" />
          </div>
          <h2 className="text-[22px] font-normal leading-[1.3] text-[#000000] dark:text-zinc-100">
            Task Triage
          </h2>
        </div>
        <div className="inline-flex items-center gap-1.5 text-[12.5px] font-normal text-[#000000] dark:text-zinc-950 bg-[#FFB700] rounded-full px-[14px] py-[4px] shrink-0">
          <ShieldWarning size={15} weight="fill" />
          Guardrails Active
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-[16px]">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="Describe a task or multi-step project..."
          className="w-full rounded-[20px] border border-[#FFFFFF] dark:border-zinc-800 bg-[#FFFFFF] dark:bg-zinc-950 pt-[20px] pr-[24px] pb-[20px] pl-[20px] text-[14px] font-normal leading-[1.3] text-[#000000] dark:text-zinc-100 placeholder:text-[#666666] dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#FF2F00]/40 transition-all duration-200 resize-none"
        />

        {/* Preset Scenario Chips */}
        <div className="flex flex-wrap gap-[7.65px]">
          {PRESET_SCENARIOS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() =>
                handlePresetClick(preset.description, preset.priority)
              }
              className="group inline-flex items-center gap-[7.65px] rounded-full border border-[#FFFFFF] dark:border-zinc-800 bg-[#FFFFFF] dark:bg-zinc-950 hover:bg-[#FAFAFA] dark:hover:bg-zinc-800 px-[14px] py-[7.65px] text-left text-[12.5px] transition-colors duration-200 cursor-pointer"
            >
              <span className="rounded-full bg-[#EDEDED] dark:bg-zinc-800 px-2 py-0.5 text-[11px] font-semibold text-[#000000] dark:text-zinc-200">
                {preset.badge}
              </span>
              <span className="text-[#666666] dark:text-zinc-300 group-hover:text-[#000000] dark:group-hover:text-white line-clamp-1 max-w-[240px]">
                {preset.label}
              </span>
            </button>
          ))}
        </div>

        {/* Priority Selector + Animated Submit Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-[11.65px]">
          <div className="flex items-center gap-[7.65px] flex-wrap">
            <span className="text-[14px] font-normal text-[#666666] dark:text-zinc-400 mr-1">
              Priority:
            </span>
            {PRIORITIES.map((p) => {
              const active = priority === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`rounded-full px-[16px] h-[31px] text-[14px] font-normal transition-colors duration-200 cursor-pointer border ${
                    active
                      ? p === "Critical"
                        ? "bg-[#FF2F00] text-[#000000] border-[#FF2F00]"
                        : "bg-[#000000] text-[#FFFFFF] dark:bg-zinc-100 dark:text-zinc-950 border-[#000000] dark:border-zinc-100"
                      : "bg-[#FFFFFF] dark:bg-zinc-950 text-[#000000] dark:text-zinc-300 border-[#FFFFFF] dark:border-zinc-800 hover:bg-[#FAFAFA]"
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>

          <button
            type="submit"
            disabled={!description.trim() || isAllocating}
            className="relative inline-flex items-center justify-center gap-2 rounded-full bg-[#FF2F00] hover:opacity-90 px-[22.95px] h-[40px] text-[14px] font-normal text-[#000000] disabled:opacity-45 disabled:cursor-not-allowed transition-opacity duration-200 cursor-pointer min-w-[240px]"
          >
            <AnimatePresence mode="wait">
              {isAllocating ? (
                <motion.span
                  key={activeStep}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-flex items-center gap-2 text-[12.5px]"
                >
                  <Sparkle size={16} weight="fill" className="animate-spin shrink-0" />
                  <span>{TRIAGE_STEPS[activeStep]}</span>
                </motion.span>
              ) : (
                <motion.span
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="inline-flex items-center gap-2"
                >
                  <Sparkle size={16} weight="fill" />
                  <span>Analyze & Allocate Task</span>
                  <ArrowRight size={16} weight="bold" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </form>
    </section>
  );
}
