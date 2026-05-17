import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuditLogPath, readAnswerAuditLogs } from "@/lib/audit-log";

const querySchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(50),
  status: z.enum(["answered", "insufficient_sources", "blocked_high_risk", "error"]).optional(),
  mode: z.enum(["believer", "non_believer", "church_staff"]).optional(),
  logSet: z.enum(["default", "evaluation"]).default("default")
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = querySchema.safeParse({
    limit: url.searchParams.get("limit") ?? undefined,
    status: url.searchParams.get("status") ?? undefined,
    mode: url.searchParams.get("mode") ?? undefined,
    logSet: url.searchParams.get("logSet") ?? undefined
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "query parameters are invalid" }, { status: 400 });
  }

  const logs = await readAnswerAuditLogs({
    limit: parsed.data.limit,
    status: parsed.data.status,
    mode: parsed.data.mode,
    filePath: getAuditLogPath(parsed.data.logSet)
  });

  return NextResponse.json({
    logs,
    count: logs.length
  });
}
