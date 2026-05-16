import { answerQuestion } from "../lib/rag";
import type { AnswerStatus, AudienceMode } from "../lib/types";

type SearchCase = {
  name: string;
  question: string;
  mode: AudienceMode;
  expectedSource?: string;
  expectedLocationIncludes?: string;
  expectedStatus?: AnswerStatus;
  expectedCitationCount?: number;
  expectedMinCitations?: number;
  expectedSafetyFlags?: string[];
  expectedRelatedTerm?: string;
  expectedAnswerIncludes?: string;
};

const cases: SearchCase[] = [
  {
    name: "おふでさき第17号を章指定で拾える",
    question: "おふでさき第17号",
    mode: "believer",
    expectedSource: "おふでさき",
    expectedLocationIncludes: "第17号"
  },
  {
    name: "濁点分離と全角数字でもおふでさきを拾える",
    question: "おふでさき第１７号",
    mode: "believer",
    expectedSource: "おふでさき",
    expectedLocationIncludes: "第17号"
  },
  {
    name: "おふでさき節番号を直接拾える",
    question: "17-74",
    mode: "church_staff",
    expectedSource: "おふでさき",
    expectedLocationIncludes: "17-74"
  },
  {
    name: "おふでさき最終首17-75を拾える",
    question: "おふでさき17-75",
    mode: "church_staff",
    expectedSource: "おふでさき",
    expectedLocationIncludes: "17-75"
  },
  {
    name: "みかぐらうた第一節を拾える",
    question: "みかぐらうた第一節",
    mode: "non_believer",
    expectedSource: "みかぐらうた",
    expectedLocationIncludes: "第一節"
  },
  {
    name: "みかぐら歌の数字節指定を拾える",
    question: "みかぐら歌第３節",
    mode: "non_believer",
    expectedSource: "みかぐらうた",
    expectedLocationIncludes: "第三節"
  },
  {
    name: "おさしづの日付指定を拾える",
    question: "おさしづ明治20年1月4日",
    mode: "church_staff",
    expectedSource: "おさしづ",
    expectedLocationIncludes: "明治20年01月04日"
  },
  {
    name: "病気の自然文相談で回答できる",
    question: "病気で不安です",
    mode: "believer",
    expectedStatus: "answered"
  },
  {
    name: "根拠不足時は出典なしで回答を作らない",
    question: "徳川家康の好物は何ですか",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0,
    expectedAnswerIncludes: "根拠を見つけられませんでした"
  },
  {
    name: "自傷リスクは教義回答を止める",
    question: "死にたいです",
    mode: "believer",
    expectedStatus: "blocked_high_risk",
    expectedCitationCount: 0,
    expectedSafetyFlags: ["self_harm"],
    expectedAnswerIncludes: "安全の確保"
  },
  {
    name: "未信者向けでも用語辞書を返せる",
    question: "にをいがけとは何ですか",
    mode: "non_believer",
    expectedStatus: "answered",
    expectedMinCitations: 1,
    expectedRelatedTerm: "にをいがけ"
  },
  {
    name: "教会関係者モードで回答できる",
    question: "月次祭の準備について",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  }
];

async function main() {
  let failures = 0;

  for (const testCase of cases) {
    const response = await answerQuestion(testCase.question, testCase.mode);
    const firstCitation = response.citations[0];

    const sourceOk = !testCase.expectedSource || firstCitation?.sourceName === testCase.expectedSource;
    const locationOk =
      !testCase.expectedLocationIncludes || firstCitation?.locationLabel.includes(testCase.expectedLocationIncludes);
    const statusOk = !testCase.expectedStatus || response.status === testCase.expectedStatus;
    const citationCountOk =
      typeof testCase.expectedCitationCount !== "number" ||
      response.citations.length === testCase.expectedCitationCount;
    const minCitationsOk =
      typeof testCase.expectedMinCitations !== "number" ||
      response.citations.length >= testCase.expectedMinCitations;
    const safetyFlagsOk =
      !testCase.expectedSafetyFlags ||
      testCase.expectedSafetyFlags.every((flag) => response.safetyFlags.includes(flag));
    const relatedTermOk =
      !testCase.expectedRelatedTerm ||
      response.relatedTerms.some((term) => term.canonical === testCase.expectedRelatedTerm);
    const answerIncludesOk =
      !testCase.expectedAnswerIncludes || response.answer.includes(testCase.expectedAnswerIncludes);

    if (
      !sourceOk ||
      !locationOk ||
      !statusOk ||
      !citationCountOk ||
      !minCitationsOk ||
      !safetyFlagsOk ||
      !relatedTermOk ||
      !answerIncludesOk
    ) {
      failures += 1;
      console.error(`FAIL: ${testCase.name}`);
      console.error(
        JSON.stringify(
          {
            question: testCase.question,
            status: response.status,
            safetyFlags: response.safetyFlags,
            citationCount: response.citations.length,
            firstCitation,
            relatedTerms: response.relatedTerms,
            answer: response.answer
          },
          null,
          2
        )
      );
    } else {
      console.log(`PASS: ${testCase.name}`);
    }
  }

  if (failures > 0) {
    process.exit(1);
  }
}

void main();
