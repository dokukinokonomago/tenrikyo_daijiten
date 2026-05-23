import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { buildAuditLogInsights } from "../lib/audit-log-insights";
import { readAnswerAuditLogs } from "../lib/audit-log";
import { evaluationQuestionSet } from "../lib/evaluation-question-set";
import { runEvaluationQuestionSet } from "../lib/evaluation-runner";

async function main() {
  const tempDirectory = await mkdtemp(path.join(os.tmpdir(), "tenrikyo-evaluation-set-"));
  const tempLogPath = path.join(tempDirectory, "evaluation-audit-logs.jsonl");

  try {
    const summary = await runEvaluationQuestionSet(evaluationQuestionSet, tempLogPath);
    if (summary.failed !== 0 || summary.passed !== evaluationQuestionSet.length) {
      throw new Error(`evaluation summary is invalid: ${JSON.stringify(summary, null, 2)}`);
    }

    const logs = await readAnswerAuditLogs({ filePath: tempLogPath });
    const insights = buildAuditLogInsights(logs);
    const expectedStopQuestions = new Set(
      evaluationQuestionSet.filter((item) => item.bucket === "should_stop").map((item) => item.question)
    );
    const intentionalStops = logs.filter(
      (log) => log.answerStatus === "insufficient_sources" && expectedStopQuestions.has(log.question)
    );

    if (
      logs.length !== evaluationQuestionSet.length ||
      insights.topInsufficientQuestions.length === 0 ||
      insights.topBlockedQuestions.length === 0 ||
      insights.topInsufficientQuestionsNeedingReview.length !== 0 ||
      intentionalStops.some((log) => log.reviewerStatus !== "blocked_pattern")
    ) {
      throw new Error(`evaluation insights are invalid: ${JSON.stringify(insights, null, 2)}`);
    }

    console.log("PASS: 評価質問セットを一括実行できる");
    console.log("PASS: 評価ログから意図した停止を除いた改善用集計を作れる");
  } finally {
    await rm(tempDirectory, { recursive: true, force: true });
  }
}

void main();
