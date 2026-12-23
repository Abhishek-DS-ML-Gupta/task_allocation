import { NextRequest, NextResponse } from "next/server";
import { emitStateUpdate } from "@/lib/eventBus";
import { prisma } from "@/lib/prisma";
import { serializeAuditLog, serializePolicy } from "@/lib/serializers";

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const id = typeof body?.id === "string" ? body.id : "";
    if (!id) {
      return NextResponse.json(
        { error: "Policy ID is required" },
        { status: 400 }
      );
    }

    const data: {
      enabled?: boolean;
      thresholdInr?: number | null;
      pattern?: string;
    } = {};

    if (typeof body.enabled === "boolean") data.enabled = body.enabled;
    if (body.thresholdInr !== undefined) {
      data.thresholdInr =
        body.thresholdInr === null ? null : Number(body.thresholdInr);
    }
    if (typeof body.pattern === "string" && body.pattern.trim()) {
      data.pattern = body.pattern.trim();
    }

    const [updated, log] = await prisma.$transaction([
      prisma.guardrailPolicy.update({
        where: { id },
        data,
      }),
      prisma.auditLog.create({
        data: {
          actor: "Admin",
          action: "POLICY_UPDATED",
          details: `Updated guardrail policy "${id}" (${JSON.stringify(data)}).`,
        },
      }),
    ]);

    emitStateUpdate("policy_updated");

    return NextResponse.json({
      policy: serializePolicy(updated),
      auditLog: serializeAuditLog(log),
    });
  } catch (err) {
    console.error("PATCH /api/policies error:", err);
    return NextResponse.json(
      { error: "Failed to update policy" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const pattern =
      typeof body?.pattern === "string" ? body.pattern.trim() : "";
    const category =
      typeof body?.category === "string" ? body.category : "CUSTOM";

    if (!name || !pattern) {
      return NextResponse.json(
        { error: "Policy name and keywords are required" },
        { status: 400 }
      );
    }

    const id = `policy-${Date.now().toString(36)}`;
    const [created, log] = await prisma.$transaction([
      prisma.guardrailPolicy.create({
        data: {
          id,
          name,
          category,
          pattern,
          thresholdInr:
            category === "FINANCIAL" && body?.thresholdInr
              ? Number(body.thresholdInr)
              : null,
          enabled: true,
          action: "BLOCK_AI",
        },
      }),
      prisma.auditLog.create({
        data: {
          actor: "Admin",
          action: "POLICY_UPDATED",
          details: `Created custom guardrail policy "${name}" [${pattern}].`,
        },
      }),
    ]);

    return NextResponse.json({
      policy: serializePolicy(created),
      auditLog: serializeAuditLog(log),
    });
  } catch (err) {
    console.error("POST /api/policies error:", err);
    return NextResponse.json(
      { error: "Failed to create policy" },
      { status: 500 }
    );
  }
}
