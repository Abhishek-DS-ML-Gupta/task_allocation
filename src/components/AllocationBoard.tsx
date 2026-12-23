"use client";

import React, { useState } from "react";
import { GradientAvatar } from "@outpacelabs/avatars";
import {
  CaretDown,
  CaretUp,
  CheckCircle,
  GitBranch,
  Robot,
  ShieldCheck,
  Sparkle,
  UsersThree,
} from "@phosphor-icons/react";
import { AnimatePresence, motion } from "framer-motion";
import { family, getMemberHue } from "@/lib/orb";
import { AllocationItem, TeamMember } from "@/types/allocation";

interface AllocationBoardProps {
  allocations: AllocationItem[];
  roster: TeamMember[];
  onOpenHybridReview: (item: AllocationItem) => void;
  onCompleteHumanTask: (itemId: string) => void;
}

export function AllocationBoard({
  allocations,
  roster,
  onOpenHybridReview,
  onCompleteHumanTask,
}: AllocationBoardProps) {
  const aiItems = allocations.filter((a) => a.assigneeType === "AI_AGENT");
  const hybridItems = allocations.filter(
    (a) => a.assigneeType === "HYBRID_REVIEW"
  );
  const humanItems = allocations.filter((a) => a.assigneeType === "HUMAN");

  const getMember = (id: string | null) =>
    roster.find((m) => m.id === id) ?? null;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-[25.72px]">
      {/* Column 1: AI Autonomous Queue */}
      <QueueColumn
        title="AI Autonomous"
        count={aiItems.length}
        icon={<Robot size={18} weight="fill" className="text-[#000000] dark:text-zinc-100" />}
      >
        {aiItems.length === 0 ? (
          <EmptyColumnState text="Empty" />
        ) : (
          <AnimatePresence initial={false} mode="popLayout">
            {aiItems.map((item) => (
              <AllocationCard
                key={item.id}
                item={item}
                member={null}
                onOpenHybridReview={onOpenHybridReview}
                onCompleteHumanTask={onCompleteHumanTask}
              />
            ))}
          </AnimatePresence>
        )}
      </QueueColumn>

      {/* Column 2: Hybrid Co-Pilot Review Queue */}
      <QueueColumn
        title="Hybrid Review"
        count={hybridItems.length}
        icon={<ShieldCheck size={18} weight="fill" className="text-[#FF2F00]" />}
      >
        {hybridItems.length === 0 ? (
          <EmptyColumnState text="Empty" />
        ) : (
          <AnimatePresence initial={false} mode="popLayout">
            {hybridItems.map((item) => (
              <AllocationCard
                key={item.id}
                item={item}
                member={getMember(item.assignedHumanId)}
                onOpenHybridReview={onOpenHybridReview}
                onCompleteHumanTask={onCompleteHumanTask}
              />
            ))}
          </AnimatePresence>
        )}
      </QueueColumn>

      {/* Column 3: Human Workforce Queue */}
      <QueueColumn
        title="Human Workforce"
        count={humanItems.length}
        icon={<UsersThree size={18} weight="fill" className="text-[#000000] dark:text-zinc-100" />}
      >
        {humanItems.length === 0 ? (
          <EmptyColumnState text="Empty" />
        ) : (
          <AnimatePresence initial={false} mode="popLayout">
            {humanItems.map((item) => (
              <AllocationCard
                key={item.id}
                item={item}
                member={getMember(item.assignedHumanId)}
                onOpenHybridReview={onOpenHybridReview}
                onCompleteHumanTask={onCompleteHumanTask}
              />
            ))}
          </AnimatePresence>
        )}
      </QueueColumn>
    </div>
  );
}

