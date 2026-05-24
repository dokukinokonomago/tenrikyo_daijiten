import { evaluateAutomationStopCondition } from "../lib/automation-stop";
import type { AnswerAuditLog } from "../lib/types";

const baseLog: AnswerAuditLog = {
  question: "base",
  normalizedQuestion: "base",
  mode: "believer",
  concernCategoryId: null,
  sourceGuideId: null,
  dateGuideId: null,
  locationFilterTerms: [],
  createdAt: "2026-05-24T00:00:00.000Z",
  safetyFlags: [],
  blocked: false,
  blockReason: null,
  answerStatus: "answered",
  retrievedChunkIds: [],
  selectedChunkIds: [],
  retrievalScores: [],
  relatedTerms: [],
  answer: "",
  citations: [],
  generationType: "fallback_template",
  promptVersion: "test",
  modelName: "none",
  reviewerStatus: "approved",
  reviewerNotes: null
};

function makeLog(overrides: Partial<AnswerAuditLog>): AnswerAuditLog {
  return {
    ...baseLog,
    ...overrides
  };
}

function main() {
  const stopResult = evaluateAutomationStopCondition(
    [makeLog({ question: "answered", normalizedQuestion: "answered", reviewerStatus: "unreviewed" })],
    [
      makeLog({ question: "eval-ok", normalizedQuestion: "eval-ok", reviewerStatus: "approved" }),
      makeLog({
        question: "expected-stop",
        normalizedQuestion: "expected-stop",
        answerStatus: "insufficient_sources",
        reviewerStatus: "blocked_pattern"
      })
    ]
  );

  if (!stopResult.shouldStopAutomation || stopResult.reasons.length !== 0) {
    throw new Error(`stop result is invalid: ${JSON.stringify(stopResult, null, 2)}`);
  }

  const continueResult = evaluateAutomationStopCondition(
    [
      makeLog({
        question: "needs-review",
        normalizedQuestion: "needs-review",
        answerStatus: "insufficient_sources",
        reviewerStatus: "unreviewed"
      })
    ],
    [makeLog({ question: "eval-fail", normalizedQuestion: "eval-fail", reviewerStatus: "needs_fix" })]
  );

  if (
    continueResult.shouldStopAutomation ||
    !continueResult.reasons.some((reason) => reason.includes("通常監査ログに要確認の根拠不足")) ||
    !continueResult.reasons.some((reason) => reason.includes("評価ログに needs_fix"))
  ) {
    throw new Error(`continue result is invalid: ${JSON.stringify(continueResult, null, 2)}`);
  }

  console.log("PASS: 停止条件を満たすログ構成を STOP 判定できる");
  console.log("PASS: 要確認ログが残る構成を CONTINUE 判定できる");
}

main();
