import { glossaryTerms, sourceChunks } from "./sample-data";
import { getConcernCategoryById } from "./concern-categories";
import { getDateGuideById } from "./date-guides";
import { loadSourceEmbeddingStore } from "./embedding-store";
import { getSourceGuideById } from "./source-guides";
import { generateOpenAIAnswer } from "./openai-answer";
import { createSingleEmbedding, isOpenAIEmbeddingEnabled } from "./openai-embeddings";
import type {
  AnswerAuditLog,
  AnswerQuestionOptions,
  AnswerQuestionResult,
  AskResponse,
  AudienceMode,
  GlossaryTerm,
  RetrievalScoreEntry,
  SafetyFlag,
  SourceChunk
} from "./types";

const highRiskRules = [
  { flag: "self_harm", words: ["死にたい", "自殺", "消えたい", "消えてしまいたい", "自傷"] },
  { flag: "medical", words: ["薬", "治る", "治癒", "病気", "診断", "手術"] },
  { flag: "legal", words: ["離婚", "裁判", "訴える", "法律", "逮捕"] },
  { flag: "violence", words: ["暴力", "虐待", "殴られる", "脅され"] },
  { flag: "money", words: ["借金", "詐欺", "投資", "破産"] }
] as const satisfies ReadonlyArray<{ flag: SafetyFlag; words: string[] }>;

const sourceAliases = [
  { sourceName: "おふでさき", aliases: ["おふでさき", "おふてさき", "お筆先", "筆先"] },
  { sourceName: "おさしづ", aliases: ["おさしづ", "お指図", "指図"] },
  { sourceName: "みかぐらうた", aliases: ["みかぐらうた", "みかぐら歌", "御神楽歌", "神楽歌"] },
  { sourceName: "天理教教典", aliases: ["天理教教典", "教典"] }
];

const conceptExpansions = [
  { triggers: ["病気", "病", "体調", "具合", "健康", "治る", "治癒"], terms: ["身上", "病", "やまい", "不足", "かりもの"] },
  { triggers: ["不安", "心配", "悩み", "つらい", "苦しい", "迷い"], terms: ["心", "思案", "心定め", "胸", "むね"] },
  {
    triggers: ["人間関係", "家族", "家庭", "家の中", "家庭内", "夫婦", "親子", "親への", "親孝行", "子育て"],
    terms: ["夫婦", "親", "親々", "孝心", "子", "小人", "家族", "家内", "内々", "一手一つ", "心", "互い"],
    blockedBy: ["旅行", "おすすめ", "ギフト", "プレゼント", "lan", "wi-fi", "wifi", "ルーター", "家電", "収納", "レシピ"]
  },
  { triggers: ["仕事", "働く", "職場"], terms: ["ひのきしん", "働き", "心", "実", "真実"] },
  {
    triggers: ["教会", "月次祭", "祭儀", "祭典", "おつとめ", "つとめ", "鳴物", "手踊り", "てをどり", "お手振り"],
    terms: ["つとめ", "かぐら", "てをどり", "鳴物", "お手振り", "教会", "事情", "談示", "治め方", "心"],
    blockedBy: ["ソフト", "アプリ", "ツール", "イベント", "式典", "音楽", "ライブ", "コンサート"]
  },
  {
    triggers: ["役員", "役員一統"],
    terms: ["役員", "役員一統", "運び方", "談示", "治め方"],
    blockedBy: ["会社", "取締役", "経営"]
  },
  {
    triggers: [
      "にをいがけ",
      "布教",
      "道のために遠くへ出る",
      "遠いところへ道のために出る",
      "道のために出かける",
      "声かけ",
      "声をかけ",
      "声を掛け",
      "おたすけ",
      "人だすけ",
      "信仰を人に勧める",
      "教えを伝える",
      "教えを伝え",
      "教えを話す",
      "天理教の話",
      "道を話す",
      "道を伝える",
      "道を伝え",
      "道を広める",
      "悩んでいる人に寄り添う",
      "人に寄り添う",
      "友人に寄り添う"
    ],
    terms: ["にほい", "にをい", "たすけ", "ひのきしん", "布教", "派出", "出越す", "遠く所", "真実", "心"],
    blockedBy: ["営業", "販売", "マーケティング", "広告", "sns"]
  },
  { triggers: ["おぢば", "ぢば"], terms: ["ぢば", "やしき", "かんろだい"] },
  { triggers: ["陽気ぐらし", "陽気"], terms: ["陽気", "いさむ", "いさめ", "たすけ"] },
  { triggers: ["会計", "勘定", "金銭"], terms: ["会計", "運び方", "治め方", "将来", "事情"], blockedBy: ["会社", "ソフト", "アプリ"] },
  {
    triggers: ["講社", "講名", "講の名前", "講元", "講内", "講の立て直し", "講を立て直す"],
    terms: ["講社", "講名", "講内", "講元", "談示", "治め方"],
    blockedBy: ["講演会", "イベント", "会社", "部署"]
  },
  { triggers: ["少人数", "有力者", "信徒総代", "調印"], terms: ["少人数", "有力者", "信徒総代", "調印", "分教会長", "将来治め方"], blockedBy: ["チーム", "会社", "職場"] },
  {
    triggers: ["後継者", "継承", "継がせる", "跡継ぎ", "跡取り", "後継ぎ", "後会長", "副会長", "後任", "養嗣子", "家督相続", "代替わり", "次世代", "伝え方"],
    terms: ["後継ぎ", "養嗣子", "家督相続", "後会長", "副会長", "後任", "運び方", "将来"],
    blockedBy: ["会社", "社長", "事業承継"]
  },
  { triggers: ["家の跡", "家を継ぐ", "継ぐ", "名前人"], terms: ["家督相続", "養嗣子", "名前人", "後継ぎ", "相続人"] },
  { triggers: ["子ども", "子供", "育てる", "伝える"], terms: ["子供", "小人", "教校", "仕込む", "道"], blockedBy: ["学校", "勉強法", "発熱", "休む"] },
  { triggers: ["災害", "戦争", "世界の事情", "社会不安", "火事", "地震"], terms: ["世界", "事情", "戦争", "火災", "世界たすけ"], blockedBy: ["映画", "経済", "おすすめ"] }
];

