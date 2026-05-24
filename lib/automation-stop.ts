import { buildAuditLogInsights } from "./audit-log-insights";
import type { AnswerAuditLog } from "./types";

export type StopConditionSummary = {
  defaultLogCount: number;
  defaultInsufficientCount: number;
  defaultActionableInsufficientCount: number;
  defaultErrorCount: number;
  evaluationLogCount: number;
  evaluationNeedsFixCount: number;
  evaluationInsufficientCount: number;
  evaluationActionableInsufficientCount: number;
  evaluationBlockedPatternCount: number;
  evaluationErrorCount: number;
};

export type StopConditionResult = {
  shouldStopAutomation: boolean;
  reasons: string[];
  summary: StopConditionSummary;
};

export function evaluateAutomationStopCondition(
  defaultLogs: AnswerAuditLog[],
  evaluationLogs: AnswerAuditLog[]
): StopConditionResult {
  const defaultInsights = buildAuditLogInsights(defaultLogs);
  const evaluationInsights = buildAuditLogInsights(evaluationLogs);

  const summary: StopConditionSummary = {
    defaultLogCount: defaultLogs.length,
    defaultInsufficientCount: countByStatus(defaultLogs, "insufficient_sources"),
    defaultActionableInsufficientCount: countActionableInsufficient(defaultLogs),
    defaultErrorCount: countByStatus(defaultLogs, "error"),
    evaluationLogCount: evaluationLogs.length,
    evaluationNeedsFixCount: countByReviewerStatus(evaluationLogs, "needs_fix"),
    evaluationInsufficientCount: countByStatus(evaluationLogs, "insufficient_sources"),
    evaluationActionableInsufficientCount: countActionableInsufficient(evaluationLogs),
    evaluationBlockedPatternCount: countByReviewerStatus(evaluationLogs, "blocked_pattern"),
    evaluationErrorCount: countByStatus(evaluationLogs, "error")
  };

  const reasons: string[] = [];

  if (summary.defaultActionableInsufficientCount > 0) {
    reasons.push(`通常監査ログに要確認の根拠不足が${summary.defaultActionableInsufficientCount}件あります`);
  }

  if (summary.defaultErrorCount > 0) {
    reasons.push(`通常監査ログに error が${summary.defaultErrorCount}件あります`);
  }

  if (summary.evaluationLogCount === 0) {
    reasons.push("評価ログが未生成です");
  }

  if (summary.evaluationNeedsFixCount > 0) {
    reasons.push(`評価ログに needs_fix が${summary.evaluationNeedsFixCount}件あります`);
  }

  if (summary.evaluationActionableInsufficientCount > 0) {
    reasons.push(`評価ログに要確認の根拠不足が${summary.evaluationActionableInsufficientCount}件あります`);
  }

  if (summary.evaluationErrorCount > 0) {
    reasons.push(`評価ログに error が${summary.evaluationErrorCount}件あります`);
  }

  if (defaultInsights.topInsufficientQuestionsNeedingReview.length > 0) {
    reasons.push(
      `通常監査ログの未解消質問: ${defaultInsights.topInsufficientQuestionsNeedingReview
        .map((item) => item.normalizedQuestion)
        .join(" / ")}`
    );
  }

  if (evaluationInsights.topInsufficientQuestionsNeedingReview.length > 0) {
    reasons.push(
      `評価ログの未解消質問: ${evaluationInsights.topInsufficientQuestionsNeedingReview
        .map((item) => item.normalizedQuestion)
        .join(" / ")}`
    );
  }

  return {
    shouldStopAutomation: reasons.length === 0,
    reasons,
    summary
  };
}

function countByStatus(logs: AnswerAuditLog[], status: AnswerAuditLog["answerStatus"]) {
  return logs.filter((log) => log.answerStatus === status).length;
}

function countActionableInsufficient(logs: AnswerAuditLog[]) {
  return logs.filter(
    (log) => log.answerStatus === "insufficient_sources" && log.reviewerStatus !== "blocked_pattern"
  ).length;
}

function countByReviewerStatus(logs: AnswerAuditLog[], status: AnswerAuditLog["reviewerStatus"]) {
  return logs.filter((log) => log.reviewerStatus === status).length;
}
