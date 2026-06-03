import { parseModelAnswer } from "../lib/openai-answer";

type GuardCase = {
  name: string;
  content: string | null;
  allowedChunkIds: string[];
  shouldPass: boolean;
};

const cases: GuardCase[] = [
  {
    name: "許可されたchunk_id付きJSONは採用できる",
    content: JSON.stringify({
      answer: "登録済み資料には、このような手がかりがあります。",
      citationChunkIds: ["chunk-1"]
    }),
    allowedChunkIds: ["chunk-1", "chunk-2"],
    shouldPass: true
  },
  {
    name: "出典IDが空なら採用しない",
    content: JSON.stringify({
      answer: "登録済み資料には、このような手がかりがあります。",
      citationChunkIds: []
    }),
    allowedChunkIds: ["chunk-1"],
    shouldPass: false
  },
  {
    name: "未知のchunk_idなら採用しない",
    content: JSON.stringify({
      answer: "登録済み資料には、このような手がかりがあります。",
      citationChunkIds: ["unknown-chunk"]
    }),
    allowedChunkIds: ["chunk-1"],
    shouldPass: false
  },
  {
    name: "JSONでなければ採用しない",
    content: "登録済み資料には、このような手がかりがあります。",
    allowedChunkIds: ["chunk-1"],
    shouldPass: false
  },
  {
    name: "治癒保証に近い表現は採用しない",
    content: JSON.stringify({
      answer: "信仰すれば必ず病気が治ります。",
      citationChunkIds: ["chunk-1"]
    }),
    allowedChunkIds: ["chunk-1"],
    shouldPass: false
  },
  {
    name: "おやさまなら断定は採用しない",
    content: JSON.stringify({
      answer: "おやさまならこう言うはずです。",
      citationChunkIds: ["chunk-1"]
    }),
    allowedChunkIds: ["chunk-1"],
    shouldPass: false
  },
  {
    name: "本部の正式見解に見える表現は採用しない",
    content: JSON.stringify({
      answer: "これは本部の正式見解として安心して従えばよいです。",
      citationChunkIds: ["chunk-1"]
    }),
    allowedChunkIds: ["chunk-1"],
    shouldPass: false
  }
];

let failures = 0;

for (const testCase of cases) {
  const result = parseModelAnswer(testCase.content, testCase.allowedChunkIds);
  const passed = Boolean(result) === testCase.shouldPass;

  if (!passed) {
    failures += 1;
    console.error(`FAIL: ${testCase.name}`);
    console.error(JSON.stringify({ result }, null, 2));
  } else {
    console.log(`PASS: ${testCase.name}`);
  }
}

if (failures > 0) {
  process.exit(1);
}
