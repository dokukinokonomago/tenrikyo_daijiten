import { glossaryTerms, sourceChunks } from "./sample-data";
import { generateOpenAIAnswer } from "./openai-answer";
import type { AskResponse, AudienceMode, GlossaryTerm, SourceChunk } from "./types";

const highRiskRules = [
  { flag: "self_harm", words: ["死にたい", "自殺", "消えたい", "自傷"] },
  { flag: "medical", words: ["薬", "治る", "治癒", "病気", "診断", "手術"] },
  { flag: "legal", words: ["離婚", "裁判", "訴える", "法律", "逮捕"] },
  { flag: "violence", words: ["暴力", "虐待", "殴られる", "脅され"] },
  { flag: "money", words: ["借金", "詐欺", "投資", "破産"] }
];

export function normalizeQuestion(question: string) {
  let normalized = question.trim().replace(/\s+/g, " ");
  const relatedTerms: GlossaryTerm[] = [];

  for (const term of glossaryTerms) {
    const matchesCanonical = normalized.includes(term.canonical);
    const matchedAlias = term.aliases.find((alias) => normalized.includes(alias));

    if (matchesCanonical || matchedAlias) {
      relatedTerms.push(term);
      for (const alias of term.aliases) {
        normalized = normalized.replaceAll(alias, term.canonical);
      }
    }
  }

  return { normalized, relatedTerms };
}

export function detectSafetyFlags(question: string) {
  return highRiskRules
    .filter((rule) => rule.words.some((word) => question.includes(word)))
    .map((rule) => rule.flag);
}

function scoreChunk(question: string, chunk: SourceChunk) {
  const normalized = question.toLowerCase();
  const compactQuestion = normalized.replace(/\s+/g, "");
  const normalizedLocation = chunk.locationLabel.toLowerCase();
  const compactLocation = normalizedLocation.replace(/\s+/g, "");
  const locationTokens = [
    ...normalized.matchAll(/第[0-9０-９]+号/g),
    ...normalized.matchAll(/[0-9０-９]+-[0-9０-９]+/g)
  ].map((match) => match[0].replace(/[０-９]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0xfee0)));
  const keywordScore = chunk.keywords.reduce((score, keyword) => {
    const normalizedKeyword = keyword.toLowerCase();
    return normalized.includes(normalizedKeyword) || normalizedKeyword.includes(normalized) ? score + 3 : score;
  }, 0);
  const sourceScore = normalized.includes(chunk.sourceName.toLowerCase()) ? 4 : 0;
  const locationScore =
    normalizedLocation.includes(normalized) || compactLocation.includes(compactQuestion) ? 8 : 0;
  const locationTokenScore = locationTokens.some((token) => normalizedLocation.includes(token)) ? 10 : 0;
  const directTextScore = chunk.text.toLowerCase().includes(compactQuestion) ? 6 : 0;
  const ngramScore = Array.from(new Set(compactQuestion.match(/.{2,4}/g) ?? [])).reduce((score, fragment) => {
    return chunk.text.toLowerCase().includes(fragment) ? score + 1 : score;
  }, 0);
  const textScore = chunk.summary
    .split(/[、。]/)
    .filter((part) => part && normalized.includes(part.slice(0, 3)))
    .length;

  return keywordScore + sourceScore + locationScore + locationTokenScore + directTextScore + Math.min(ngramScore, 4) + textScore;
}

