import { sourceChunks } from "../lib/sample-data";
import {
  buildSourceEmbeddingHash,
  buildSourceEmbeddingInput,
  loadSourceEmbeddingStore,
  persistSourceEmbeddingStore
} from "../lib/embedding-store";
import { getOpenAIEmbeddingDimensions, getOpenAIEmbeddingModel, isOpenAIApiKeyAvailable } from "../lib/openai-config";
import { createEmbeddings } from "../lib/openai-embeddings";
import type { SourceEmbeddingRecord } from "../lib/types";

const batchSize = 64;

async function main() {
  if (!isOpenAIApiKeyAvailable()) {
    throw new Error("OPENAI_API_KEY is required to create embeddings");
  }

  const model = getOpenAIEmbeddingModel();
  const dimensions = getOpenAIEmbeddingDimensions();
  const existingStore = await loadSourceEmbeddingStore(true);
  const canReuseExisting =
    existingStore?.model === model &&
    existingStore?.dimensions === dimensions &&
    Array.isArray(existingStore.items);
  const existingByChunkId = new Map(canReuseExisting ? existingStore.items.map((item) => [item.chunkId, item]) : []);
  const nextItems = new Map<string, SourceEmbeddingRecord>();
  const pending: Array<{ chunkId: string; contentHash: string; input: string }> = [];

  for (const chunk of sourceChunks) {
    const contentHash = buildSourceEmbeddingHash(chunk);
    const reusable = existingByChunkId.get(chunk.id);

    if (reusable && reusable.contentHash === contentHash) {
      nextItems.set(chunk.id, reusable);
      continue;
    }

    pending.push({
      chunkId: chunk.id,
      contentHash,
      input: buildSourceEmbeddingInput(chunk)
    });
  }

  console.log(`model=${model} dimensions=${dimensions}`);
  console.log(`reused=${nextItems.size} pending=${pending.length} total=${sourceChunks.length}`);

  for (let index = 0; index < pending.length; index += batchSize) {
    const batch = pending.slice(index, index + batchSize);
    const result = await createEmbeddings(
      batch.map((item) => item.input),
      { model, dimensions }
    );

    batch.forEach((item, batchIndex) => {
      const values = result.vectors[batchIndex];
      if (!values) {
        throw new Error(`Embedding result missing at batch index ${batchIndex}`);
      }

      nextItems.set(item.chunkId, {
        chunkId: item.chunkId,
        contentHash: item.contentHash,
        values
      });
    });

    const completed = Math.min(index + batch.length, pending.length);
    console.log(`embedded ${completed}/${pending.length}`);

    if (completed % (batchSize * 5) === 0 || completed === pending.length) {
      await persistSourceEmbeddingStore({
        model,
        dimensions,
        generatedAt: new Date().toISOString(),
        chunkCount: sourceChunks.length,
        items: sourceChunks
          .map((chunk) => nextItems.get(chunk.id))
          .filter((item): item is SourceEmbeddingRecord => Boolean(item))
      });
    }
  }

  await persistSourceEmbeddingStore({
    model,
    dimensions,
    generatedAt: new Date().toISOString(),
    chunkCount: sourceChunks.length,
    items: sourceChunks
      .map((chunk) => nextItems.get(chunk.id))
      .filter((item): item is SourceEmbeddingRecord => Boolean(item))
  });

  console.log("PASS: source embeddings created");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
