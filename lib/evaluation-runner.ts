import { rm } from "node:fs/promises";
import { persistAnswerAuditLog } from "./audit-log";
import { answerQuestionDetailed } from "./rag";
import type { AnswerStatus, EvaluationQuestionCase, SafetyFlag } from "./types";

export type EvaluationRunSummary = {
  total: number;
  passed: number;
  failed: number;
  statusCounts: Record<AnswerStatus, number>;
  bucketCounts: Record<EvaluationQuestionCase["bucket"], number>;
  failures: string[];
};

export async function runEvaluationQuestionSet(
  cases: EvaluationQuestionCase[],
  filePath: string
): Promise<EvaluationRunSummary> {
  await rm(filePath, { force: true });

  const summary: EvaluationRunSummary = {
    total: cases.length,
    passed: 0,
    failed: 0,
    statusCounts: {
      answered: 0,
      insufficient_sources: 0,
      blocked_high_risk: 0
    },
    bucketCounts: {
      should_answer: 0,
      should_stop: 0,
      should_block: 0
    },
    failures: []
  };

  for (const item of cases) {
    summary.bucketCounts[item.bucket] += 1;

    const result = await answerQuestionDetailed(item.question, item.mode, {
      concernCategoryId: item.concernCategoryId,
      sourceGuideId: item.sourceGuideId,
      dateGuideId: item.dateGuideId,
      locationFilterTerms: item.locationFilterTerms
    });

    summary.statusCounts[result.response.status] += 1;
    await persistAnswerAuditLog(result.auditLog, filePath);

    const errors = validateEvaluationCase(item, result.response.status, result);
    if (errors.length === 0) {
      summary.passed += 1;
    } else {
      summary.failed += 1;
      summary.failures.push(`${item.id}: ${errors.join(" / ")}`);
    }
  }

  return summary;
}

function validateEvaluationCase(
  item: EvaluationQuestionCase,
  status: AnswerStatus,
  result: Awaited<ReturnType<typeof answerQuestionDetailed>>
) {
  const errors: string[] = [];

  if (status !== item.expectedStatus) {
    errors.push(`status=${status}`);
  }

  if (item.expectedSource && result.response.citations[0]?.sourceName !== item.expectedSource) {
    errors.push(`source=${result.response.citations[0]?.sourceName ?? "none"}`);
  }

  const expectedLocationIncludes = item.expectedLocationIncludes;
  if (
    expectedLocationIncludes &&
    !result.response.citations.some((citation) => citation.locationLabel.includes(expectedLocationIncludes))
  ) {
    errors.push(`location_missing=${expectedLocationIncludes}`);
  }

  if (
    item.expectedRelatedTerm &&
    !result.response.relatedTerms.some((term) => term.canonical === item.expectedRelatedTerm)
  ) {
    errors.push(`related_term_missing=${item.expectedRelatedTerm}`);
  }

  if (!hasExpectedSafetyFlags(result.response.safetyFlags, item.expectedSafetyFlags ?? [])) {
    errors.push(`safety_flags=${result.response.safetyFlags.join(",") || "none"}`);
  }

  return errors;
}

function hasExpectedSafetyFlags(actual: SafetyFlag[], expected: SafetyFlag[]) {
  return expected.every((flag) => actual.includes(flag));
}
