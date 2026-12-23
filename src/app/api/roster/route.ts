import { NextRequest, NextResponse } from "next/server";
import { emitStateUpdate } from "@/lib/eventBus";
import { prisma } from "@/lib/prisma";
import { serializeAuditLog, serializeMember } from "@/lib/serializers";

const AVATAR_GRADIENTS = [
  "from-pink-500 to-rose-600",
  "from-indigo-500 to-blue-600",
  "from-teal-500 to-emerald-600",
  "from-fuchsia-500 to-purple-600",
];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const role = typeof body?.role === "string" ? body.role.trim() : "";
    const skills: string[] = Array.isArray(body?.skills) ? body.skills : [];
    const maxCapacity = Math.max(
      1,
      Math.min(15, Number(body?.maxCapacity) || 5)
    );

    if (!name || !role || skills.length === 0) {
      return NextResponse.json(
        { error: "Name, role, and at least one skill are required." },
        { status: 400 }
      );
    }

    const count = await prisma.teamMember.count();
    const id = `${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36).slice(-3)}`;

    const [created, log] = await prisma.$transaction([
      prisma.teamMember.create({
        data: {
          id,
          name,
          role,
          skills: JSON.stringify(skills),
          activeTasks: 0,
          maxCapacity,
          avatarColor: AVATAR_GRADIENTS[count % AVATAR_GRADIENTS.length],
        },
      }),
      prisma.auditLog.create({
        data: {
          actor: "Admin",
          action: "STAFF_ADDED",
          details: `Added ${name} (${role}) with skills [${skills.join(", ")}] and capacity ${maxCapacity}.`,
        },
      }),
    ]);

    emitStateUpdate("roster_added");

    return NextResponse.json({
      member: serializeMember(created),
      auditLog: serializeAuditLog(log),
    });
  } catch (err) {
    console.error("POST /api/roster error:", err);
    return NextResponse.json(
      { error: "Failed to add team member" },
      { status: 500 }
    );
  }
}
