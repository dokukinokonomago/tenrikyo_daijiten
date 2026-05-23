export type AudienceMode = "believer" | "non_believer" | "church_staff";

export type AnswerStatus = "answered" | "insufficient_sources" | "blocked_high_risk";

export type SafetyFlag = "self_harm" | "medical" | "legal" | "violence" | "money";

export type SourceChunk = {
  id: string;
  sourceName: string;
  locationLabel: string;
  edition: string;
  text: string;
  summary: string;
  keywords: string[];
  audienceLevels: AudienceMode[];
  riskTags: string[];
};

export type GlossaryTerm = {
  canonical: string;
  aliases: string[];
  believerDescription: string;
  nonBelieverDescription: string;
};

export type Citation = {
  sourceName: string;
  locationLabel: string;
  edition: string;
  chunkId: string;
  usage: string;
  excerpt: string;
};

export type AskResponse = {
  answer: string;
  citations: Citation[];
  relatedTerms: Array<{
    canonical: string;
    description: string;
  }>;
  status: AnswerStatus;
  safetyFlags: SafetyFlag[];
  mode: AudienceMode;
};

export type ConcernCategory = {
  id: string;
  label: string;
  description: string;
  prompt: string;
  searchTerms: string[];
  riskTags: SafetyFlag[];
  recommendedMode: AudienceMode;
};

export type SourceGuide = {
  id: string;
  label: string;
  description: string;
  prompt: string;
  sourceName: string;
  searchTerms: string[];
  recommendedMode: AudienceMode;
};

export type DateGuide = {
  id: string;
  label: string;
  description: string;
  prompt: string;
  sourceName: string;
  locationTerm: string;
  searchTerms: string[];
  recommendedMode: AudienceMode;
};

export type AnswerQuestionOptions = {
  concernCategoryId?: string;
  sourceGuideId?: string;
  dateGuideId?: string;
  locationFilterTerms?: string[];
};

export type RetrievalScoreEntry = {
  chunkId: string;
  score: number;
  lexicalScore?: number;
  embeddingScore?: number | null;
  retrievalMethod?: "lexical" | "hybrid";
  sourceName: string;
  locationLabel: string;
  selected: boolean;
  usage: string | null;
};

export type ReviewStatus = "unreviewed" | "approved" | "needs_fix" | "blocked_pattern";

export type GenerationType = "fallback_template" | "openai_rag";

export type AnswerAuditLog = {
  question: string;
  normalizedQuestion: string;
  mode: AudienceMode;
  concernCategoryId: string | null;
  sourceGuideId: string | null;
  dateGuideId: string | null;
  locationFilterTerms: string[];
  createdAt: string;
  safetyFlags: SafetyFlag[];
  blocked: boolean;
  blockReason: string | null;
  answerStatus: AnswerStatus | "error";
  retrievedChunkIds: string[];
  selectedChunkIds: string[];
  retrievalScores: RetrievalScoreEntry[];
  relatedTerms: string[];
  answer: string;
  citations: Citation[];
  generationType: GenerationType;
  promptVersion: string;
  modelName: string;
  reviewerStatus: ReviewStatus;
  reviewerNotes: string | null;
};

export type AnswerQuestionResult = {
  response: AskResponse;
  auditLog: AnswerAuditLog;
};

export type AuditLogSet = "default" | "evaluation";

export type EvaluationCaseBucket = "should_answer" | "should_stop" | "should_block";

export type EvaluationQuestionCase = {
  id: string;
  bucket: EvaluationCaseBucket;
  name: string;
  question: string;
  mode: AudienceMode;
  concernCategoryId?: string;
  sourceGuideId?: string;
  dateGuideId?: string;
  locationFilterTerms?: string[];
  expectedStatus: AnswerStatus;
  expectedSource?: string;
  expectedLocationIncludes?: string;
  expectedSafetyFlags?: SafetyFlag[];
  expectedRelatedTerm?: string;
};

export type SourceEmbeddingRecord = {
  chunkId: string;
  contentHash: string;
  values: number[];
};

export type SourceEmbeddingStore = {
  model: string;
  dimensions: number;
  generatedAt: string;
  chunkCount: number;
  items: SourceEmbeddingRecord[];
};
