import { NextRequest, NextResponse } from "next/server";
import { allocateAndPersist } from "@/lib/allocateService";
import { Priority } from "@/types/allocation";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const sourceSystem =
      typeof body?.sourceSystem === "string" ? body.sourceSystem : "Webhook";
    const text =
      typeof body?.text === "string"
        ? body.text.trim()
        : typeof body?.description === "string"
        ? body.description.trim()
        : "";
    const priority: Priority = body?.priority || "High";

    if (!text) {
      return NextResponse.json(
        { error: "Webhook payload must include 'text' or 'description'." },
        { status: 400 }
      );
    }

    const headerProvider =
      req.headers.get("x-provider")?.toLowerCase() || "auto";
    const headerApiKey = req.headers.get("x-api-key")?.trim() || "";

    const result = await allocateAndPersist({
      description: text,
      priority,
      headerProvider,
      headerApiKey,
      source: "WEBHOOK",
      actor: `${sourceSystem} Webhook`,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("POST /api/webhooks/ingest error:", err);
    return NextResponse.json(
      { error: "Failed to ingest webhook task." },
      { status: 500 }
    );
  }
}
