import type { AnswerAuditLog, AnswerStatus, AudienceMode, GenerationType, SafetyFlag } from "./types";

type AuditLogStatusSummary = {
  status: AnswerStatus | "error";
  count: number;
};

type AuditLogModeSummary = {
  mode: AudienceMode;
  total: number;
  statuses: AuditLogStatusSummary[];
};

type AuditLogGenerationSummary = {
  generationType: GenerationType;
  count: number;
};

type AuditLogQuestionSummary = {
  normalizedQuestion: string;
  count: number;
};

type AuditLogFlagSummary = {
  flag: SafetyFlag;
  count: number;
};

export type AuditLogInsights = {
  totalLogs: number;
  modeSummaries: AuditLogModeSummary[];
  generationSummaries: AuditLogGenerationSummary[];
  topInsufficientQuestions: AuditLogQuestionSummary[];
  topInsufficientQuestionsNeedingReview: AuditLogQuestionSummary[];
  topBlockedQuestions: AuditLogQuestionSummary[];
  flagSummaries: AuditLogFlagSummary[];
};

const statuses: Array<AnswerStatus | "error"> = ["answered", "insufficient_sources", "blocked_high_risk", "error"];
const modes: AudienceMode[] = ["believer", "non_believer", "church_staff"];
const generationTypes: GenerationType[] = ["fallback_template", "openai_rag"];
const safetyFlags: SafetyFlag[] = ["self_harm", "medical", "legal", "violence", "money"];

export function buildAuditLogInsights(logs: AnswerAuditLog[]): AuditLogInsights {
  return {
    totalLogs: logs.length,
    modeSummaries: modes.map((mode) => {
      const modeLogs = logs.filter((log) => log.mode === mode);
      return {
        mode,
        total: modeLogs.length,
        statuses: statuses.map((status) => ({
          status,
          count: modeLogs.filter((log) => log.answerStatus === status).length
        }))
      };
    }),
    generationSummaries: generationTypes.map((generationType) => ({
      generationType,
      count: logs.filter((log) => log.generationType === generationType).length
    })),
    topInsufficientQuestions: summarizeQuestions(logs, "insufficient_sources"),
    topInsufficientQuestionsNeedingReview: summarizeQuestions(
      logs.filter((log) => log.reviewerStatus !== "blocked_pattern"),
      "insufficient_sources"
    ),
    topBlockedQuestions: summarizeQuestions(logs, "blocked_high_risk"),
    flagSummaries: safetyFlags
      .map((flag) => ({
        flag,
        count: logs.filter((log) => log.safetyFlags.includes(flag)).length
      }))
      .filter((entry) => entry.count > 0)
  };
}

function summarizeQuestions(logs: AnswerAuditLog[], status: AnswerStatus | "error") {
  const counts = new Map<string, number>();

  logs
    .filter((log) => log.answerStatus === status)
    .forEach((log) => {
      const key = log.normalizedQuestion;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });

  return [...counts.entries()]
    .map(([normalizedQuestion, count]) => ({ normalizedQuestion, count }))
    .sort((left, right) => {
      if (right.count !== left.count) {
        return right.count - left.count;
      }
      return left.normalizedQuestion.localeCompare(right.normalizedQuestion, "ja");
    })
    .slice(0, 5);
}
