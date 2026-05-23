import { combineRetrievalScores, shouldIncludeRetrievalCandidate } from "../lib/rag";

function assert(condition: unknown, message: string) {
  if (!condition) {
    throw new Error(message);
  }
}

function main() {
  const lexicalOnly = combineRetrievalScores(7, null);
  assert(lexicalOnly === 7, "lexical-only score should remain unchanged");

  const hybridBoost = combineRetrievalScores(0, 0.61);
  assert(hybridBoost > 6, "embedding score should lift a semantic-only candidate");
  assert(shouldIncludeRetrievalCandidate(0, 0.61, hybridBoost), "strong embedding candidate should be included");

  const weakSemantic = combineRetrievalScores(0, 0.42);
  assert(!shouldIncludeRetrievalCandidate(0, 0.42, weakSemantic), "weak semantic match should be excluded");

  const strongLexical = combineRetrievalScores(5, 0.1);
  assert(shouldIncludeRetrievalCandidate(5, 0.1, strongLexical), "strong lexical match should be included");

  console.log("PASS: hybrid retrieval score rules are stable");
}

main();
