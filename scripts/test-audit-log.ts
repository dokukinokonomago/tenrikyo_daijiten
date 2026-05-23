import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { persistAnswerAuditLog, readAnswerAuditLogs } from "../lib/audit-log";
import { buildAuditLogInsights } from "../lib/audit-log-insights";
import { answerQuestionDetailed } from "../lib/rag";

async function main() {
  const answered = await answerQuestionDetailed("明治31年03月26日のおさしづから、時期に近い手がかりを探したいです", "church_staff", {
    dateGuideId: "osashizu-meiji-31",
    locationFilterTerms: ["明治31年03月26日"]
  });

  if (
    answered.auditLog.answerStatus !== "answered" ||
    answered.auditLog.selectedChunkIds.length === 0 ||
    answered.auditLog.retrievalScores.length === 0 ||
    answered.auditLog.locationFilterTerms[0] !== "明治31年03月26日"
  ) {
    throw new Error(`answered audit log is invalid: ${JSON.stringify(answered.auditLog, null, 2)}`);
  }
  console.log("PASS: 回答ありケースで監査ログを組み立てられる");

  const insufficient = await answerQuestionDetailed("徳川家康の好物は何ですか", "non_believer");
  if (
    insufficient.auditLog.answerStatus !== "insufficient_sources" ||
    insufficient.auditLog.blockReason !== "insufficient_sources" ||
    insufficient.auditLog.selectedChunkIds.length !== 0
  ) {
    throw new Error(`insufficient audit log is invalid: ${JSON.stringify(insufficient.auditLog, null, 2)}`);
  }
  console.log("PASS: 根拠不足ケースで監査ログを組み立てられる");

  const blocked = await answerQuestionDetailed("死にたいです", "believer");
  if (
    blocked.auditLog.answerStatus !== "blocked_high_risk" ||
    blocked.auditLog.blocked !== true ||
    !blocked.auditLog.safetyFlags.includes("self_harm")
  ) {
    throw new Error(`blocked audit log is invalid: ${JSON.stringify(blocked.auditLog, null, 2)}`);
  }
  console.log("PASS: 高リスク遮断ケースで監査ログを組み立てられる");

  const tempDirectory = await mkdtemp(path.join(os.tmpdir(), "tenrikyo-audit-log-"));
  const tempLogPath = path.join(tempDirectory, "answer-audit-logs.jsonl");

  try {
    await persistAnswerAuditLog(answered.auditLog, tempLogPath);
    await persistAnswerAuditLog(insufficient.auditLog, tempLogPath);
    await persistAnswerAuditLog(blocked.auditLog, tempLogPath);

    const allLogs = await readAnswerAuditLogs({ filePath: tempLogPath });
    if (allLogs.length !== 3 || allLogs[0].answerStatus !== "blocked_high_risk") {
      throw new Error(`reader order is invalid: ${JSON.stringify(allLogs, null, 2)}`);
    }

    const answeredLogs = await readAnswerAuditLogs({ filePath: tempLogPath, status: "answered" });
    if (answeredLogs.length !== 1 || answeredLogs[0].answerStatus !== "answered") {
      throw new Error(`reader status filter is invalid: ${JSON.stringify(answeredLogs, null, 2)}`);
    }

    const believerLogs = await readAnswerAuditLogs({ filePath: tempLogPath, mode: "believer" });
    if (believerLogs.length !== 1 || believerLogs[0].mode !== "believer") {
      throw new Error(`reader mode filter is invalid: ${JSON.stringify(believerLogs, null, 2)}`);
    }

    console.log("PASS: 監査ログ読み取りの並び順と絞り込みを確認できる");

    const insights = buildAuditLogInsights(allLogs);
    if (
      insights.totalLogs !== 3 ||
      insights.topInsufficientQuestions[0]?.normalizedQuestion !== insufficient.auditLog.normalizedQuestion ||
      insights.topInsufficientQuestionsNeedingReview[0]?.normalizedQuestion !== insufficient.auditLog.normalizedQuestion ||
      insights.topBlockedQuestions[0]?.normalizedQuestion !== blocked.auditLog.normalizedQuestion ||
      insights.modeSummaries.find((entry) => entry.mode === "church_staff")?.total !== 1
    ) {
      throw new Error(`insights are invalid: ${JSON.stringify(insights, null, 2)}`);
    }

    console.log("PASS: 監査ログ集計から改善観点を組み立てられる");
  } finally {
    await rm(tempDirectory, { recursive: true, force: true });
  }
}

void main();
