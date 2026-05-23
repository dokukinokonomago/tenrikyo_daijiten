import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const DEFAULT_OPENAI_ANSWER_MODEL = "gpt-4.1-mini";
const DEFAULT_OPENAI_EMBEDDING_MODEL = "text-embedding-3-small";
const DEFAULT_OPENAI_EMBEDDING_DIMENSIONS = 512;

let didLoadLocalEnv = false;

function loadLocalEnvIfNeeded() {
  if (didLoadLocalEnv) {
    return;
  }

  didLoadLocalEnv = true;
  const envPaths = [path.join(process.cwd(), ".env.local"), path.join(process.cwd(), ".env")];

  for (const envPath of envPaths) {
    if (!existsSync(envPath)) {
      continue;
    }

    const text = readFileSync(envPath, "utf8");
    for (const line of text.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) {
        continue;
      }

      const separatorIndex = trimmed.indexOf("=");
      if (separatorIndex < 1) {
        continue;
      }

      const key = trimmed.slice(0, separatorIndex).trim();
      const value = trimmed.slice(separatorIndex + 1).trim().replace(/^['"]|['"]$/g, "");
      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  }
}

function getTrimmedEnv(name: string) {
  loadLocalEnvIfNeeded();
  const value = process.env[name]?.trim();
  return value ? value : null;
}

export function isOpenAIApiKeyAvailable() {
  return Boolean(getTrimmedEnv("OPENAI_API_KEY"));
}

export function isOpenAIAnswerEnabled() {
  const flag = getTrimmedEnv("ENABLE_OPENAI_RAG")?.toLowerCase();
  return ["true", "1", "yes", "on"].includes(flag ?? "") && isOpenAIApiKeyAvailable();
}

export function getOpenAIAnswerModel() {
  return getTrimmedEnv("OPENAI_ANSWER_MODEL") ?? DEFAULT_OPENAI_ANSWER_MODEL;
}

export function getOpenAIEmbeddingModel() {
  return getTrimmedEnv("OPENAI_EMBEDDING_MODEL") ?? DEFAULT_OPENAI_EMBEDDING_MODEL;
}

export function getOpenAIEmbeddingDimensions() {
  const raw = getTrimmedEnv("OPENAI_EMBEDDING_DIMENSIONS");
  const parsed = raw ? Number(raw) : NaN;

  if (!Number.isInteger(parsed) || parsed <= 0) {
    return DEFAULT_OPENAI_EMBEDDING_DIMENSIONS;
  }

  return parsed;
}

export { DEFAULT_OPENAI_ANSWER_MODEL, DEFAULT_OPENAI_EMBEDDING_DIMENSIONS, DEFAULT_OPENAI_EMBEDDING_MODEL };
