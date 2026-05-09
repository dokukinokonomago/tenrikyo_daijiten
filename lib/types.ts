export type AudienceMode = "believer" | "non_believer" | "church_staff";

export type AnswerStatus = "answered" | "insufficient_sources" | "blocked_high_risk";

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
  safetyFlags: string[];
  mode: AudienceMode;
};
