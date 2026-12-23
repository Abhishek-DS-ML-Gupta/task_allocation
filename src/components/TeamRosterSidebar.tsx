"use client";

import React, { useState } from "react";
import { GradientAvatar } from "@outpacelabs/avatars";
import { Plus, UserPlus, UsersThree, X } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "framer-motion";
import { family, getMemberHue } from "@/lib/orb";
import { TeamMember } from "@/types/allocation";

interface TeamRosterSidebarProps {
  roster: TeamMember[];
  onAddMember: (
    member: Omit<TeamMember, "id" | "activeTasks" | "avatarColor">
  ) => void;
}

export function TeamRosterSidebar({
  roster,
  onAddMember,
}: TeamRosterSidebarProps) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [maxCapacity, setMaxCapacity] = useState(5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim() || !skillsInput.trim()) return;

    const skills = skillsInput
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    if (skills.length === 0) return;

    onAddMember({
      name: name.trim(),
      role: role.trim(),
      skills,
      maxCapacity: Math.max(1, Math.min(15, Number(maxCapacity) || 5)),
    });

    setName("");
    setRole("");
    setSkillsInput("");
    setMaxCapacity(5);
    setShowForm(false);
  };

  return (
    <aside className="rounded-[20px] border border-[#FFFFFF] dark:border-zinc-800 bg-[#EDEDED] dark:bg-zinc-900 p-[25.72px] flex flex-col gap-[22.95px] h-fit lg:sticky lg:top-24">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-[11.65px]">
          <div className="h-8 w-8 rounded-full bg-[#FFFFFF] dark:bg-zinc-800 flex items-center justify-center shrink-0">
            <UsersThree size={18} weight="fill" className="text-[#000000] dark:text-zinc-100" />
          </div>
          <div>
            <h2 className="text-[22px] font-normal leading-[1.3] text-[#000000] dark:text-zinc-100">
              Team Roster
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex items-center gap-1 rounded-full bg-[#FFFFFF] dark:bg-zinc-950 hover:bg-[#FAFAFA] dark:hover:bg-zinc-800 px-[14px] h-[31px] text-[14px] font-normal text-[#000000] dark:text-zinc-200 transition-colors duration-200 cursor-pointer shrink-0"
        >
          {showForm ? (
            <>
              <X size={14} weight="bold" />
              Close
            </>
          ) : (
            <>
              <UserPlus size={14} weight="bold" />
              Add Staff
            </>
          )}
        </button>
      </div>

      {/* Live Specialist Orbs Row (Huddle-style popLayout spring row) */}
      <div className="rounded-[20px] bg-[#FFFFFF] dark:bg-zinc-950 p-[14px] border border-[#FFFFFF] dark:border-zinc-800">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[12.5px] font-normal text-[#666666] dark:text-zinc-400">
            Active Bandwidth Room
          </span>
          <span className="text-[11px] font-mono text-[#666666] dark:text-zinc-400">
            {roster.filter((m) => m.activeTasks > 0).length}/{roster.length} active
          </span>
        </div>
        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          <AnimatePresence initial={false} mode="popLayout">
            {roster.map((m) => {
              const firstName = m.name.split(" ")[0];
              const isActive = m.activeTasks > 0;
              return (
                <motion.div
                  key={m.id}
                  layout
                  layoutDependency={roster.length}
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.4, transition: { duration: 0.16 } }}
                  transition={{ type: "spring", stiffness: 500, damping: 22 }}
                  className="flex flex-col items-center gap-1 shrink-0"
                >
                  <span className="relative h-[44px] w-[44px] rounded-full overflow-hidden ring-2 ring-[#EDEDED] dark:ring-zinc-800">
                    <GradientAvatar
                      seed={m.name}
                      size={44}
                      radius={0}
                      colors={family(getMemberHue(m.id))}
                    />
                    {isActive && (
                      <span className="orb-wave" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                        <i />
                      </span>
                    )}
                  </span>
                  <span className="text-[11px] font-normal text-[#000000] dark:text-zinc-200">
                    {firstName}
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-[20px] bg-[#FFFFFF] dark:bg-zinc-950 p-[16px] space-y-[11.65px]"
        >
          <p className="text-[14px] font-semibold text-[#000000] dark:text-zinc-100">
            Add Team Member
          </p>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name (e.g. Kabir Joshi)"
            className="w-full rounded-[20px] border border-[#EDEDED] dark:border-zinc-800 bg-[#FAFAFA] dark:bg-zinc-900 px-3.5 py-2 text-[14px] text-[#000000] dark:text-zinc-100"
          />
          <input
            type="text"
            required
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Role (e.g. Security Architect)"
            className="w-full rounded-[20px] border border-[#EDEDED] dark:border-zinc-800 bg-[#FAFAFA] dark:bg-zinc-900 px-3.5 py-2 text-[14px] text-[#000000] dark:text-zinc-100"
          />
          <input
            type="text"
            required
            value={skillsInput}
            onChange={(e) => setSkillsInput(e.target.value)}
            placeholder="Skills (e.g. security, soc2, kubernetes)"
            className="w-full rounded-[20px] border border-[#EDEDED] dark:border-zinc-800 bg-[#FAFAFA] dark:bg-zinc-900 px-3.5 py-2 text-[14px] text-[#000000] dark:text-zinc-100"
          />
          <div className="flex items-center justify-between gap-2">
            <label className="text-[12.5px] text-[#666666] dark:text-zinc-400">
              Max Capacity:
            </label>
            <input
              type="number"
              min={1}
              max={15}
              value={maxCapacity}
              onChange={(e) => setMaxCapacity(Number(e.target.value))}
              className="w-16 rounded-full border border-[#EDEDED] dark:border-zinc-800 bg-[#FAFAFA] dark:bg-zinc-900 px-3 py-1 text-[14px] text-[#000000] dark:text-zinc-100 text-center"
            />
          </div>
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FF2F00] hover:opacity-90 h-[33px] text-[14px] font-normal text-[#000000] cursor-pointer"
          >
            <Plus size={14} weight="bold" />
            Add to Roster
          </button>
        </form>
      )}

      <div className="space-y-[11.65px]">
        <AnimatePresence initial={false} mode="popLayout">
          {roster.map((member) => {
            const pct = Math.min(
              100,
              Math.round((member.activeTasks / member.maxCapacity) * 100)
            );
            const barColor =
              pct >= 80
                ? "bg-[#FF2F00]"
                : pct >= 50
                ? "bg-[#FFB700]"
                : "bg-[#000000] dark:bg-zinc-100";

            return (
              <motion.div
                key={member.id}
                layout
                layoutDependency={roster.length}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ type: "spring", stiffness: 460, damping: 26 }}
                className="rounded-[20px] border border-[#FFFFFF] dark:border-zinc-800 bg-[#FFFFFF] dark:bg-zinc-950 p-[16px] space-y-[11.65px]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-[11.65px]">
                    <div className="relative h-9 w-9 rounded-full overflow-hidden shrink-0">
                      <GradientAvatar
                        seed={member.name}
                        size={36}
                        radius={0}
                        colors={family(getMemberHue(member.id))}
                      />
                    </div>
                    <div>
                      <p className="text-[14px] font-semibold text-[#000000] dark:text-zinc-100">
                        {member.name}
                      </p>
                      <p className="text-[12.5px] font-normal text-[#666666] dark:text-zinc-400">
                        {member.role}
                      </p>
                    </div>
                  </div>
                  <span className="text-[12.5px] font-mono font-normal text-[#000000] dark:text-zinc-300 tabular-nums shrink-0">
                    {member.activeTasks}/{member.maxCapacity}
                  </span>
                </div>

                {/* Capacity Progress Bar */}
                <div className="h-1.5 w-full rounded-full bg-[#EDEDED] dark:bg-zinc-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {/* Skills */}
                <div className="flex flex-wrap gap-[4px]">
                  {member.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-[#EDEDED] dark:bg-zinc-900 px-2.5 py-0.5 text-[11px] font-normal text-[#666666] dark:text-zinc-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </aside>
  );
}
