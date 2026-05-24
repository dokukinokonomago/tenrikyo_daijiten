import { readAnswerAuditLogs, getAnswerAuditLogPath, getEvaluationAuditLogPath } from "../lib/audit-log";
import { evaluateAutomationStopCondition } from "../lib/automation-stop";

async function main() {
  const [defaultLogs, evaluationLogs] = await Promise.all([
    readAnswerAuditLogs({ filePath: getAnswerAuditLogPath() }),
    readAnswerAuditLogs({ filePath: getEvaluationAuditLogPath() })
  ]);

  const result = evaluateAutomationStopCondition(defaultLogs, evaluationLogs);
  const statusLabel = result.shouldStopAutomation ? "STOP" : "CONTINUE";

  console.log(`停止判定: ${statusLabel}`);
  console.log(
    `通常ログ=${result.summary.defaultLogCount}件, 要確認根拠不足=${result.summary.defaultActionableInsufficientCount}件, error=${result.summary.defaultErrorCount}件`
  );
  console.log(
    `評価ログ=${result.summary.evaluationLogCount}件, needs_fix=${result.summary.evaluationNeedsFixCount}件, 要確認根拠不足=${result.summary.evaluationActionableInsufficientCount}件, blocked_pattern=${result.summary.evaluationBlockedPatternCount}件`
  );

  if (result.reasons.length > 0) {
    console.log("継続理由:");
    for (const reason of result.reasons) {
      console.log(`- ${reason}`);
    }
  }

  process.exitCode = result.shouldStopAutomation ? 0 : 1;
}

void main();
