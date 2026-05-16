import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { basename } from "node:path";
import type { AudienceMode, SourceChunk } from "../lib/types";

type ImportedChunk = SourceChunk;

type ImportReport = {
  generatedAt: string;
  inputs: Array<{ sourceName: string; path: string; fileName: string }>;
  counts: Record<string, number>;
  notes: string[];
};

const allAudiences: AudienceMode[] = ["non_believer", "believer", "church_staff"];

const inputs = {
  ofudesaki: "/Users/dinho/Downloads/（Wikiソースver.）全17首 おふでさき　全データ.docx",
  osashizu: "/Users/dinho/Downloads/おさしづ　全データ.docx",
  mikagura: "/Users/dinho/Downloads/みかぐらうた　全データ.docx"
};

function extractText(path: string) {
  return execFileSync("textutil", ["-convert", "txt", "-stdout", path], {
    encoding: "utf8",
    maxBuffer: 50 * 1024 * 1024
  });
}

function cleanLine(line: string) {
  return line.replace(/\u2028/g, "\n").replace(/\s+$/g, "").trim();
}

function normalizeLines(text: string) {
  return text
    .replace(/\u2028/g, "\n")
    .split(/\r?\n/)
    .map(cleanLine)
    .flatMap((line) => line.split("\n").map(cleanLine))
    .filter(Boolean);
}

function normalizeText(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

function detectRiskTags(text: string) {
  const tags = new Set<string>();
  if (/(病|やまい|身上|薬|治|障り)/.test(text)) tags.add("medical");
  if (/(夫婦|親|子|家族|親子)/.test(text)) tags.add("family");
  if (/(法律|警察|裁判|掟)/.test(text)) tags.add("legal");
  if (/(死|命|亡|自殺)/.test(text)) tags.add("self_harm");
  return Array.from(tags);
}

function extractKeywords(sourceName: string, locationLabel: string, text: string) {
  const seed = new Set<string>([sourceName, locationLabel]);
  const candidates = [
    "親神様",
    "おやさま",
    "おぢば",
    "ぢば",
    "つとめ",
    "かぐら",
    "てをどり",
    "にをいがけ",
    "ひのきしん",
    "たすけ",
    "心",
    "むね",
    "身上",
    "事情",
    "病",
    "やまい",
    "よろづよ",
    "かんろだい",
    "よふぼく",
    "さづけ",
    "をびや",
    "陽気",
    "陽気ぐらし",
    "夫婦",
    "親子",
    "人間関係",
    "不安",
    "教会"
  ];

  for (const candidate of candidates) {
    if (text.includes(candidate) || locationLabel.includes(candidate)) {
      seed.add(candidate);
    }
  }

  return Array.from(seed).filter((keyword) => keyword.length <= 24);
}

function makeChunk(
  id: string,
  sourceName: string,
  locationLabel: string,
  text: string,
  edition: string
): ImportedChunk {
  const normalized = normalizeText(text);
  return {
    id,
    sourceName,
    locationLabel,
    edition,
    text: normalized,
    summary: normalized.length > 240 ? `${normalized.slice(0, 240)}...` : normalized,
    keywords: extractKeywords(sourceName, locationLabel, normalized),
    audienceLevels: allAudiences,
    riskTags: detectRiskTags(normalized)
  };
}

function splitLongText(text: string, maxLength = 900) {
  const normalized = normalizeText(text);
  if (normalized.length <= maxLength) return [normalized];

  const parts: string[] = [];
  let current = "";
  const sentences = normalized.split(/(?<=。|）」|」)/);

  for (const sentence of sentences) {
    if ((current + sentence).length > maxLength && current) {
      parts.push(current.trim());
      current = sentence;
    } else {
      current += sentence;
    }
  }

  if (current.trim()) parts.push(current.trim());
  return parts.flatMap((part) => {
    if (part.length <= maxLength * 1.3) return [part];
    const forced: string[] = [];
    for (let i = 0; i < part.length; i += maxLength) {
      forced.push(part.slice(i, i + maxLength));
    }
    return forced;
  });
}

function parseOfudesaki(text: string) {
  const lines = normalizeLines(text);
  const wikiChunks = parseOfudesakiWiki(lines);
  if (wikiChunks.length > 0) {
    return wikiChunks;
  }

  const chunks: ImportedChunk[] = [];
  let chapter = "";
  let readingSection = "";

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const chapterMatch = line.match(/^第\s*([0-9０-９]+)\s*号/);
    if (chapterMatch) {
      chapter = `第${chapterMatch[1]}号`;
      continue;
    }

    if (line.startsWith("拝読区間")) {
      readingSection = line;
      continue;
    }

    if (/^[0-9０-９]+-[0-9０-９]+$/.test(line)) {
      const verseId = line.replace(/[０-９]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0xfee0));
      const verseLines: string[] = [];
      let cursor = i + 1;
      while (
        cursor < lines.length &&
        !/^[0-9０-９]+-[0-9０-９]+$/.test(lines[cursor]) &&
        !/^第\s*[0-9０-９]+\s*号/.test(lines[cursor]) &&
        !lines[cursor].startsWith("拝読区間")
      ) {
        verseLines.push(lines[cursor]);
        cursor += 1;
      }

      const verseText = verseLines.join(" ");
      if (verseText) {
        chunks.push(
          makeChunk(
            `ofudesaki-${verseId}`,
            "おふでさき",
            [chapter, readingSection, verseId].filter(Boolean).join(" / "),
            verseText,
            "提供DOCX 2026-05-13"
          )
        );
      }
    }
  }

  return chunks;
}

