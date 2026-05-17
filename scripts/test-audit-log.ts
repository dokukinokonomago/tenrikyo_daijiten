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
}

void main();
