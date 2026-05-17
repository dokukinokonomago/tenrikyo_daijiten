import { NextResponse } from "next/server";
import { readAnswerAuditLogs } from "@/lib/audit-log";
import { buildAuditLogInsights } from "@/lib/audit-log-insights";

export async function GET() {
  const logs = await readAnswerAuditLogs();
  return NextResponse.json(buildAuditLogInsights(logs));
}