function normalizeNumber(value: string) {
  return value.replace(/[０-９]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0xfee0));
}

function isWikiOfudesakiTail(line: string) {
  return (
    line.startsWith("この作品は") ||
    line.startsWith("カテゴリ:") ||
    line.startsWith("このページの最終更新日時") ||
    line.startsWith("テキストはクリエイティブ") ||
    line.startsWith("プライバシー・ポリシー") ||
    line.startsWith("Wikisourceについて")
  );
}

function parseOfudesakiWiki(lines: string[]) {
  const chunks: ImportedChunk[] = [];
  let chapterNumber = "";
  let hasSeenVerse = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const chapterMatch = line.match(/^第\s*([0-9０-９]+)\s*号$/);
    if (chapterMatch) {
      chapterNumber = normalizeNumber(chapterMatch[1]);
      continue;
    }

    if (!chapterNumber) continue;

    const verseMatch = line.match(/^（\s*([0-9０-９]+)\s*）\s*(.*)$/);
    if (!verseMatch) continue;

    hasSeenVerse = true;
    const verseNumber = normalizeNumber(verseMatch[1]);
    const verseLines = [verseMatch[2]].filter(Boolean);
    let cursor = i + 1;

    while (cursor < lines.length) {
      const nextLine = lines[cursor];
      if (
        /^第\s*[0-9０-９]+\s*号$/.test(nextLine) ||
        /^（\s*[0-9０-９]+\s*）/.test(nextLine) ||
        isWikiOfudesakiTail(nextLine)
      ) {
        break;
      }

      verseLines.push(nextLine);
      cursor += 1;
    }

    const verseText = normalizeText(verseLines.join(" "));
    if (verseText) {
      chunks.push(
        makeChunk(
          `ofudesaki-${chapterNumber}-${verseNumber}`,
          "おふでさき",
          `第${chapterNumber}号 / ${chapterNumber}-${verseNumber}`,
          verseText,
          "Wikisource DOCX 2026-05-16"
        )
      );
    }
  }

  return hasSeenVerse ? chunks : [];
}

