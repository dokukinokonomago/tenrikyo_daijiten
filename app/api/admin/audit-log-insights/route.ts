import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuditLogPath, readAnswerAuditLogs } from "@/lib/audit-log";
import { buildAuditLogInsights } from "@/lib/audit-log-insights";

const querySchema = z.object({
  logSet: z.enum(["default", "evaluation"]).default("default")
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = querySchema.safeParse({
    logSet: url.searchParams.get("logSet") ?? undefined
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "query parameters are invalid" }, { status: 400 });
  }

  const logs = await readAnswerAuditLogs({ filePath: getAuditLogPath(parsed.data.logSet) });
  return NextResponse.json(buildAuditLogInsights(logs));
}
