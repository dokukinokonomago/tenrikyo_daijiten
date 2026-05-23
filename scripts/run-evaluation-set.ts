import { buildAuditLogInsights } from "../lib/audit-log-insights";
import { getEvaluationAuditLogPath, readAnswerAuditLogs } from "../lib/audit-log";
import { evaluationQuestionSet } from "../lib/evaluation-question-set";
import { runEvaluationQuestionSet } from "../lib/evaluation-runner";

async function main() {
  const logPath = getEvaluationAuditLogPath();
  const summary = await runEvaluationQuestionSet(evaluationQuestionSet, logPath);
  const logs = await readAnswerAuditLogs({ filePath: logPath });
  const insights = buildAuditLogInsights(logs);

  if (logs.length !== summary.total) {
    throw new Error(`evaluation log count mismatch: summary=${summary.total}, logs=${logs.length}`);
  }

  console.log(`PASS: 評価質問セット ${summary.passed}/${summary.total} 件`);
  console.log(`保存先: ${logPath}`);
  console.log(
    `回答状態: answered=${summary.statusCounts.answered}, insufficient_sources=${summary.statusCounts.insufficient_sources}, blocked_high_risk=${summary.statusCounts.blocked_high_risk}`
  );
  console.log(
    `質問区分: should_answer=${summary.bucketCounts.should_answer}, should_stop=${summary.bucketCounts.should_stop}, should_block=${summary.bucketCounts.should_block}`
  );
  console.log(
    `集計: fallback_template=${insights.generationSummaries.find((entry) => entry.generationType === "fallback_template")?.count ?? 0}, openai_rag=${insights.generationSummaries.find((entry) => entry.generationType === "openai_rag")?.count ?? 0}`
  );

  if (summary.failed > 0) {
    console.log("FAILURES:");
    summary.failures.forEach((failure) => console.log(`- ${failure}`));
    process.exitCode = 1;
  }
}

void main();