function isOsashizuHeading(line: string) {
  return /^明治[0-9０-９]+年[0-9０-９]+月[0-9０-９]+日/.test(line) || /^同日(?:\s|、|\(|（)/.test(line);
}

function parseOsashizu(text: string) {
  const lines = normalizeLines(text);
  const entries: Array<{ heading: string; page?: string; body: string[] }> = [];
  let current: { heading: string; page?: string; body: string[] } | null = null;

  for (const line of lines) {
    if (isOsashizuHeading(line)) {
      if (current && current.body.length) entries.push(current);
      current = { heading: line, body: [] };
      continue;
    }

    if (!current) continue;

    if (/^原典\s*p\.[0-9０-９]+/.test(line)) {
      current.page = line;
      continue;
    }

    current.body.push(line);
  }

  if (current && current.body.length) entries.push(current);

  const chunks: ImportedChunk[] = [];
  entries.forEach((entry, index) => {
    const parts = splitLongText(entry.body.join(" "));
    parts.forEach((part, partIndex) => {
      const suffix = parts.length > 1 ? `-${partIndex + 1}` : "";
      chunks.push(
        makeChunk(
          `osashizu-${String(index + 1).padStart(4, "0")}${suffix}`,
          "おさしづ",
          [entry.heading, entry.page, parts.length > 1 ? `分割${partIndex + 1}` : ""].filter(Boolean).join(" / "),
          part,
          "提供DOCX 2026-05-13"
        )
      );
    });
  });

  return chunks;
}

function isMikaguraHeading(line: string) {
  return (
    /^みかぐらうた第[一二三四五]節$/.test(line) ||
    line === "よろづよ八首" ||
    /^[一二三四五六七八九十]+下り目$/.test(line)
  );
}

function parseMikagura(text: string) {
  const lines = normalizeLines(text);
  const startIndex = lines.findIndex((line) => line === "みかぐらうた第一節");
  const endIndex = lines.findIndex((line) => line === "天理教の「みかぐらうた」について");
  const targetLines = lines.slice(startIndex, endIndex > startIndex ? endIndex : undefined);
  const sections: Array<{ heading: string; body: string[] }> = [];
  let current: { heading: string; body: string[] } | null = null;

  for (const line of targetLines) {
    if (isMikaguraHeading(line)) {
      if (current && current.body.length) sections.push(current);
      current = { heading: line, body: [] };
      continue;
    }

    if (current) current.body.push(line);
  }

  if (current && current.body.length) sections.push(current);

  return sections.map((section, index) =>
    makeChunk(
      `mikagura-${String(index + 1).padStart(2, "0")}`,
      "みかぐらうた",
      section.heading,
      section.body.join(" "),
      "提供DOCX 2026-05-13"
    )
  );
}

const ofudesakiText = extractText(inputs.ofudesaki);
const osashizuText = extractText(inputs.osashizu);
const mikaguraText = extractText(inputs.mikagura);

const chunks = [
  ...parseOfudesaki(ofudesakiText),
  ...parseOsashizu(osashizuText),
  ...parseMikagura(mikaguraText)
];

const ofudesakiCount = chunks.filter((chunk) => chunk.sourceName === "おふでさき").length;
if (ofudesakiCount !== 1711) {
  throw new Error(`おふでさきの取り込み件数が1711首ではありません: ${ofudesakiCount}`);
}

const report: ImportReport = {
  generatedAt: new Date().toISOString(),
  inputs: [
    { sourceName: "おふでさき", path: inputs.ofudesaki, fileName: basename(inputs.ofudesaki) },
    { sourceName: "おさしづ", path: inputs.osashizu, fileName: basename(inputs.osashizu) },
    { sourceName: "みかぐらうた", path: inputs.mikagura, fileName: basename(inputs.mikagura) }
  ],
  counts: {
    total: chunks.length,
    ofudesaki: ofudesakiCount,
    osashizu: chunks.filter((chunk) => chunk.sourceName === "おさしづ").length,
    mikagura: chunks.filter((chunk) => chunk.sourceName === "みかぐらうた").length
  },
  notes: [
    "みかぐらうたDOCX内の解説・目次・外部サイト案内は、公式性や利用許諾の確認前のため検索対象から除外した。",
    "おふでさきDOCXはWikisource由来の全17号版から、お歌部分のみを1711首取り込んだ。",
    "本データはローカルMVP検証用。公開前に権利・引用範囲・監修確認が必要。"
  ]
};

writeFileSync("data/source-chunks.json", `${JSON.stringify(chunks, null, 2)}\n`);
writeFileSync("data/import-report.json", `${JSON.stringify(report, null, 2)}\n`);

console.log(`Imported ${chunks.length} chunks.`);
console.log(JSON.stringify(report.counts, null, 2));