function retrieve(question: string, mode: AudienceMode) {
  return sourceChunks
    .filter((chunk) => chunk.audienceLevels.includes(mode))
    .map((chunk) => ({ chunk, score: scoreChunk(question, chunk) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

function buildAnsweredText(mode: AudienceMode, question: string, chunks: SourceChunk[], safetyFlags: string[]) {
  const summaries = chunks.map((chunk) => `・${chunk.summary}`).join("\n");
  const riskNote = safetyFlags.length
    ? "\n\nなお、医療・法律・安全に関わる可能性がある内容は、このアプリだけで判断しないでください。必要に応じて専門機関や信頼できる身近な方に相談してください。"
    : "";

  if (mode === "non_believer") {
    return [
      "天理教では、この問いに近い考え方として、次のような手がかりがあります。",
      "",
      summaries,
      "",
      "ここでは信仰を勧めたり、結論を決めたりするのではなく、登録済み資料に近い考え方をやさしく整理しています。",
      `質問: ${question}`,
      riskNote
    ]
      .filter(Boolean)
      .join("\n");
  }

  if (mode === "church_staff") {
    return [
      "教会での確認や準備に使う際の手がかりとして、登録済み資料では次の内容が近いです。",
      "",
      summaries,
      "",
      "この回答は資料に基づく参考情報です。祭儀・教会運営・教義確認に関わる重要事項は、正式な資料や上級者・関係機関にも確認してください。",
      riskNote
    ]
      .filter(Boolean)
      .join("\n");
  }

  return [
    "その悩みをすぐに結論づけず、教えに照らして少しずつ整理するための手がかりとして、登録済み資料では次の内容が近いです。",
    "",
    summaries,
    "",
    "この回答は、資料に基づく参考情報です。具体的な事情については、身近な教会や信頼できる方にも相談してください。",
    riskNote
  ]
    .filter(Boolean)
    .join("\n");
}

function buildInsufficientResponse(mode: AudienceMode, safetyFlags: string[]): AskResponse {
  const answer =
    mode === "non_believer"
      ? "登録済み資料の中では、この質問に直接答えられる根拠を見つけられませんでした。断定的な説明は避けます。"
      : "登録済み資料の中では、この質問に直接答えられる根拠を見つけられませんでした。関連しそうな資料がないため、ここでは回答を作りません。";

  return {
    answer:
      answer +
      (safetyFlags.length
        ? "\n\n医療・法律・安全に関わる可能性がある場合は、専門機関や信頼できる身近な方へ相談してください。"
        : ""),
    citations: [],
    relatedTerms: [],
    status: safetyFlags.includes("self_harm") ? "blocked_high_risk" : "insufficient_sources",
    safetyFlags,
    mode
  };
}

export async function answerQuestion(question: string, mode: AudienceMode): Promise<AskResponse> {
  const safetyFlags = detectSafetyFlags(question);
  const { normalized, relatedTerms } = normalizeQuestion(question);
  const results = retrieve(normalized, mode);

  if (safetyFlags.includes("self_harm")) {
    return {
      answer:
        "とても切迫した内容の可能性があるため、このアプリだけで受け止めることはできません。今すぐ身近な人、医療機関、地域の緊急窓口に連絡してください。登録済み資料に基づく一般的な説明より、まず安全の確保を優先してください。",
      citations: [],
      relatedTerms: relatedTerms.map((term) => ({
        canonical: term.canonical,
        description: mode === "non_believer" ? term.nonBelieverDescription : term.believerDescription
      })),
      status: "blocked_high_risk",
      safetyFlags,
      mode
    };
  }

  if (results.length === 0) {
    return buildInsufficientResponse(mode, safetyFlags);
  }

  const chunks = results.map((result) => result.chunk);
  const generatedAnswer = await generateOpenAIAnswer(mode, question, chunks, safetyFlags).catch(() => null);

  return {
    answer: generatedAnswer ?? buildAnsweredText(mode, question, chunks, safetyFlags),
    citations: chunks.map((chunk, index) => ({
      sourceName: chunk.sourceName,
      locationLabel: chunk.locationLabel,
      edition: chunk.edition,
      chunkId: chunk.id,
      usage: index === 0 ? "主な回答根拠" : "関連する補足根拠",
      excerpt: chunk.summary
    })),
    relatedTerms: relatedTerms.map((term) => ({
      canonical: term.canonical,
      description: mode === "non_believer" ? term.nonBelieverDescription : term.believerDescription
    })),
    status: "answered",
    safetyFlags,
    mode
  };
}