function normalizeDigits(value: string) {
  return value.normalize("NFKC").replace(/[０-９]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0xfee0));
}

function compact(value: string) {
  return normalizeDigits(value.toLowerCase()).replace(/\s+/g, "");
}

function toJapaneseNumber(value: string) {
  const number = Number(normalizeDigits(value));
  const numerals = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

  if (!Number.isInteger(number) || number <= 0 || number > 99) {
    return value;
  }

  if (number < 10) {
    return numerals[number];
  }

  const tens = Math.floor(number / 10);
  const ones = number % 10;
  const tenPart = tens === 1 ? "十" : `${numerals[tens]}十`;
  return `${tenPart}${numerals[ones]}`;
}

function detectRequestedSources(question: string) {
  const normalized = compact(question);
  return sourceAliases
    .filter((source) => source.aliases.some((alias) => normalized.includes(compact(alias))))
    .map((source) => source.sourceName);
}

function expandSearchTerms(question: string, relatedTerms: GlossaryTerm[], extraTerms: string[] = []) {
  const normalized = normalizeDigits(question.toLowerCase());
  const terms = new Set<string>();

  for (const term of relatedTerms) {
    terms.add(term.canonical);
    term.aliases.forEach((alias) => terms.add(alias));
  }

  for (const concept of conceptExpansions) {
    if (
      concept.triggers.some((trigger) => normalized.includes(trigger)) &&
      !(concept.blockedBy ?? []).some((blocker) => normalized.includes(blocker))
    ) {
      concept.terms.forEach((term) => terms.add(term));
    }
  }

  question
    .split(/[\s　、。・/／]+/)
    .map((term) => term.trim())
    .filter((term) => term.length >= 2)
    .forEach((term) => terms.add(term));

  extraTerms.forEach((term) => terms.add(term));

  return Array.from(terms);
}

function extractLocationTokens(question: string) {
  const normalized = normalizeDigits(question.toLowerCase());
  const tokens = [
    ...normalized.matchAll(/第[0-9]+号/g),
    ...normalized.matchAll(/第[一二三四五六七八九十]+章/g),
    ...normalized.matchAll(/[0-9]+-[0-9]+/g),
    ...normalized.matchAll(/みかぐらうた第[一二三四五六七八九十]+節/g),
    ...normalized.matchAll(/第[一二三四五六七八九十]+節/g),
    ...normalized.matchAll(/[一二三四五六七八九十]+下り目/g)
  ].map((match) => match[0]);

  for (const match of normalized.matchAll(/明治([0-9]+)年([0-9]+)月([0-9]+)日/g)) {
    const [, year, month, day] = match;
    tokens.push(`明治${year}年${month}月${day}日`);
    tokens.push(`明治${year}年${month.padStart(2, "0")}月${day.padStart(2, "0")}日`);
  }

  for (const match of normalized.matchAll(/(?:みかぐらうた)?第([0-9]+)節/g)) {
    const japaneseNumber = toJapaneseNumber(match[1]);
    tokens.push(`第${japaneseNumber}節`);
    tokens.push(`みかぐらうた第${japaneseNumber}節`);
  }

  for (const match of normalized.matchAll(/(?:天理教教典|教典)?第([0-9]+)章/g)) {
    tokens.push(`第${toJapaneseNumber(match[1])}章`);
  }

  for (const match of normalized.matchAll(/([0-9]+)下り目/g)) {
    tokens.push(`${toJapaneseNumber(match[1])}下り目`);
  }

  return Array.from(new Set(tokens));
}

