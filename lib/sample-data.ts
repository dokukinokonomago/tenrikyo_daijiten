import glossaryJson from "@/data/glossary-terms.json";
import sourceChunksJson from "@/data/source-chunks.json";
import type { GlossaryTerm, SourceChunk } from "./types";

export const glossaryTerms = glossaryJson as GlossaryTerm[];
export const sourceChunks = sourceChunksJson as SourceChunk[];
