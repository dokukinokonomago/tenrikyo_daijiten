import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { AnswerAuditLog, AnswerStatus, AuditLogSet, AudienceMode } from "./types";

const auditLogDirectory = path.join(process.cwd(), "data", "runtime");
const auditLogPath = path.join(auditLogDirectory, "answer-audit-logs.jsonl");
const evaluationAuditLogPath = path.join(auditLogDirectory, "evaluation-audit-logs.jsonl");

type ReadAnswerAuditLogsOptions = {
  limit?: number;
  status?: AnswerStatus | "error";
  mode?: AudienceMode;
  filePath?: string;
};

export async function persistAnswerAuditLog(log: AnswerAuditLog, filePath = auditLogPath) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await appendFile(filePath, `${JSON.stringify(log)}\n`, "utf8");
}

export async function readAnswerAuditLogs({
  limit,
  status,
  mode,
  filePath = auditLogPath
}: ReadAnswerAuditLogsOptions = {}) {
  let raw = "";

  try {
    raw = await readFile(filePath, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }
    throw error;
  }

  const logs = raw
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      try {
        return JSON.parse(line) as AnswerAuditLog;
      } catch {
        return null;
      }
    })
    .filter((log): log is AnswerAuditLog => log !== null)
    .reverse()
    .filter((log) => (status ? log.answerStatus === status : true))
    .filter((log) => (mode ? log.mode === mode : true));

  if (!limit || limit < 1) {
    return logs;
  }

  return logs.slice(0, limit);
}

export function getAnswerAuditLogPath() {
  return auditLogPath;
}

export function getEvaluationAuditLogPath() {
  return evaluationAuditLogPath;
}

export function getAuditLogPath(logSet: AuditLogSet = "default") {
  return logSet === "evaluation" ? evaluationAuditLogPath : auditLogPath;
}