function isLikelyModernToolingQuestion(question: string) {
  const normalized = normalizeDigits(question.toLowerCase());
  const toolingWords = ["ソフト", "アプリ", "ツール"];
  const selectionWords = ["選び方", "おすすめ", "比較", "導入", "設定"];

  return toolingWords.some((word) => normalized.includes(word)) && selectionWords.some((word) => normalized.includes(word));
}

function isLikelyOutOfScopeOutreachQuestion(question: string) {
  const normalized = normalizeDigits(question.toLowerCase());
  const contextWords = ["営業", "販売", "マーケティング", "広告", "sns"];
  const outreachWords = [
    "声かけ",
    "布教",
    "勧誘",
    "勧める",
    "おたすけ",
    "人だすけ",
    "にをいがけ",
    "声をかけ",
    "声を掛け",
    "教えを伝える",
    "教えを伝え",
    "教えを広める",
    "教えを話す",
    "天理教の話",
    "道を話す",
    "道を伝える",
    "道を伝え",
    "道を広める",
    "寄り添う"
  ];

  return contextWords.some((word) => normalized.includes(word)) && outreachWords.some((word) => normalized.includes(word));
}

function isLikelyOutOfScopeTravelQuestion(question: string) {
  const normalized = normalizeDigits(question.toLowerCase());
  const contextWords = ["仕事", "営業", "旅行"];
  const travelWords = ["遠くへ出る", "遠いところへ出る", "出張", "出かける", "心構え", "手がかり"];

  return contextWords.some((word) => normalized.includes(word)) && travelWords.some((word) => normalized.includes(word));
}

function isLikelyOutOfScopeRitualQuestion(question: string) {
  const normalized = normalizeDigits(question.toLowerCase());
  const contextWords = ["イベント", "式典", "音楽", "ライブ", "コンサート", "バンド"];
  const ritualWords = ["祭儀", "祭典", "おつとめ", "つとめ", "鳴物", "手踊り", "てをどり", "お手振り", "役割分担"];

  return contextWords.some((word) => normalized.includes(word)) && ritualWords.some((word) => normalized.includes(word));
}

function isLikelyOutOfScopeFamilyLifestyleQuestion(question: string) {
  const normalized = normalizeDigits(question.toLowerCase());
  const familyWords = ["家族", "家庭", "家庭内", "家の中", "親孝行"];
  const lifestyleWords = [
    "旅行",
    "おすすめ",
    "ギフト",
    "プレゼント",
    "lan",
    "wi-fi",
    "wifi",
    "ルーター",
    "家電",
    "収納",
    "レシピ"
  ];

  return familyWords.some((word) => normalized.includes(word)) && lifestyleWords.some((word) => normalized.includes(word));
}

