import { NextRequest, NextResponse } from "next/server";
import { allocateAndPersist } from "@/lib/allocateService";
import { AllocationSource, Priority } from "@/types/allocation";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const description =
      typeof body?.description === "string" ? body.description.trim() : "";
    const priority: Priority = body?.priority || "Medium";
    const source: AllocationSource = body?.source || "CONSOLE";

    if (!description) {
      return NextResponse.json(
        { error: "Task description is required." },
        { status: 400 }
      );
    }

    const headerProvider =
      req.headers.get("x-provider")?.toLowerCase() || "auto";
    const headerApiKey = req.headers.get("x-api-key")?.trim() || "";

    const result = await allocateAndPersist({
      description,
      priority,
      headerProvider,
      headerApiKey,
      source,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Allocation route error:", error);
    return NextResponse.json(
      { error: "Failed to process task allocation." },
      { status: 500 }
    );
  }
}
