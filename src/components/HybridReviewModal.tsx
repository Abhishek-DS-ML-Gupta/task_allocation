"use client";

import React, { useState } from "react";
import { GradientAvatar } from "@outpacelabs/avatars";
import { ArrowsClockwise, Check, ShieldCheck, X } from "@phosphor-icons/react";
import { family, getMemberHue } from "@/lib/orb";
import { AllocationItem, TeamMember } from "@/types/allocation";

interface HybridReviewModalProps {
  item: AllocationItem | null;
  roster: TeamMember[];
  onClose: () => void;
  onApprove: (itemId: string, editedDraft: string) => void;
  onRejectReassign: (itemId: string, newHumanId: string | null) => void;
}

export function HybridReviewModal({
  item,
  roster,
  onClose,
  onApprove,
  onRejectReassign,
}: HybridReviewModalProps) {
  const [draft, setDraft] = useState(item?.aiExecutionOutput ?? "");
  const [reassignHumanId, setReassignHumanId] = useState<string>(
    item?.assignedHumanId ?? roster[0]?.id ?? ""
  );

  if (!item) return null;

  const assignedMember = roster.find((m) => m.id === item.assignedHumanId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl rounded-[20px] border border-[#FFFFFF] dark:border-zinc-800 bg-[#FAFAFA] dark:bg-zinc-900 p-[25.72px] max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 pb-[11.65px] border-b border-[#EDEDED] dark:border-zinc-800">
          <div>
            <div className="flex items-center gap-[7.65px] flex-wrap">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFB700] px-3 py-0.5 text-[12.5px] font-normal text-[#000000]">
                <ShieldCheck size={14} weight="fill" />
                Hybrid Co-Pilot Review
              </span>
              {assignedMember && (
                <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[#666666] dark:text-zinc-400">
                  <span className="h-5 w-5 rounded-full overflow-hidden inline-block">
                    <GradientAvatar
                      seed={assignedMember.name}
                      size={20}
                      radius={0}
                      colors={family(getMemberHue(assignedMember.id))}
                    />
                  </span>
                  <strong className="text-[#000000] dark:text-zinc-200">
                    {assignedMember.name}
                  </strong>
                </span>
              )}
            </div>
            <h3 className="mt-2 text-[22px] font-normal leading-[1.3] text-[#000000] dark:text-zinc-100">
              {item.subtaskTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-[31px] w-[31px] rounded-full bg-[#EDEDED] dark:bg-zinc-800 flex items-center justify-center text-[#000000] dark:text-zinc-200 cursor-pointer shrink-0"
          >
            <X size={15} weight="bold" />
          </button>
        </div>

        <div className="mt-[22.95px] space-y-[16px]">
          <div>
            <label className="block text-[14px] font-normal text-[#000000] dark:text-zinc-300 mb-1.5">
              AI-Generated Draft Solution (Editable before approval)
            </label>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={8}
              className="w-full rounded-[20px] border border-[#FFFFFF] dark:border-zinc-800 bg-[#FFFFFF] dark:bg-zinc-950 p-[20px] text-[12.5px] font-mono leading-relaxed text-[#000000] dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#FF2F00]/40"
            />
          </div>

          <div className="rounded-[20px] bg-[#EDEDED] dark:bg-zinc-950 p-[16px] flex flex-col sm:flex-row sm:items-center justify-between gap-[11.65px]">
            <div className="flex-1">
              <label className="block text-[12.5px] font-normal text-[#666666] dark:text-zinc-400 mb-1">
                Reject & Reassign to Specialist
              </label>
              <select
                value={reassignHumanId}
                onChange={(e) => setReassignHumanId(e.target.value)}
                className="w-full rounded-full border border-[#FFFFFF] dark:border-zinc-800 bg-[#FFFFFF] dark:bg-zinc-900 px-3.5 py-1.5 text-[14px] text-[#000000] dark:text-zinc-100"
              >
                {roster.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} — {m.role} ({m.activeTasks}/{m.maxCapacity})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => {
                onRejectReassign(item.id, reassignHumanId || null);
                onClose();
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FFFFFF] dark:bg-zinc-800 hover:bg-[#000000] hover:text-[#FFFFFF] px-[22.95px] h-[31px] text-[14px] font-normal text-[#000000] dark:text-zinc-200 transition-colors duration-200 cursor-pointer sm:mt-4"
            >
              <ArrowsClockwise size={14} weight="bold" />
              Reject & Reassign
            </button>
          </div>
        </div>

        <div className="mt-[22.95px] flex items-center justify-end gap-[7.65px] pt-[11.65px] border-t border-[#EDEDED] dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[#EDEDED] dark:bg-zinc-800 px-[22.95px] h-[31px] text-[14px] font-normal text-[#000000] dark:text-zinc-200 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onApprove(item.id, draft);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FF2F00] hover:opacity-90 px-[22.95px] h-[33px] text-[14px] font-normal text-[#000000] cursor-pointer"
          >
            <Check size={15} weight="bold" />
            Approve & Finalize
          </button>
        </div>
      </div>
    </div>
  );
}
