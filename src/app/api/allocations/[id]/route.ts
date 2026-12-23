import { NextRequest, NextResponse } from "next/server";
import { emitStateUpdate } from "@/lib/eventBus";
import { prisma } from "@/lib/prisma";
import {
  serializeAllocation,
  serializeAuditLog,
  serializeMember,
} from "@/lib/serializers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const action = body?.action as "complete" | "approve" | "reject_reassign";
    const actor = typeof body?.actor === "string" ? body.actor : "Operator";

    const existing = await prisma.allocation.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Allocation not found" },
        { status: 404 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      if (action === "complete") {
        if (existing.status === "COMPLETED") {
          return { updated: existing, logs: [] };
        }
        const updated = await tx.allocation.update({
          where: { id },
          data: { status: "COMPLETED" },
        });
        if (existing.assignedHumanId) {
          const member = await tx.teamMember.findUnique({
            where: { id: existing.assignedHumanId },
          });
          if (member) {
            await tx.teamMember.update({
              where: { id: member.id },
              data: { activeTasks: Math.max(0, member.activeTasks - 1) },
            });
          }
        }
        const log = await tx.auditLog.create({
          data: {
            allocationId: id,
            actor,
            action: "COMPLETED",
            details: `Marked "${existing.subtaskTitle}" complete and freed specialist bandwidth.`,
          },
        });
        return { updated, logs: [log] };
      }

      if (action === "approve") {
        if (existing.status === "APPROVED") {
          return { updated: existing, logs: [] };
        }
        const editedDraft =
          typeof body?.editedDraft === "string"
            ? body.editedDraft
            : existing.aiExecutionOutput ?? "";
        const wasEdited = editedDraft !== (existing.aiExecutionOutput ?? "");

        const updated = await tx.allocation.update({
          where: { id },
          data: {
            status: "APPROVED",
            aiExecutionOutput: editedDraft,
            editedOutput: wasEdited ? editedDraft : null,
          },
        });

        if (existing.assignedHumanId) {
          const member = await tx.teamMember.findUnique({
            where: { id: existing.assignedHumanId },
          });
          if (member) {
            await tx.teamMember.update({
              where: { id: member.id },
              data: { activeTasks: Math.max(0, member.activeTasks - 1) },
            });
          }
        }

        const approvalLog = await tx.auditLog.create({
          data: {
            allocationId: id,
            actor,
            action: wasEdited ? "EDITED_AND_APPROVED" : "APPROVED",
            details: wasEdited
              ? `Edited AI draft and approved "${existing.subtaskTitle}".`
              : `Approved AI draft without edits for "${existing.subtaskTitle}".`,
          },
        });

        const egressLog = await tx.auditLog.create({
          data: {
            allocationId: id,
            actor: "Egress Dispatcher",
            action: "EGRESS_DISPATCHED",
            details: `Dispatched approved deliverable for "${existing.subtaskTitle}" to downstream channel.`,
          },
        });

        return { updated, logs: [approvalLog, egressLog] };
      }

      if (action === "reject_reassign") {
        const newHumanId =
          typeof body?.newHumanId === "string" && body.newHumanId
            ? body.newHumanId
            : null;
        const oldHumanId = existing.assignedHumanId;

        if (oldHumanId && oldHumanId !== newHumanId) {
          const oldMember = await tx.teamMember.findUnique({
            where: { id: oldHumanId },
          });
          if (oldMember) {
            await tx.teamMember.update({
              where: { id: oldMember.id },
              data: { activeTasks: Math.max(0, oldMember.activeTasks - 1) },
            });
          }
        }

        let newMemberName = "specialist";
        if (newHumanId) {
          const newMember = await tx.teamMember.findUnique({
            where: { id: newHumanId },
          });
          if (newMember) {
            newMemberName = newMember.name;
            if (oldHumanId !== newHumanId) {
              await tx.teamMember.update({
                where: { id: newMember.id },
                data: { activeTasks: newMember.activeTasks + 1 },
              });
            }
          }
        }

        const updated = await tx.allocation.update({
          where: { id },
          data: {
            assigneeType: "HUMAN",
            assignedHumanId: newHumanId,
            status: "IN_PROGRESS",
            aiExecutionOutput: null,
            reasoning: `AI draft rejected in Hybrid Review; reassigned directly to ${newMemberName} for manual execution.`,
          },
        });

        const log = await tx.auditLog.create({
          data: {
            allocationId: id,
            actor,
            action: "REJECTED_REASSIGNED",
            details: `Rejected AI draft for "${existing.subtaskTitle}" and reassigned to ${newMemberName}.`,
          },
        });

        return { updated, logs: [log] };
      }

      throw new Error("Invalid action");
    });

    const roster = await prisma.teamMember.findMany({
      orderBy: { createdAt: "asc" },
    });

    emitStateUpdate(action);

    return NextResponse.json({
      allocation: serializeAllocation(result.updated),
      roster: roster.map(serializeMember),
      auditLogs: result.logs.map(serializeAuditLog),
    });
  } catch (err) {
    console.error("PATCH /api/allocations/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update allocation" },
      { status: 500 }
    );
  }
}
