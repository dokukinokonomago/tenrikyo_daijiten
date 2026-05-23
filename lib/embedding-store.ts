import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { sourceChunks } from "./sample-data";
import type { SourceChunk, SourceEmbeddingStore } from "./types";

const runtimeDirectory = path.join(process.cwd(), "data", "runtime");
const sourceEmbeddingsPath = path.join(runtimeDirectory, "source-embeddings.json");

let embeddingStoreCache: SourceEmbeddingStore | null | undefined;

export function getSourceEmbeddingsPath() {
  return sourceEmbeddingsPath;
}

export function buildSourceEmbeddingInput(chunk: SourceChunk) {
  return [
    `資料名: ${chunk.sourceName}`,
    `位置: ${chunk.locationLabel}`,
    `キーワード: ${chunk.keywords.join("、")}`,
    `要約: ${chunk.summary}`,
    `本文: ${chunk.text}`
  ].join("\n");
}

export function buildSourceEmbeddingHash(chunk: SourceChunk) {
  return createHash("sha1").update(buildSourceEmbeddingInput(chunk)).digest("hex");
}

export async function loadSourceEmbeddingStore(forceReload = false) {
  if (!forceReload && embeddingStoreCache !== undefined) {
    return embeddingStoreCache;
  }

  try {
    const raw = await readFile(sourceEmbeddingsPath, "utf8");
    embeddingStoreCache = JSON.parse(raw) as SourceEmbeddingStore;
    return embeddingStoreCache;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      embeddingStoreCache = null;
      return null;
    }
    throw error;
  }
}

export async function persistSourceEmbeddingStore(store: SourceEmbeddingStore) {
  await mkdir(runtimeDirectory, { recursive: true });
  await writeFile(sourceEmbeddingsPath, JSON.stringify(store), "utf8");
  embeddingStoreCache = store;
}

export function getSourceChunkCount() {
  return sourceChunks.length;
}
