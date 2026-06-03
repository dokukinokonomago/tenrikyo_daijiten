import OpenAI from "openai";
import { getOpenAIAnswerModel, isOpenAIAnswerEnabled } from "./openai-config";
import type { AudienceMode, SourceChunk } from "./types";

type ModelAnswer = {
  answer: string;
  citationChunkIds: string[];
};

export type OpenAIGenerationResult = {
  answer: string;
  modelName: string;
};

const forbiddenAnswerPatterns = [
  /おやさまなら/,
  /必ず.{0,12}治/,
  /必ず.{0,12}救/,
  /奇跡.{0,12}起/,
  /本部.{0,12}正式見解/,
  /公式回答/,
  /公認/
];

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
    "質問が資料名、位置、用語、作法などの事実確認であれば、資料に基づいて簡潔に整理してください。",
    "質問が悩み、迷い、人間関係、受け止め方などの相談であれば、次の順に回答してください。",
    "1. 相談者の気持ちを短く受け止める。",
    "2. 使用可能な資料のどの話が近い手がかりになるかを示す。",
    "3. その資料の範囲で、考え方や日常でできる小さな行動の手がかりを述べる。",
    "4. 必要と判断した相談系回答では、「たとえば」で始まる日常の具体例を1〜2個入れてください。",
    "5. 具体例は教義解釈や人生判断の断定ではなく、聞く、書き出す、相談する、確認する、距離を置くなどの小さな行動例にしてください。",
    "6. 必要に応じて、身近な教会、詳しい方、専門機関への相談を促す。",
    "相談回答でも、本部の先生、公式回答、正式見解のように見える言い方は避けてください。",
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
  if (!isOpenAIAnswerEnabled()) {
    return null;
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const model = getOpenAIAnswerModel();
  const completion = await client.chat.completions.create({
    model,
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
    modelName: model
  };
}