function QueueColumn({
  title,
  count,
  icon,
  children,
}: {
  title: string;
  count: number;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[20px] border border-[#FFFFFF] dark:border-zinc-800 bg-[#EDEDED] dark:bg-zinc-900 flex flex-col min-h-[420px]">
      <div className="border-b border-[#FFFFFF] dark:border-zinc-800 px-[22.95px] py-[14px] flex items-center justify-between">
        <div className="flex items-center gap-[11.65px]">
          <div className="h-8 w-8 rounded-full bg-[#FFFFFF] dark:bg-zinc-800 flex items-center justify-center shrink-0">
            {icon}
          </div>
          <h3 className="text-[18px] font-semibold leading-[1.3] text-[#000000] dark:text-zinc-100">
            {title}
          </h3>
        </div>
        <span className="rounded-full bg-[#FFFFFF] dark:bg-zinc-950 px-3 py-1 text-[12.5px] font-mono font-semibold text-[#000000] dark:text-zinc-200">
          {count}
        </span>
      </div>

      <div className="p-[16px] space-y-[11.65px] flex-1">{children}</div>
    </div>
  );
}

function EmptyColumnState({ text }: { text: string }) {
  return (
    <div className="h-32 rounded-[20px] border border-dashed border-[#FFFFFF] dark:border-zinc-800 flex items-center justify-center text-[12.5px] text-[#666666] dark:text-zinc-500">
      {text}
    </div>
  );
}

function AllocationCard({
  item,
  member,
  onOpenHybridReview,
  onCompleteHumanTask,
}: {
  item: AllocationItem;
  member: TeamMember | null;
  onOpenHybridReview: (item: AllocationItem) => void;
  onCompleteHumanTask: (itemId: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const riskBadge =
    item.riskLevel === "HIGH"
      ? "bg-[#FF2F00] text-[#000000]"
      : item.riskLevel === "MEDIUM"
      ? "bg-[#FFB700] text-[#000000]"
      : "bg-[#EDEDED] dark:bg-zinc-800 text-[#000000] dark:text-zinc-200";

  const isCompleted =
    item.status === "COMPLETED" || item.status === "APPROVED";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.92, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.16 } }}
      transition={{ type: "spring", stiffness: 460, damping: 26 }}
      className={`rounded-[20px] border border-[#FFFFFF] dark:border-zinc-800 bg-[#FFFFFF] dark:bg-zinc-950 p-[20px] space-y-[11.65px] transition-opacity duration-200 ${
        isCompleted ? "opacity-65" : ""
      }`}
    >
      {/* Top Meta Row */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-[7.65px] flex-wrap">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${riskBadge}`}
          >
            {item.riskLevel} RISK
          </span>
          <span className="rounded-full bg-[#EDEDED] dark:bg-zinc-900 px-2.5 py-0.5 text-[11px] font-normal text-[#000000] dark:text-zinc-300">
            {item.priority}
          </span>
          {item.isSplit && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EDEDED] dark:bg-zinc-900 px-2.5 py-0.5 text-[11px] font-normal text-[#000000] dark:text-zinc-200">
              <GitBranch size={12} weight="bold" className="text-[#FF2F00]" />
              Split
            </span>
          )}
          {item.reasoning.startsWith("Overflow Escalation") && (
            <span className="rounded-full bg-[#FFB700] px-2.5 py-0.5 text-[11px] font-semibold text-[#000000]">
              Overflow
            </span>
          )}
        </div>

        <span className="text-[12.5px] font-mono text-[#666666] dark:text-zinc-400">
          {item.confidenceScore}% conf
        </span>
      </div>

      {/* Titles */}
      <div>
        {item.isSplit && (
          <p className="text-[11px] uppercase tracking-wider text-[#666666] dark:text-zinc-500 font-normal mb-1 line-clamp-1">
            Project: {item.parentTaskTitle}
          </p>
        )}
        <h4 className="text-[18px] font-semibold text-[#000000] dark:text-zinc-100 leading-[1.3]">
          {item.subtaskTitle}
        </h4>
      </div>

      {/* Reasoning */}
      <p className="text-[12.5px] font-normal leading-relaxed text-[#666666] dark:text-zinc-400">
        {item.reasoning}
      </p>

      {/* Required Skills */}
      {item.requiredSkills.length > 0 && (
        <div className="flex flex-wrap gap-[4px]">
          {item.requiredSkills.map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-[#EDEDED] dark:bg-zinc-900 px-2.5 py-0.5 text-[11px] text-[#666666] dark:text-zinc-400"
            >
              #{skill}
            </span>
          ))}
        </div>
      )}

      {/* Assigned Specialist Orb Chip */}
      {member && (
        <div className="flex items-center justify-between rounded-full bg-[#EDEDED] dark:bg-zinc-900 pl-1.5 pr-3 py-1">
          <div className="flex items-center gap-2">
            <span className="h-6 w-6 rounded-full overflow-hidden shrink-0">
              <GradientAvatar
                seed={member.name}
                size={24}
                radius={0}
                colors={family(getMemberHue(member.id))}
              />
            </span>
            <span className="text-[12.5px] font-semibold text-[#000000] dark:text-zinc-100">
              {member.name}
            </span>
          </div>
          <span className="text-[11px] text-[#666666] dark:text-zinc-400 truncate max-w-[130px]">
            {member.role}
          </span>
        </div>
      )}

      {/* Queue-Specific Interactive Actions */}
      {item.assigneeType === "AI_AGENT" && item.aiExecutionOutput && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="w-full inline-flex items-center justify-between rounded-full bg-[#EDEDED] dark:bg-zinc-900 hover:bg-[#FAFAFA] dark:hover:bg-zinc-800 px-[16px] h-[31px] text-[14px] font-normal text-[#000000] dark:text-zinc-200 transition-colors duration-200 cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <Sparkle size={14} weight="fill" className="text-[#FF2F00]" />
              View AI Output
            </span>
            {expanded ? (
              <CaretUp size={14} weight="bold" />
            ) : (
              <CaretDown size={14} weight="bold" />
            )}
          </button>

          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <pre className="mt-2 whitespace-pre-wrap rounded-[20px] bg-[#EDEDED] dark:bg-zinc-900 p-3 text-[12.5px] font-mono leading-relaxed text-[#000000] dark:text-zinc-300">
                  {item.aiExecutionOutput}
                </pre>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {item.assigneeType === "HYBRID_REVIEW" && (
        <div className="pt-1">
          {item.status === "APPROVED" ? (
            <div className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#000000] dark:text-zinc-200">
              <CheckCircle size={16} weight="fill" className="text-[#FF2F00]" />
              Approved & Finalized
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onOpenHybridReview(item)}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FF2F00] hover:opacity-90 px-[22.95px] h-[33px] text-[14px] font-normal text-[#000000] transition-opacity duration-200 cursor-pointer"
            >
              <ShieldCheck size={15} weight="fill" />
              Review & Approve / Reject
            </button>
          )}
        </div>
      )}

      {item.assigneeType === "HUMAN" && (
        <div className="pt-1">
          {item.status === "COMPLETED" ? (
            <div className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#000000] dark:text-zinc-200">
              <CheckCircle size={16} weight="fill" className="text-[#FF2F00]" />
              Completed · Bandwidth Freed
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onCompleteHumanTask(item.id)}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#EDEDED] dark:bg-zinc-900 hover:bg-[#000000] hover:text-[#FFFFFF] dark:hover:bg-zinc-100 dark:hover:text-zinc-950 px-[22.95px] h-[31px] text-[14px] font-normal text-[#000000] dark:text-zinc-200 transition-colors duration-200 cursor-pointer"
            >
              <CheckCircle size={15} weight="bold" />
              Mark Complete
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}
