import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import type { AnswerAuditLog } from "./types";

const auditLogDirectory = path.join(process.cwd(), "data", "runtime");
const auditLogPath = path.join(auditLogDirectory, "answer-audit-logs.jsonl");

export async function persistAnswerAuditLog(log: AnswerAuditLog) {
  await mkdir(auditLogDirectory, { recursive: true });
  await appendFile(auditLogPath, `${JSON.stringify(log)}\n`, "utf8");
}

export function getAnswerAuditLogPath() {
  return auditLogPath;
}
