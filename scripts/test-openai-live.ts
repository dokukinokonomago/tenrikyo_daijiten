import { getSourceEmbeddingsPath, loadSourceEmbeddingStore } from "../lib/embedding-store";
import { isOpenAIAnswerEnabled } from "../lib/openai-config";
import { answerQuestionDetailed } from "../lib/rag";

type LiveCase = {
  name: string;
  question: string;
  mode: "believer" | "non_believer" | "church_staff";
};

const cases: LiveCase[] = [
  {
    name: "後継者の自然文相談で OpenAI 回答を使える",
    question: "後継者にどう伝えていくか手がかりを探したいです",
    mode: "church_staff"
  },
  {
    name: "役員どうしの自然文相談で OpenAI 回答を使える",
    question: "役員どうしの運び方で悩んでいます",
    mode: "church_staff"
  },
  {
    name: "災害の自然文相談で OpenAI 回答を使える",
    question: "災害が続くとき、どう受け止めればいいですか",
    mode: "non_believer"
  }
];

function fail(message: string): never {
  throw new Error(message);
}

async function main() {
  if (!isOpenAIAnswerEnabled()) {
    fail("OpenAI answer generation is disabled");
  }

  const store = await loadSourceEmbeddingStore(true);
  if (!store) {
    fail(`Source embeddings are missing: ${getSourceEmbeddingsPath()}`);
  }

  for (const testCase of cases) {
    const result = await answerQuestionDetailed(testCase.question, testCase.mode);
    const firstCitation = result.response.citations[0];

    if (result.response.status !== "answered") {
      fail(`${testCase.name}: status=${result.response.status}`);
    }
    if (result.auditLog.generationType !== "openai_rag") {
      fail(`${testCase.name}: generationType=${result.auditLog.generationType}`);
    }
    if (result.auditLog.modelName === "none") {
      fail(`${testCase.name}: modelName was not recorded`);
    }
    if (result.response.citations.length === 0 || !firstCitation) {
      fail(`${testCase.name}: citations were not returned`);
    }
    if (!result.auditLog.retrievalScores.some((entry) => entry.retrievalMethod === "hybrid")) {
      fail(`${testCase.name}: hybrid retrieval markers were not recorded`);
    }

    console.log(`PASS: ${testCase.name}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
