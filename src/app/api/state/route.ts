import { NextRequest, NextResponse } from "next/server";
import { ensureDatabaseSeeded, resetDatabaseToDemo } from "@/lib/dbSeed";
import { emitStateUpdate } from "@/lib/eventBus";
import { prisma } from "@/lib/prisma";
import {
  serializeAllocation,
  serializeAuditLog,
  serializeMember,
  serializePolicy,
} from "@/lib/serializers";

export async function GET() {
  try {
    await ensureDatabaseSeeded();
    const [members, allocations, policies, auditLogs] = await Promise.all([
      prisma.teamMember.findMany({ orderBy: { createdAt: "asc" } }),
      prisma.allocation.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.guardrailPolicy.findMany({ orderBy: { createdAt: "asc" } }),
      prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    ]);

    return NextResponse.json({
      roster: members.map(serializeMember),
      allocations: allocations.map(serializeAllocation),
      policies: policies.map(serializePolicy),
      auditLogs: auditLogs.map(serializeAuditLog),
    });
  } catch (err) {
    console.error("GET /api/state error:", err);
    return NextResponse.json(
      { error: "Failed to load application state" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (body?.action === "reset") {
      await resetDatabaseToDemo();
      const [members, allocations, policies, auditLogs] = await Promise.all([
        prisma.teamMember.findMany({ orderBy: { createdAt: "asc" } }),
        prisma.allocation.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.guardrailPolicy.findMany({ orderBy: { createdAt: "asc" } }),
        prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
      ]);

      emitStateUpdate("reset");

      return NextResponse.json({
        roster: members.map(serializeMember),
        allocations: allocations.map(serializeAllocation),
        policies: policies.map(serializePolicy),
        auditLogs: auditLogs.map(serializeAuditLog),
      });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    console.error("POST /api/state error:", err);
    return NextResponse.json(
      { error: "Failed to update state" },
      { status: 500 }
    );
  }
}
