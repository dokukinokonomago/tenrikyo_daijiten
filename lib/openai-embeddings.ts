import OpenAI from "openai";
import { getOpenAIEmbeddingDimensions, getOpenAIEmbeddingModel, isOpenAIApiKeyAvailable } from "./openai-config";

function getClient() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

export function isOpenAIEmbeddingEnabled() {
  return isOpenAIApiKeyAvailable();
}

export async function createEmbeddings(
  inputs: string[],
  options: {
    model?: string;
    dimensions?: number;
  } = {}
) {
  if (!isOpenAIEmbeddingEnabled()) {
    throw new Error("OpenAI embeddings are not enabled");
  }

  const client = getClient();
  const model = options.model ?? getOpenAIEmbeddingModel();
  const dimensions = options.dimensions ?? getOpenAIEmbeddingDimensions();
  const response = await client.embeddings.create({
    model,
    input: inputs,
    dimensions
  });

  return {
    model,
    dimensions,
    vectors: response.data.map((item) => item.embedding)
  };
}

export async function createSingleEmbedding(
  input: string,
  options: {
    model?: string;
    dimensions?: number;
  } = {}
) {
  const result = await createEmbeddings([input], options);
  const vector = result.vectors[0];

  if (!vector) {
    throw new Error("Embedding vector was not returned");
  }

  return {
    model: result.model,
    dimensions: result.dimensions,
    vector
  };
}
