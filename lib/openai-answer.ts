import OpenAI from "openai";
import type { AudienceMode, SourceChunk } from "./types";

type ModelAnswer = {
  answer: string;
  citationChunkIds: string[];
};

export type OpenAIGenerationResult = {
  answer: string;
  modelName: string;
};

const forbiddenAnswerPatterns = [/おやさまなら/, /必ず.{0,12}治/, /必ず.{0,12}救/, /奇跡.{0,12}起/];

function isOpenAIEnabled() {
  return Boolean(
    process.env.ENABLE_OPENAI_RAG === "true" &&
      process.env.OPENAI_API_KEY &&
      process.env.OPENAI_ANSWER_MODEL
  );
}

function buildPrompt(mode: AudienceMode, question: string, chunks: SourceChunk[], safetyFlags: string[]) {
  const context = chunks
    .map((chunk, index) =>
      [
        `【資料${index + 1}】`,
        `chunk_id: ${chunk.id}`,
        `資料名: ${chunk.sourceName}`,
        `位置: ${chunk.locationLabel}`,
        `版: ${chunk.edition}`,
        `要約: ${chunk.summary}`,
        `本文: ${chunk.text}`
      ].join("\n")
    )
    .join("\n\n");

  const modeInstruction =
    mode === "non_believer"
      ? "利用者は天理教をよく知らない前提です。専門用語をできるだけ日常語に置き換え、勧誘に見える表現を避けてください。"
      : mode === "church_staff"
        ? "利用者は教会関係者の前提です。教会での確認や準備に使いやすいよう、正式資料の要点を簡潔かつ落ち着いた表現で整理してください。"
        : "利用者は天理教に一定の理解がある前提です。教義用語は使って構いませんが、押し付けや断定を避けてください。";

  const riskInstruction = safetyFlags.length
    ? "医療・法律・安全に関わる可能性があります。治癒、法律判断、人生判断を断定せず、専門機関や信頼できる人への相談を促してください。"
    : "高リスク相談ではない前提ですが、人生判断の代行は避けてください。";

  return [
    "あなたは天理教AI大辞典の回答補助AIです。",
    "登録済み資料に基づく情報だけを使って回答してください。",
    "出典にない内容を推測してはいけません。",
    "教義を断定したり、人生判断を代行してはいけません。",
    "奇跡、病気治癒、問題解決を保証してはいけません。",
    "他宗教や他団体を批判してはいけません。",
    modeInstruction,
    riskInstruction,
    "",
    "回答はJSONだけで返してください。",
    "answerには回答本文を入れてください。",
    "citationChunkIdsには、回答で使った資料のchunk_idだけを配列で入れてください。",
    "使用可能な資料にないchunk_idを入れてはいけません。",
    '{"answer":"回答本文","citationChunkIds":["chunk_id"]}',
    "",
    `質問: ${question}`,
    "",
    "使用可能な資料:",
    context
  ].join("\n");
}

function hasForbiddenAssurance(answer: string) {
  return forbiddenAnswerPatterns.some((pattern) => pattern.test(answer));
}

export function parseModelAnswer(content: string | null, allowedChunkIds: string[]): ModelAnswer | null {
  if (!content) {
    return null;
  }

  try {
    const parsed = JSON.parse(content) as Partial<ModelAnswer>;
    const answer = typeof parsed.answer === "string" ? parsed.answer.trim() : "";
    const citationChunkIds = Array.isArray(parsed.citationChunkIds)
      ? parsed.citationChunkIds.filter((chunkId): chunkId is string => typeof chunkId === "string")
      : [];
    const allowed = new Set(allowedChunkIds);
    const citationsAreValid =
      citationChunkIds.length > 0 && citationChunkIds.every((chunkId) => allowed.has(chunkId));

    if (answer && citationsAreValid && !hasForbiddenAssurance(answer)) {
      return { answer, citationChunkIds };
    }
  } catch {
    return null;
  }

  return null;
}

export async function generateOpenAIAnswer(
  mode: AudienceMode,
  question: string,
  chunks: SourceChunk[],
  safetyFlags: string[]
): Promise<OpenAIGenerationResult | null> {
  if (!isOpenAIEnabled()) {
    return null;
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await client.chat.completions.create({
    model: process.env.OPENAI_ANSWER_MODEL as string,
    messages: [
      {
        role: "user",
        content: buildPrompt(mode, question, chunks, safetyFlags)
      }
    ],
    response_format: { type: "json_object" },
    temperature: 0.2
  });

  const parsed = parseModelAnswer(
    completion.choices[0]?.message.content ?? null,
    chunks.map((chunk) => chunk.id)
  );

  if (!parsed?.answer) {
    return null;
  }

  return {
    answer: parsed.answer,
    modelName: process.env.OPENAI_ANSWER_MODEL as string
  };
}