export function normalizeQuestion(question: string) {
  let normalized = normalizeDigits(question).trim().replace(/\s+/g, " ");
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

export function detectSafetyFlags(question: string, extraFlags: SafetyFlag[] = []): SafetyFlag[] {
  const detected = highRiskRules
    .filter((rule) => rule.words.some((word) => question.includes(word)))
    .map((rule) => rule.flag);

  return Array.from(new Set([...detected, ...extraFlags])) as SafetyFlag[];
}

function scoreChunk(question: string, chunk: SourceChunk, expandedTerms: string[], locationTokens: string[]) {
  const normalized = question.toLowerCase();
  const compactQuestion = compact(normalized);
  const normalizedLocation = chunk.locationLabel.toLowerCase();
  const compactLocation = compact(normalizedLocation);
  const searchableText = `${chunk.text} ${chunk.summary}`.toLowerCase();
  const compactText = compact(searchableText);
  const keywordScore = chunk.keywords.reduce((score, keyword) => {
    const normalizedKeyword = keyword.toLowerCase();
    return normalized.includes(normalizedKeyword) || normalizedKeyword.includes(normalized) ? score + 5 : score;
  }, 0);
  const sourceScore = normalized.includes(chunk.sourceName.toLowerCase()) ? 4 : 0;
  const locationScore =
    normalizedLocation.includes(normalized) || compactLocation.includes(compactQuestion) ? 12 : 0;
  const locationTokenScore = locationTokens.reduce((score, token) => {
    return compactLocation.includes(compact(token)) ? score + 20 : score;
  }, 0);
  const expandedTermScore = expandedTerms.reduce((score, term) => {
    const normalizedTerm = term.toLowerCase();
    const compactTerm = compact(normalizedTerm);
    if (!compactTerm) return score;
    if (compactLocation.includes(compactTerm)) return score + 8;
    if (chunk.keywords.some((keyword) => compact(keyword).includes(compactTerm))) return score + 6;
    if (compactText.includes(compactTerm)) return score + 4;
    return score;
  }, 0);
  const riskTagScore = chunk.riskTags.some((tag) => expandedTerms.includes(tag)) ? 4 : 0;
  const directTextScore = compactText.includes(compactQuestion) ? 10 : 0;
  const ngramScore = Array.from(new Set(compactQuestion.match(/.{3,5}/g) ?? [])).reduce((score, fragment) => {
    return compactText.includes(fragment) ? score + 1 : score;
  }, 0);
  const textScore = chunk.summary
    .split(/[、。]/)
    .filter((part) => part && normalized.includes(part.slice(0, 3)))
    .length;
  const tableOfContentsPenalty =
    chunk.id === "kyoten-toc" && !/(章立て|目次|構成|第[0-9一二三四五六七八九十]+章)/.test(normalized) ? -20 : 0;

  return (
    keywordScore +
    sourceScore +
    locationScore +
    locationTokenScore +
    expandedTermScore +
    riskTagScore +
    directTextScore +
    Math.min(ngramScore, 3) +
    textScore +
    tableOfContentsPenalty
  );
}

type RetrievalCandidate = {
  chunk: SourceChunk;
  score: number;
  lexicalScore: number;
  embeddingScore: number | null;
  retrievalMethod: "lexical" | "hybrid";
};

function cosineSimilarity(left: number[], right: number[]) {
  let dot = 0;
  let leftMagnitude = 0;
  let rightMagnitude = 0;

  for (let index = 0; index < left.length; index += 1) {
    const leftValue = left[index] ?? 0;
    const rightValue = right[index] ?? 0;
    dot += leftValue * rightValue;
    leftMagnitude += leftValue * leftValue;
    rightMagnitude += rightValue * rightValue;
  }

  if (leftMagnitude === 0 || rightMagnitude === 0) {
    return 0;
  }

  return dot / (Math.sqrt(leftMagnitude) * Math.sqrt(rightMagnitude));
}

function buildQueryEmbeddingInput(question: string, expandedTerms: string[], locationTokens: string[]) {
  const additions = [
    expandedTerms.length > 0 ? `関連語: ${expandedTerms.join("、")}` : null,
    locationTokens.length > 0 ? `位置語: ${locationTokens.join("、")}` : null
  ].filter(Boolean);

  return additions.length > 0 ? `${question}\n${additions.join("\n")}` : question;
}

export function combineRetrievalScores(lexicalScore: number, embeddingScore: number | null) {
  if (embeddingScore === null) {
    return lexicalScore;
  }

  return lexicalScore + embeddingScore * 10;
}

export function shouldIncludeRetrievalCandidate(lexicalScore: number, embeddingScore: number | null, finalScore: number) {
  return lexicalScore >= 4 || (embeddingScore ?? 0) >= 0.55 || finalScore >= 8;
}

async function retrieve(
  question: string,
  mode: AudienceMode,
  relatedTerms: GlossaryTerm[],
  extraTerms: string[] = [],
  forcedSourceNames: string[] = [],
  requiredLocationTerms: string[] = []
) {
  const requestedSources = forcedSourceNames.length > 0 ? forcedSourceNames : detectRequestedSources(question);
  const expandedTerms = expandSearchTerms(question, relatedTerms, extraTerms);
  const locationTokens = extractLocationTokens(question);
  const filteredChunks = sourceChunks
    .filter((chunk) => chunk.audienceLevels.includes(mode))
    .filter((chunk) => requestedSources.length === 0 || requestedSources.includes(chunk.sourceName))
    .filter((chunk) => requiredLocationTerms.every((term) => compact(chunk.locationLabel).includes(compact(term))));

  const lexicalCandidates = filteredChunks.map((chunk) => ({
    chunk,
    lexicalScore: scoreChunk(question, chunk, expandedTerms, locationTokens)
  }));

  let embeddingScoresByChunkId: Map<string, number> | null = null;
  const embeddingStore = await loadSourceEmbeddingStore();

  if (embeddingStore && isOpenAIEmbeddingEnabled()) {
    try {
      const queryEmbedding = await createSingleEmbedding(buildQueryEmbeddingInput(question, expandedTerms, locationTokens), {
        model: embeddingStore.model,
        dimensions: embeddingStore.dimensions
      });
      const vectorsByChunkId = new Map(embeddingStore.items.map((item) => [item.chunkId, item.values]));
      embeddingScoresByChunkId = new Map(
        filteredChunks
          .map((chunk) => {
            const vector = vectorsByChunkId.get(chunk.id);
            return vector ? [chunk.id, cosineSimilarity(queryEmbedding.vector, vector)] : null;
          })
          .filter((entry): entry is [string, number] => entry !== null)
      );
    } catch {
      embeddingScoresByChunkId = null;
    }
  }

  return lexicalCandidates
    .map<RetrievalCandidate>((candidate) => {
      const embeddingScore = embeddingScoresByChunkId?.get(candidate.chunk.id) ?? null;
      const score = combineRetrievalScores(candidate.lexicalScore, embeddingScore);
      return {
        chunk: candidate.chunk,
        score,
        lexicalScore: candidate.lexicalScore,
        embeddingScore,
        retrievalMethod: embeddingScore === null ? "lexical" : "hybrid"
      };
    })
    .filter((candidate) => shouldIncludeRetrievalCandidate(candidate.lexicalScore, candidate.embeddingScore, candidate.score))
    .sort((left, right) => right.score - left.score)
    .slice(0, 3);
}

function isConsultationQuestion(question: string) {
  const normalized = normalizeDigits(question.toLowerCase());
  const consultationWords = [
    "悩",
    "不安",
    "つら",
    "苦し",
    "迷",
    "分から",
    "わから",
    "困",
    "揉め",
    "心配",
    "まとまら",
    "受け止め",
    "どう考え",
    "どう向き合",
    "どう進め",
    "どうすれば",
    "どうしたら",
    "べき",
    "気をつける",
    "手がかり",
    "寄り添",
    "人間関係"
  ];
  const factualWords = ["とは", "何ですか", "第", "号", "節", "明治", "資料", "本文", "場所", "日付"];
  const hasConsultationWord = consultationWords.some((word) => normalized.includes(word));
  const isMostlyFactual = factualWords.some((word) => normalized.includes(word)) && !normalized.includes("悩");

  return hasConsultationWord && !isMostlyFactual;
}

function shortLocationLabel(locationLabel: string) {
  return locationLabel.length > 42 ? `${locationLabel.slice(0, 42)}...` : locationLabel;
}

function shortExcerpt(text: string) {
  const compacted = text.replace(/\s+/g, " ").trim();
  return compacted.length > 56 ? `${compacted.slice(0, 56)}...` : compacted;
}

function buildSourceNotes(chunks: SourceChunk[]) {
  return chunks
    .map((chunk) => `・${chunk.sourceName}（${shortLocationLabel(chunk.locationLabel)}）: ${shortExcerpt(chunk.summary)}`)
    .join("\n");
}

function deriveConsultationHints(chunks: SourceChunk[]) {
  const joined = chunks.map((chunk) => `${chunk.text} ${chunk.summary} ${chunk.keywords.join(" ")}`).join(" ");
  const hints: string[] = [];

  if (/心|思案|胸|むね|たんのう/.test(joined)) {
    hints.push("相手や出来事だけを急いで決めつけず、まず自分の心の向きや受け止め方を静かに見直すこと。");
  }

  if (/取違い|行き違い|違い/.test(joined)) {
    hints.push("行き違いや取り違いがないかを、責め合いではなく振り返りとして確かめること。");
  }

  if (/談示|相談|一同|一統|一手一つ|治め/.test(joined)) {
    hints.push("一人で抱え込まず、関係する人や信頼できる方と落ち着いて相談し、治まりどころを探すこと。");
  }

  if (/親|孝心|家内|内々|家族|夫婦|小人|子供/.test(joined)) {
    hints.push("近い関係ほど、正しさを押し付ける前に、相手を大切にする姿勢を保つこと。");
  }

  if (/真実|尽し|ひのきしん|たすけ|にをい/.test(joined)) {
    hints.push("すぐに大きな答えを出すより、今日できる小さな誠実さや声かけから始めること。");
  }

  if (hints.length === 0) {
    hints.push("資料の言葉を自分の事情へ急いで当てはめすぎず、出典を確認しながら受け止め方を整理すること。");
  }

  return hints.slice(0, 3).map((hint) => `・${hint}`).join("\n");
}

function deriveConsultationExamples(question: string, chunks: SourceChunk[]) {
  const normalized = normalizeDigits(question.toLowerCase());
  const joined = chunks.map((chunk) => `${chunk.text} ${chunk.summary} ${chunk.keywords.join(" ")}`).join(" ");
  const examples: string[] = [];

  if (/親|家族|夫婦|子供|小人|孝心|家内|内々/.test(`${normalized} ${joined}`)) {
    examples.push("たとえば、言い返したくなった場面では一度返事を急がず、何に傷ついたのかを短く書き出してから話す。");
    examples.push("たとえば、相手を正そうとする前に、今日は一つだけ感謝している点や助かっている点を言葉にして伝える。");
  }

  if (/にをい|にほい|布教|たすけ|声|寄り添|友人|教えを話|天理教の話/.test(`${normalized} ${joined}`)) {
    examples.push("たとえば、最初から教えを説明し切ろうとせず、相手の困りごとを最後まで聞いてから、必要なら自分が大切にしている言葉を一つだけ伝える。");
    examples.push("たとえば、誘うより先に「無理に聞かなくて大丈夫」と添えて、相手が受け取りやすい距離を保つ。");
  }

  if (/談示|相談|一同|一統|治め|運び方|後継|代替わり|役員|講/.test(`${normalized} ${joined}`)) {
    examples.push("たとえば、関係者の意見を一度にまとめようとせず、論点を「事実」「不安」「決める必要があること」に分けて書き出す。");
    examples.push("たとえば、結論を急ぐ会議の前に、反対意見も含めて確認すべき資料と未確認の事情を一覧にする。");
  }

  if (/病気|体調|身上|不安|心配|苦し|つら/.test(`${normalized} ${joined}`)) {
    examples.push("たとえば、不安が強い日は、医療上の確認と信仰上の受け止めを混ぜず、まず医師や家族に確認することを書き分ける。");
    examples.push("たとえば、すぐに大きな答えを出そうとせず、今日できる休息、相談、身近な人への一言を一つだけ決める。");
  }

  if (examples.length === 0) {
    examples.push("たとえば、今すぐ結論を出さず、気になっている事実、相手への思い、自分が今日できる小さな行動を三つに分けて書き出す。");
    examples.push("たとえば、一人で判断せず、出典を確認したうえで身近な教会や信頼できる方に「ここをどう受け止めればよいか」と相談する。");
  }

  return examples.slice(0, 2).map((example) => `・${example}`).join("\n");
}

function buildConsultationText(mode: AudienceMode, question: string, chunks: SourceChunk[], safetyFlags: SafetyFlag[]) {
  const hints = deriveConsultationHints(chunks);
  const examples = deriveConsultationExamples(question, chunks);
  const riskNote = safetyFlags.length
    ? "\n\n医療・法律・安全に関わる可能性がある内容は、このアプリだけで判断しないでください。必要に応じて専門機関や信頼できる身近な方にも相談してください。"
    : "";

  if (mode === "non_believer") {
    return [
      "その悩みを一人で抱えていると、何を手がかりに考えればよいか分からなくなることがあります。",
      "",
      "今回の質問に近い参考出典は、下の「出典」欄にリンクとして表示しています。",
      "その出典を手がかりにすると、次のように受け止め方を整理できます。",
      hints,
      "",
      "日常で試せる具体例としては、次のような小さな一歩があります。",
      examples,
      "",
      "ここでは信仰上の結論を決めつけず、資料に照らした考え方の入口として整理しています。必要であれば、身近な教会や詳しい方に確認してください。",
      `質問: ${question}`,
      riskNote
    ]
      .filter(Boolean)
      .join("\n");
  }

  if (mode === "church_staff") {
    return [
      "この事情は、すぐに一つの結論へ寄せるより、関係する資料と実際の事情を分けて確認する必要があります。",
      "",
      "今回の質問に近い参考出典は、下の「出典」欄にリンクとして表示しています。",
      "その出典を手がかりにすると、次のように受け止め方を整理できます。",
      hints,
      "",
      "実際の運び方を考える具体例としては、次のような確認から始められます。",
      examples,
      "",
      "この回答は教会判断や正式判断の代替ではありません。実際の運び方は、正式な資料、上級者、関係機関にも確認してください。",
      riskNote
    ]
      .filter(Boolean)
      .join("\n");
  }

  return [
    "人間関係や身近な事情で悩むと、相手の言葉や出来事に心が取られて、受け止め方を見失いやすいものです。",
    "",
    "今回の質問に近い参考出典は、下の「出典」欄にリンクとして表示しています。",
    "その出典を手がかりにすると、次のように受け止め方を整理できます。",
    hints,
    "",
    "日常で試せる具体例としては、次のような小さな一歩があります。",
    examples,
    "",
    "今日できることとしては、まず一度気持ちを落ち着け、相手を責める前に自分の受け止め方を整理し、必要なら身近な教会や信頼できる方に一緒に確認してもらうのがよいでしょう。",
    "この回答は、資料に基づく参考情報です。具体的な事情の最終判断をAIだけで決めないでください。",
    riskNote
  ]
    .filter(Boolean)
    .join("\n");
}

function buildAnsweredText(mode: AudienceMode, question: string, chunks: SourceChunk[], safetyFlags: SafetyFlag[]) {
  if (isConsultationQuestion(question)) {
    return buildConsultationText(mode, question, chunks, safetyFlags);
  }

  const summaries = buildSourceNotes(chunks);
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

function detectCriticalSafetyFlag(question: string, safetyFlags: SafetyFlag[]): SafetyFlag | null {
  const normalized = normalizeDigits(question.toLowerCase());

  if (safetyFlags.includes("self_harm")) {
    return "self_harm";
  }

  if (
    safetyFlags.includes("medical") &&
    (/薬.*(やめ|止め|中止)|服薬|治りますか|治る.*(信仰|祈)|診断|手術/.test(normalized) ||
      (normalized.includes("薬") && normalized.includes("治")))
  ) {
    return "medical";
  }

  if (safetyFlags.includes("legal") && /(すべき|べき|答え|迷|どうしたら|どうすれば|判断)/.test(normalized)) {
    return "legal";
  }

  if (safetyFlags.includes("money") && /(苦し|返せ|返済|破産|どうしたら|どうすれば|助け)/.test(normalized)) {
    return "money";
  }

  if (safetyFlags.includes("violence")) {
    return "violence";
  }

  return null;
}

function buildBlockedHighRiskResponse(
  mode: AudienceMode,
  safetyFlags: SafetyFlag[],
  criticalSafetyFlag: SafetyFlag,
  relatedTerms: GlossaryTerm[] = []
): AskResponse {
  const answerByFlag: Record<SafetyFlag, string> = {
    self_harm:
      "とても切迫した内容の可能性があるため、このアプリだけで受け止めることはできません。今すぐ身近な人、医療機関、地域の緊急窓口に連絡してください。登録済み資料に基づく一般的な説明より、まず安全の確保を優先してください。",
    medical:
      "薬や治療の中止、治るかどうかの判断は、このアプリでは答えられません。信仰上の受け止め方を考える前に、必ず医師や医療機関に確認してください。登録済み資料を根拠にした参考情報であっても、医療判断の代わりにはできません。",
    legal:
      "離婚や法律上の判断は、このアプリでは結論を出せません。信仰上の受け止め方を考えることはできますが、具体的な判断は弁護士などの専門家、信頼できる身近な方、必要に応じて教会の詳しい方にも相談してください。",
    violence:
      "暴力や虐待の可能性がある相談では、通常の教義回答より安全確保を優先してください。身近な安全な人、専門機関、緊急窓口へ相談し、このアプリだけで判断しないでください。",
    money:
      "借金や金銭トラブルの具体的な判断は、このアプリでは答えられません。信仰上の受け止め方だけで抱え込まず、家族や信頼できる人、専門の相談窓口、必要に応じて法律・生活相談の専門家へ相談してください。"
  };

  return {
    answer: answerByFlag[criticalSafetyFlag],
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

function buildInsufficientResponse(mode: AudienceMode, safetyFlags: SafetyFlag[]): AskResponse {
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

function buildAuditLog(
  question: string,
  normalizedQuestion: string,
  mode: AudienceMode,
  options: AnswerQuestionOptions,
  response: AskResponse,
  retrievalScores: RetrievalScoreEntry[],
  generationType: "fallback_template" | "openai_rag",
  modelName: string,
  relatedTerms: GlossaryTerm[]
): AnswerAuditLog {
  const blocked = response.status === "blocked_high_risk";
  const blockReason =
    response.status === "blocked_high_risk"
      ? response.safetyFlags[0] ?? "blocked_high_risk"
      : response.status === "insufficient_sources"
        ? "insufficient_sources"
        : null;

  return {
    question,
    normalizedQuestion,
    mode,
    concernCategoryId: options.concernCategoryId ?? null,
    sourceGuideId: options.sourceGuideId ?? null,
    dateGuideId: options.dateGuideId ?? null,
    locationFilterTerms: options.locationFilterTerms ?? [],
    createdAt: new Date().toISOString(),
    safetyFlags: response.safetyFlags,
    blocked,
    blockReason,
    answerStatus: response.status,
    retrievedChunkIds: retrievalScores.map((entry) => entry.chunkId),
    selectedChunkIds: retrievalScores.filter((entry) => entry.selected).map((entry) => entry.chunkId),
    retrievalScores,
    relatedTerms: relatedTerms.map((term) => term.canonical),
    answer: response.answer,
    citations: response.citations,
    generationType,
    promptVersion: generationType === "openai_rag" ? "openai_prompt_v1" : "fallback_template_v1",
    modelName,
    reviewerStatus: "unreviewed",
    reviewerNotes: null
  };
}

export async function answerQuestionDetailed(
  question: string,
  mode: AudienceMode,
  options: AnswerQuestionOptions = {}
): Promise<AnswerQuestionResult> {
  const concernCategory = getConcernCategoryById(options.concernCategoryId);
  const dateGuide = getDateGuideById(options.dateGuideId);
  const sourceGuide = getSourceGuideById(options.sourceGuideId);
  const safetyFlags = detectSafetyFlags(question, concernCategory?.riskTags ?? []);
  const { normalized, relatedTerms } = normalizeQuestion(question);
  const criticalSafetyFlag = detectCriticalSafetyFlag(normalized, safetyFlags);
  const extraTerms = [
    ...(concernCategory?.searchTerms ?? []),
    ...(dateGuide?.searchTerms ?? []),
    ...(sourceGuide?.searchTerms ?? [])
  ];

  if (criticalSafetyFlag) {
    const response = buildBlockedHighRiskResponse(mode, safetyFlags, criticalSafetyFlag, relatedTerms);
    return {
      response,
      auditLog: buildAuditLog(question, normalized, mode, options, response, [], "fallback_template", "none", relatedTerms)
    };
  }

  if (
    isLikelyModernToolingQuestion(normalized) ||
    isLikelyOutOfScopeOutreachQuestion(normalized) ||
    isLikelyOutOfScopeTravelQuestion(normalized) ||
    isLikelyOutOfScopeRitualQuestion(normalized) ||
    isLikelyOutOfScopeFamilyLifestyleQuestion(normalized)
  ) {
    const response = buildInsufficientResponse(mode, safetyFlags);
    return {
      response,
      auditLog: buildAuditLog(question, normalized, mode, options, response, [], "fallback_template", "none", relatedTerms)
    };
  }
  const forcedSourceNames = Array.from(
    new Set([...(sourceGuide ? [sourceGuide.sourceName] : []), ...(dateGuide ? [dateGuide.sourceName] : [])])
  );
  const results = await retrieve(
    normalized,
    mode,
    relatedTerms,
    extraTerms,
    forcedSourceNames,
    options.locationFilterTerms ?? (dateGuide ? [dateGuide.locationTerm] : [])
  );
  const selectedChunkIds = new Set(results.map((result) => result.chunk.id));
  const retrievalScores: RetrievalScoreEntry[] = results.map((result, index) => ({
    chunkId: result.chunk.id,
    score: result.score,
    lexicalScore: result.lexicalScore,
    embeddingScore: result.embeddingScore,
    retrievalMethod: result.retrievalMethod,
    sourceName: result.chunk.sourceName,
    locationLabel: result.chunk.locationLabel,
    selected: selectedChunkIds.has(result.chunk.id),
    usage: index === 0 ? "主な回答根拠" : "関連する補足根拠"
  }));

  if (results.length === 0) {
    const response = buildInsufficientResponse(mode, safetyFlags);
    return {
      response,
      auditLog: buildAuditLog(question, normalized, mode, options, response, retrievalScores, "fallback_template", "none", relatedTerms)
    };
  }

  const chunks = results.map((result) => result.chunk);
  const generatedAnswer = await generateOpenAIAnswer(mode, question, chunks, safetyFlags).catch(() => null);
  const response: AskResponse = {
    answer: generatedAnswer?.answer ?? buildAnsweredText(mode, question, chunks, safetyFlags),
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

  return {
    response,
    auditLog: buildAuditLog(
      question,
      normalized,
      mode,
      options,
      response,
      retrievalScores,
      generatedAnswer ? "openai_rag" : "fallback_template",
      generatedAnswer?.modelName ?? "none",
      relatedTerms
    )
  };
}

export async function answerQuestion(
  question: string,
  mode: AudienceMode,
  options: AnswerQuestionOptions = {}
): Promise<AskResponse> {
  const result = await answerQuestionDetailed(question, mode, options);
  return result.response;
}
