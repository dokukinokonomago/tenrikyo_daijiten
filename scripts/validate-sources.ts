import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";

const root = process.cwd();

const audienceModeSchema = z.enum(["believer", "non_believer", "church_staff"]);

const glossaryTermSchema = z.object({
  canonical: z.string().min(1),
  aliases: z.array(z.string().min(1)),
  believerDescription: z.string().min(1),
  nonBelieverDescription: z.string().min(1)
});

const sourceChunkSchema = z.object({
  id: z.string().min(1),
  sourceName: z.string().min(1),
  locationLabel: z.string().min(1),
  edition: z.string().min(1),
  text: z.string().min(1),
  summary: z.string().min(1),
  keywords: z.array(z.string().min(1)).min(1),
  audienceLevels: z.array(audienceModeSchema).min(1),
  riskTags: z.array(z.string())
});

function readJson(path: string) {
  return JSON.parse(readFileSync(join(root, path), "utf8")) as unknown;
}

function assertUnique(values: string[], label: string) {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (const value of values) {
    if (seen.has(value)) {
      duplicates.add(value);
    }
    seen.add(value);
  }

  if (duplicates.size > 0) {
    throw new Error(`${label} has duplicate values: ${Array.from(duplicates).join(", ")}`);
  }
}

const glossary = z.array(glossaryTermSchema).parse(readJson("data/glossary-terms.json"));
const chunks = z.array(sourceChunkSchema).parse(readJson("data/source-chunks.json"));
const importReport = z
  .object({
    counts: z.record(z.number())
  })
  .parse(readJson("data/import-report.json"));
const ofudesakiCount = chunks.filter((chunk) => chunk.sourceName === "おふでさき").length;
const osashizuCount = chunks.filter((chunk) => chunk.sourceName === "おさしづ").length;

assertUnique(
  glossary.map((term) => term.canonical),
  "glossary canonical"
);
assertUnique(
  chunks.map((chunk) => chunk.id),
  "source chunk id"
);

const aliasMap = new Map<string, string>();
for (const term of glossary) {
  for (const alias of term.aliases) {
    const existing = aliasMap.get(alias);
    if (existing && existing !== term.canonical) {
      throw new Error(`alias "${alias}" is used by both "${existing}" and "${term.canonical}"`);
    }
    aliasMap.set(alias, term.canonical);
  }
}

if (ofudesakiCount !== 1711) {
  throw new Error(`おふでさき source chunks must be 1711 verses. Actual: ${ofudesakiCount}`);
}

if (osashizuCount !== importReport.counts.osashizuIndexTotal) {
  throw new Error(
    `おさしづ source chunks must match the source index total. Actual: ${osashizuCount}, expected: ${importReport.counts.osashizuIndexTotal}`
  );
}

const forbiddenSourceFragments = [
  "Sponsor Link",
  "All rights reserved",
  "© 2026 Tenrikyo Lab",
  "詳細を見る",
  "お道のツール"
];

for (const chunk of chunks) {
  const target = `${chunk.locationLabel} ${chunk.text}`;
  const forbidden = forbiddenSourceFragments.find((fragment) => target.includes(fragment));
  if (forbidden) {
    throw new Error(`source chunk ${chunk.id} contains forbidden source fragment: ${forbidden}`);
  }
}

console.log(`Validated ${glossary.length} glossary terms and ${chunks.length} source chunks.`);
