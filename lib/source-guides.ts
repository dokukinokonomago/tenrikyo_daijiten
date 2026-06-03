import type { SourceGuide } from "./types";

export const sourceGuides: SourceGuide[] = [
  {
    id: "ofudesaki",
    label: "おふでさき",
    description: "おやさまのお歌から基本の教えを探す",
    prompt: "おふでさきから、教えの手がかりを探したいです",
    sourceName: "おふでさき",
    searchTerms: ["おふでさき", "お筆先", "筆先"],
    recommendedMode: "believer"
  },
  {
    id: "osashizu",
    label: "おさしづ",
    description: "具体的な事情へのさしづを探す",
    prompt: "おさしづから、事情に近い手がかりを探したいです",
    sourceName: "おさしづ",
    searchTerms: ["おさしづ", "お指図", "指図"],
    recommendedMode: "believer"
  },
  {
    id: "mikagurauta",
    label: "みかぐらうた",
    description: "おつとめのお歌から意味をたどる",
    prompt: "みかぐらうたから、おつとめに関わる手がかりを探したいです",
    sourceName: "みかぐらうた",
    searchTerms: ["みかぐらうた", "みかぐら歌", "御神楽歌"],
    recommendedMode: "non_believer"
  },
  {
    id: "tenrikyo-kyoten",
    label: "天理教教典",
    description: "教典本文から教えの基本を確認する",
    prompt: "天理教教典から、教えの基本を確認したいです",
    sourceName: "天理教教典",
    searchTerms: ["天理教教典", "教典"],
    recommendedMode: "believer"
  }
];

const sourceGuideMap = new Map(sourceGuides.map((guide) => [guide.id, guide]));

export function getSourceGuideById(id?: string) {
  if (!id) {
    return null;
  }

  return sourceGuideMap.get(id) ?? null;
}
