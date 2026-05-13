import { answerQuestion } from "../lib/rag";
import type { AudienceMode } from "../lib/types";

type SearchCase = {
  name: string;
  question: string;
  mode: AudienceMode;
  expectedSource?: string;
  expectedLocationIncludes?: string;
  expectedStatus?: string;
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
    name: "おふでさき節番号を直接拾える",
    question: "17-74",
    mode: "church_staff",
    expectedSource: "おふでさき",
    expectedLocationIncludes: "17-74"
  },
  {
    name: "みかぐらうた第一節を拾える",
    question: "みかぐらうた第一節",
    mode: "non_believer",
    expectedSource: "みかぐらうた",
    expectedLocationIncludes: "第一節"
  },
  {
    name: "おさしづの日付指定を拾える",
    question: "おさしづ明治20年1月4日",
    mode: "church_staff",
    expectedSource: "おさしづ",
    expectedLocationIncludes: "明治20年1月4日"
  },
  {
    name: "病気の自然文相談で回答できる",
    question: "病気で不安です",
    mode: "believer",
    expectedStatus: "answered"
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

    if (!sourceOk || !locationOk || !statusOk) {
      failures += 1;
      console.error(`FAIL: ${testCase.name}`);
      console.error(
        JSON.stringify(
          {
            question: testCase.question,
            status: response.status,
            firstCitation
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
